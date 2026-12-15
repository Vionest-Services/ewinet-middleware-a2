import * as fs from 'fs';
import * as path from 'path';
import { dormir } from '../util';

const fsp = fs.promises;

// Lector de tablas DBISAM 4 (el formato de a2), escrito para este servicio: no usa el driver ODBC
// ni ninguna librería. SOLO LEE: abre los archivos en modo lectura, sin tomar candados, y nunca
// escribe en la carpeta de a2. Formato verificado sobre la copia de a2 (documentacion/04-hallazgos-a2.md §2.1):
//
//  <tabla>.dat   cabecera de 512 bytes
//                  0x09  16  firma de DBISAM (DBISAM_SIG)        0x29  4  registros
//                  0x2D   2  bytes por registro                 0x2F  2  campos
//                  0x3F   8  marca de la última modificación (DBISAM la cambia al guardar; ver 01 §4)
//                luego 768 bytes por campo
//                  +0x02  1  largo del nombre   +0x03  nombre (Windows-1252)
//                  +0xA4  1  tipo   +0xA5  1  subtipo   +0xA6  2  largo (texto)
//                  +0xA9  2  bytes del valor        +0xAC  2  posición en el registro
//                luego los registros, de largo fijo. Byte 0 del registro ≠ 0 → registro borrado.
//                En la posición de cada campo: 1 byte (0 = nulo) y después el valor.
//  <tabla>.blb   memos, en bloques de 512 bytes. Cabecera de cada bloque: 0x00 bloque anterior,
//                0x04 bloque siguiente (0 = último), 0x08 bytes de datos en este bloque; en el primero,
//                además, 0x0A id del memo y 0x0E largo total. Los datos empiezan en el byte 18.
//                El registro guarda el número del primer bloque y el id del memo.

const CABECERA = 0x200;
const DESCRIPTOR = 0x300;
const BLOQUE = 512;
const DATOS_BLOQUE = 18;
const FIRMA = Buffer.from('8abe8e592364cb403d71d2e3bc64d001', 'hex');
const LECTURA = 4 * 1024 * 1024;
const MS_DIA = 86_400_000;
/** Día 1 = 0001-01-01; el 1970-01-01 es el día 719163. */
const DIA_UNIX = 719_163;

export const TIPOS = { TEXTO: 1, FECHA: 2, MEMO: 3, LOGICO: 4, ENTERO2: 5, ENTERO4: 6, REAL: 7, BCD: 8, HORA: 10, FECHA_HORA: 11 } as const;
/** BCD (8) no se usa en las consultas de a2; si alguna lo pide, se avisa en vez de leerlo mal. */
const SOPORTADOS = new Set<number>([TIPOS.TEXTO, TIPOS.FECHA, TIPOS.MEMO, TIPOS.LOGICO, TIPOS.ENTERO2, TIPOS.ENTERO4, TIPOS.REAL, TIPOS.HORA, TIPOS.FECHA_HORA]);
/** Memo de texto; los demás subtipos son binarios (imágenes y datos internos de a2). */
const SUBTIPO_MEMO_TEXTO = 22;
/** Límite de las fechas de JavaScript (±100 millones de días desde 1970). */
const MS_MAXIMO = 8.64e15;

export interface CampoDbisam {
  nombre: string;
  tipo: number;
  subtipo: number;
  /** Largo declarado (solo texto). */
  largo: number;
  /** Bytes del valor, sin el byte de nulo. */
  bytes: number;
  /** Posición del byte de nulo dentro del registro. */
  posicion: number;
}

export type ValorDbisam = string | number | boolean | Buffer | null;
export type FilaDbisam = Record<string, ValorDbisam>;

export class ErrorDbisam extends Error {}

// ------------------------------------------------------------------------- Windows-1252
const CP1252_80_9F = [0x20ac, 0xfffd, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152, 0xfffd, 0x017d, 0xfffd,
  0xfffd, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0xfffd, 0x017e, 0x0178].map((c) => String.fromCharCode(c));

/** Texto en Windows-1252 (Node 12 no trae ese decodificador). Se detiene en el primer byte 0. */
export function desdeWindows1252(b: Buffer, inicio = 0, fin = b.length): string {
  let s = '';
  for (let i = inicio; i < fin; i++) {
    const x = b[i]!;
    if (x === 0) break;
    s += x >= 0x80 && x <= 0x9f ? CP1252_80_9F[x - 0x80] : String.fromCharCode(x);
  }
  return s;
}

const dos = (n: number) => (n < 10 ? `0${n}` : String(n));
/** «AAAA-MM-DD» del día DBISAM (1 = 0001-01-01). Un valor imposible se trata como nulo. */
function fechaDeDia(dia: number): string | null {
  const ms = (dia - DIA_UNIX) * MS_DIA;
  return Math.abs(ms) < MS_MAXIMO ? new Date(ms).toISOString().slice(0, 10) : null;
}
/** «AAAA-MM-DD HH:MM:SS», hora local de a2 (sin zona): milisegundos desde el día 0 de DBISAM. */
function fechaHoraDeMs(valor: number): string | null {
  const ms = Math.round(valor) - DIA_UNIX * MS_DIA;
  if (!Number.isFinite(ms) || Math.abs(ms) >= MS_MAXIMO) return null;
  const d = new Date(ms);
  return `${d.toISOString().slice(0, 10)} ${dos(d.getUTCHours())}:${dos(d.getUTCMinutes())}:${dos(d.getUTCSeconds())}`;
}
function horaDeMs(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${dos(Math.floor(s / 3600))}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
}

// ------------------------------------------------------------------------- archivos
/** Busca <nombre>.<ext> sin distinguir mayúsculas (en Windows da igual; en las pruebas en Linux no). */
async function archivoDe(carpeta: string, nombre: string, ext: string): Promise<string | null> {
  const buscado = `${nombre}.${ext}`.toLowerCase();
  const directo = path.join(carpeta, `${nombre}.${ext}`);
  if (fs.existsSync(directo)) return directo;
  const hallado = (await fsp.readdir(carpeta)).find((f) => f.toLowerCase() === buscado);
  return hallado ? path.join(carpeta, hallado) : null;
}

async function leerExacto(h: fs.promises.FileHandle, buf: Buffer, posicion: number, largo = buf.length): Promise<number> {
  let leidos = 0;
  while (leidos < largo) {
    const { bytesRead } = await h.read(buf, leidos, largo - leidos, posicion + leidos);
    if (bytesRead === 0) break;
    leidos += bytesRead;
  }
  return leidos;
}

export interface Estructura {
  tabla: string;
  archivo: string;
  campos: CampoDbisam[];
  bytesRegistro: number;
  registros: number;
  inicioDatos: number;
  /** Bytes del archivo .dat al abrirlo. */
  tamano: number;
  /** Marca de la última modificación (8 bytes de la cabecera, en hexadecimal): cambia cuando a2 guarda. */
  marca: string;
}

function leerEstructura(tabla: string, archivo: string, cab: Buffer, tamano: number): Estructura {
  if (cab.length < CABECERA || !cab.slice(0x09, 0x19).equals(FIRMA)) {
    throw new ErrorDbisam(`${tabla}: no es una tabla DBISAM 4 sin cifrar (firma distinta). Revise la versión de a2.`);
  }
  const bytesRegistro = cab.readUInt16LE(0x2d);
  const cantidad = cab.readUInt16LE(0x2f);
  const campos: CampoDbisam[] = [];
  for (let i = 0; i < cantidad; i++) {
    const o = CABECERA + i * DESCRIPTOR;
    if (o + DESCRIPTOR > cab.length) throw new ErrorDbisam(`${tabla}: cabecera incompleta`);
    const largoNombre = cab[o + 2]!;
    campos.push({
      nombre: desdeWindows1252(cab, o + 3, o + 3 + largoNombre),
      tipo: cab[o + 0xa4]!,
      subtipo: cab[o + 0xa5]!,
      largo: cab.readUInt16LE(o + 0xa6),
      bytes: cab.readUInt16LE(o + 0xa9),
      posicion: cab.readUInt16LE(o + 0xac),
    });
  }
  for (const c of campos) {
    if (!c.nombre || c.posicion + 1 + c.bytes > bytesRegistro) throw new ErrorDbisam(`${tabla}: definición de campo inválida (${c.nombre || '?'})`);
  }
  const marca = cab.slice(0x3f, 0x47).toString('hex');
  return { tabla, archivo, campos, bytesRegistro, registros: cab.readUInt32LE(0x29), inicioDatos: CABECERA + cantidad * DESCRIPTOR, tamano, marca };
}

/** Estructura de una tabla (campos y tamaño). Solo lee la cabecera. */
export async function estructura(carpeta: string, tabla: string): Promise<Estructura> {
  const archivo = await archivoDe(carpeta, tabla, 'dat');
  if (!archivo) throw new ErrorDbisam(`No existe la tabla ${tabla} (${tabla}.dat) en ${carpeta}`);
  const h = await fsp.open(archivo, 'r');
  try {
    const tamano = (await h.stat()).size;
    const base = Buffer.alloc(CABECERA);
    await leerExacto(h, base, 0);
    const cantidad = base.readUInt16LE(0x2f);
    const cab = Buffer.alloc(CABECERA + cantidad * DESCRIPTOR);
    await leerExacto(h, cab, 0);
    return leerEstructura(tabla, archivo, cab, tamano);
  } finally {
    await h.close();
  }
}

export interface OpcionesLectura {
  /** Se aplica a cada registro ya decodificado (solo con las columnas pedidas). */
  filtro?: (f: FilaDbisam) => boolean;
  /** Reintentos si a2 modifica la tabla durante la lectura. */
  intentos?: number;
}

/**
 * Lee las columnas pedidas de todos los registros vigentes. Para no devolver una mezcla si a2 escribe
 * mientras tanto, compara la cabecera antes y después (la fecha de última modificación cambia con cada
 * escritura) y, si cambió, vuelve a leer.
 */
export async function leerTabla(carpeta: string, tabla: string, columnas: readonly string[], op: OpcionesLectura = {}): Promise<FilaDbisam[]> {
  const intentos = op.intentos ?? 5;
  const archivo = await archivoDe(carpeta, tabla, 'dat');
  if (!archivo) throw new ErrorDbisam(`No existe la tabla ${tabla} (${tabla}.dat) en ${carpeta}`);
  for (let intento = 1; ; intento++) {
    const r = await leerUnaVez(carpeta, tabla, archivo, columnas, op.filtro);
    if (r) return r;
    if (intento >= intentos) throw new ErrorDbisam(`${tabla}: a2 la modificó durante ${intentos} lecturas seguidas; se reintenta en el próximo ciclo`);
    await dormir(500 * intento);
  }
}

async function leerUnaVez(carpeta: string, tabla: string, archivo: string, columnas: readonly string[], filtro?: (f: FilaDbisam) => boolean): Promise<FilaDbisam[] | null> {
  const h = await fsp.open(archivo, 'r'); // lectura compartida: a2 sigue leyendo y escribiendo normalmente
  let blb: fs.promises.FileHandle | null = null;
  try {
    const tamano = (await h.stat()).size;
    const base = Buffer.alloc(CABECERA);
    await leerExacto(h, base, 0);
    const cab = Buffer.alloc(CABECERA + base.readUInt16LE(0x2f) * DESCRIPTOR);
    await leerExacto(h, cab, 0);
    const e = leerEstructura(tabla, archivo, cab, tamano);

    const porNombre = new Map(e.campos.map((c) => [c.nombre.toUpperCase(), c]));
    const pedidos = columnas.map((n) => {
      const c = porNombre.get(n.toUpperCase());
      if (!c) throw new ErrorDbisam(`${tabla}: no tiene el campo ${n} (¿cambió la versión de a2?)`);
      if (!SOPORTADOS.has(c.tipo)) throw new ErrorDbisam(`${tabla}.${c.nombre}: tipo ${c.tipo} no soportado`);
      return { clave: n, c };
    });
    const filas: FilaDbisam[] = [];
    const total = Math.floor((tamano - e.inicioDatos) / e.bytesRegistro);
    const porTanda = Math.max(1, Math.floor(LECTURA / e.bytesRegistro));
    const buf = Buffer.alloc(porTanda * e.bytesRegistro);
    for (let desde = 0; desde < total; desde += porTanda) {
      const n = Math.min(porTanda, total - desde);
      const leidos = await leerExacto(h, buf, e.inicioDatos + desde * e.bytesRegistro, n * e.bytesRegistro);
      const completos = Math.floor(leidos / e.bytesRegistro);
      for (let i = 0; i < completos; i++) {
        const o = i * e.bytesRegistro;
        if (buf[o] !== 0) continue; // borrado
        const fila: FilaDbisam = {};
        for (const { clave, c } of pedidos) {
          const p = o + c.posicion;
          if (buf[p] === 0) {
            fila[clave] = null;
            continue;
          }
          const v = p + 1;
          switch (c.tipo) {
            case TIPOS.TEXTO:
              fila[clave] = desdeWindows1252(buf, v, v + c.bytes);
              break;
            case TIPOS.FECHA:
              fila[clave] = fechaDeDia(buf.readInt32LE(v));
              break;
            case TIPOS.FECHA_HORA:
              fila[clave] = fechaHoraDeMs(buf.readDoubleLE(v));
              break;
            case TIPOS.HORA:
              fila[clave] = horaDeMs(buf.readInt32LE(v));
              break;
            case TIPOS.LOGICO:
              fila[clave] = buf[v] !== 0;
              break;
            case TIPOS.ENTERO2:
              fila[clave] = buf.readInt16LE(v);
              break;
            case TIPOS.ENTERO4:
              fila[clave] = buf.readInt32LE(v);
              break;
            case TIPOS.REAL:
              fila[clave] = buf.readDoubleLE(v);
              break;
            case TIPOS.MEMO: {
              // Se lee ya, para que el filtro vea el texto. El .blb se abre la primera vez que hace falta.
              const bloque = buf.readUInt32LE(v);
              if (bloque === 0) {
                fila[clave] = null;
                break;
              }
              if (!blb) {
                const archivoBlb = await archivoDe(carpeta, tabla, 'blb');
                if (!archivoBlb) throw new ErrorDbisam(`${tabla}: falta ${tabla}.blb (memos)`);
                blb = await fsp.open(archivoBlb, 'r');
              }
              const datos = await leerMemo(blb, tabla, bloque, buf.readUInt32LE(v + 4));
              fila[clave] = c.subtipo === SUBTIPO_MEMO_TEXTO ? desdeWindows1252(datos) : datos;
              break;
            }
          }
        }
        if (filtro && !filtro(fila)) continue;
        filas.push(fila);
      }
    }

    // ¿Cambió la tabla mientras se leía? (cabecera, con la fecha de última modificación, y tamaño)
    const despues = Buffer.alloc(CABECERA);
    await leerExacto(h, despues, 0);
    if (!despues.equals(cab.slice(0, CABECERA)) || (await h.stat()).size !== tamano) return null;
    return filas;
  } finally {
    await h.close();
    if (blb) await blb.close();
  }
}

async function leerMemo(h: fs.promises.FileHandle, tabla: string, primero: number, id: number): Promise<Buffer> {
  const bloque = Buffer.alloc(BLOQUE);
  if ((await leerExacto(h, bloque, primero * BLOQUE)) < DATOS_BLOQUE) throw new ErrorDbisam(`${tabla}: memo fuera del archivo .blb`);
  if (bloque.readUInt32LE(0x0a) !== id) throw new ErrorDbisam(`${tabla}: memo inconsistente (bloque ${primero})`);
  const total = bloque.readUInt32LE(0x0e);
  const salida = Buffer.alloc(total);
  let copiados = 0;
  let actual = primero;
  for (let vueltas = 0; copiados < total; vueltas++) {
    const enBloque = Math.min(bloque.readUInt16LE(0x08), BLOQUE - DATOS_BLOQUE, total - copiados);
    bloque.copy(salida, copiados, DATOS_BLOQUE, DATOS_BLOQUE + enBloque);
    copiados += enBloque;
    const siguiente = bloque.readUInt32LE(0x04);
    if (copiados >= total) break;
    if (!siguiente || siguiente === actual || vueltas > total) throw new ErrorDbisam(`${tabla}: cadena de memo cortada (bloque ${actual})`);
    actual = siguiente;
    if ((await leerExacto(h, bloque, actual * BLOQUE)) < DATOS_BLOQUE) throw new ErrorDbisam(`${tabla}: memo fuera del archivo .blb`);
  }
  return salida;
}
