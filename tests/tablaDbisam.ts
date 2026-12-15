import * as fs from 'fs';
import * as path from 'path';

// Escribe tablas DBISAM 4 de prueba con el mismo formato que las de a2 (ver src/fuentes/dbisam.ts).
// Solo para las pruebas: el servicio nunca escribe tablas.

export const FIRMA = Buffer.from('8abe8e592364cb403d71d2e3bc64d001', 'hex');
const DIA_UNIX = 719_163;
const MS_DIA = 86_400_000;

export type TipoPrueba = 'texto' | 'fecha' | 'fechaHora' | 'logico' | 'entero2' | 'entero4' | 'real' | 'memo';
export interface CampoPrueba {
  nombre: string;
  tipo: TipoPrueba;
  largo?: number;
}
type Valor = string | number | boolean | null;

const CODIGOS: Record<TipoPrueba, [number, number, (c: CampoPrueba) => number]> = {
  texto: [1, 0, (c) => (c.largo ?? 20) + 1],
  fecha: [2, 0, () => 4],
  fechaHora: [11, 0, () => 8],
  logico: [4, 0, () => 2],
  entero2: [5, 0, () => 2],
  entero4: [6, 0, () => 4],
  real: [7, 21, () => 8],
  memo: [3, 22, () => 8],
};

/** Texto en Windows-1252 (para las pruebas basta con Latin-1 más el euro). */
function cp1252(s: string): Buffer {
  return Buffer.from([...s].map((ch) => (ch === '€' ? 0x80 : ch.charCodeAt(0) & 0xff)));
}
export const dia = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / MS_DIA + DIA_UNIX;
export const msFechaHora = (iso: string) => Date.parse(`${iso.replace(' ', 'T')}Z`) + DIA_UNIX * MS_DIA;

export interface FilaPrueba {
  borrada?: boolean;
  valores: Record<string, Valor>;
}

/** Crea <carpeta>/<tabla>.dat (y .blb si hay memos). Devuelve la ruta del .dat. */
export function escribirTabla(carpeta: string, tabla: string, campos: CampoPrueba[], filas: FilaPrueba[], op: { firma?: Buffer; modificada?: number } = {}): string {
  const INICIO = 25; // como en a2: los campos empiezan en el byte 25 del registro
  let posicion = INICIO;
  const defs = campos.map((c) => {
    const [tipo, subtipo, bytes] = CODIGOS[c.tipo];
    const d = { c, tipo, subtipo, bytes: bytes(c), posicion };
    posicion += 1 + d.bytes;
    return d;
  });
  const bytesRegistro = posicion + 3;

  const cab = Buffer.alloc(0x200 + campos.length * 0x300);
  (op.firma ?? FIRMA).copy(cab, 0x09);
  cab.writeUInt32LE(filas.filter((f) => !f.borrada).length, 0x29);
  cab.writeUInt16LE(bytesRegistro, 0x2d);
  cab.writeUInt16LE(campos.length, 0x2f);
  cab.writeDoubleLE(op.modificada ?? -647247.25, 0x3f);
  defs.forEach((d, i) => {
    const o = 0x200 + i * 0x300;
    cab.writeUInt16LE(i + 1, o);
    const nombre = cp1252(d.c.nombre);
    cab[o + 2] = nombre.length;
    nombre.copy(cab, o + 3);
    cab[o + 0xa4] = d.tipo;
    cab[o + 0xa5] = d.subtipo;
    cab.writeUInt16LE(d.c.largo ?? 0, o + 0xa6);
    cab.writeUInt16LE(d.bytes, o + 0xa9);
    cab.writeUInt16LE(d.posicion, o + 0xac);
  });

  const bloques: Buffer[] = [Buffer.alloc(512)]; // bloque 0: cabecera del .blb
  FIRMA.copy(bloques[0]!, 0x09);
  let idMemo = 0;
  const registros = filas.map((f) => {
    const r = Buffer.alloc(bytesRegistro);
    r[0] = f.borrada ? 1 : 0;
    for (const d of defs) {
      const v = f.valores[d.c.nombre];
      if (v === null || v === undefined) continue; // byte de nulo = 0
      r[d.posicion] = 1;
      const p = d.posicion + 1;
      switch (d.c.tipo) {
        case 'texto':
          cp1252(String(v)).copy(r, p, 0, d.bytes - 1);
          break;
        case 'fecha':
          r.writeInt32LE(dia(String(v)), p);
          break;
        case 'fechaHora':
          r.writeDoubleLE(msFechaHora(String(v)), p);
          break;
        case 'logico':
          r[p] = v ? 1 : 0;
          break;
        case 'entero2':
          r.writeInt16LE(Number(v), p);
          break;
        case 'entero4':
          r.writeInt32LE(Number(v), p);
          break;
        case 'real':
          r.writeDoubleLE(Number(v), p);
          break;
        case 'memo': {
          const datos = cp1252(String(v));
          const id = 1000 + ++idMemo;
          const primero = bloques.length;
          const trozos = Math.max(1, Math.ceil(datos.length / 494));
          for (let t = 0; t < trozos; t++) {
            const b = Buffer.alloc(512);
            const n = bloques.length;
            b.writeUInt32LE(t === 0 ? 0 : n - 1, 0x00);
            b.writeUInt32LE(t === trozos - 1 ? 0 : n + 1, 0x04);
            const trozo = datos.slice(t * 494, (t + 1) * 494);
            b.writeUInt16LE(trozo.length, 0x08);
            if (t === 0) {
              b.writeUInt32LE(id, 0x0a);
              b.writeUInt32LE(datos.length, 0x0e);
            }
            trozo.copy(b, 18);
            bloques.push(b);
          }
          r.writeUInt32LE(primero, p);
          r.writeUInt32LE(id, p + 4);
          break;
        }
      }
    }
    return r;
  });

  const dat = path.join(carpeta, `${tabla}.dat`);
  fs.writeFileSync(dat, Buffer.concat([cab, ...registros]));
  if (defs.some((d) => d.c.tipo === 'memo')) fs.writeFileSync(path.join(carpeta, `${tabla}.blb`), Buffer.concat(bloques));
  return dat;
}
