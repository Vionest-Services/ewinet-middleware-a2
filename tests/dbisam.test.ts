import * as assert from 'assert';
import * as fs from 'fs';
import { CONSULTAS, redondear2, type LeerTabla } from '../src/fuentes/consultasA2';
import { desdeWindows1252, estructura, leerTabla, type FilaDbisam } from '../src/fuentes/dbisam';
import { carpetaTemporal } from './apoyo';
import { escribirTabla, type CampoPrueba } from './tablaDbisam';

const CAMPOS: CampoPrueba[] = [
  { nombre: 'CODIGO', tipo: 'texto', largo: 10 },
  { nombre: 'NOMBRE', tipo: 'texto', largo: 30 },
  { nombre: 'FECHA', tipo: 'fecha' },
  { nombre: 'MOMENTO', tipo: 'fechaHora' },
  { nombre: 'ACTIVO', tipo: 'logico' },
  { nombre: 'CANTIDAD', tipo: 'entero2' },
  { nombre: 'NUMERO', tipo: 'entero4' },
  { nombre: 'MONTO', tipo: 'real' },
  { nombre: 'NOTA', tipo: 'memo' },
  { nombre: 'AÑO', tipo: 'entero2' },
];
const LARGA = 'Dirección '.repeat(80); // 800 caracteres: el memo ocupa dos bloques del .blb

async function tablaDePrueba() {
  const dir = await carpetaTemporal('mw-a2-dbisam-');
  const dat = escribirTabla(dir, 'SPrueba', CAMPOS, [
    { valores: { CODIGO: 'C-1', NOMBRE: 'José Ñandú €', FECHA: '2026-12-08', MOMENTO: '2026-11-19 14:05:09', ACTIVO: true, CANTIDAD: -3, NUMERO: 123456, MONTO: 889.58, NOTA: 'corta', AÑO: 2026 } },
    { borrada: true, valores: { CODIGO: 'BORRADA' } },
    { valores: { CODIGO: 'C-3', NOMBRE: null, FECHA: '1899-12-30', ACTIVO: false, NOTA: LARGA } },
  ]);
  return { dir, dat };
}

describe('lector DBISAM (solo lectura)', () => {
  it('lee todos los tipos, omite los borrados y respeta los nulos', async () => {
    const { dir } = await tablaDePrueba();
    const filas = await leerTabla(dir, 'SPrueba', CAMPOS.map((c) => c.nombre));
    assert.strictEqual(filas.length, 2);
    assert.deepStrictEqual(filas[0], {
      CODIGO: 'C-1',
      NOMBRE: 'José Ñandú €',
      FECHA: '2026-12-08',
      MOMENTO: '2026-11-19 14:05:09',
      ACTIVO: true,
      CANTIDAD: -3,
      NUMERO: 123456,
      MONTO: 889.58,
      NOTA: 'corta',
      AÑO: 2026,
    });
    assert.deepStrictEqual(filas[1], { CODIGO: 'C-3', NOMBRE: null, FECHA: '1899-12-30', MOMENTO: null, ACTIVO: false, CANTIDAD: null, NUMERO: null, MONTO: null, NOTA: LARGA, AÑO: null });
  });

  it('no distingue mayúsculas en el nombre de la tabla ni de los campos', async () => {
    const { dir } = await tablaDePrueba();
    const filas = await leerTabla(dir, 'sprueba', ['codigo', 'año']);
    assert.deepStrictEqual(filas[0], { codigo: 'C-1', año: 2026 });
  });

  it('aplica el filtro sobre las columnas pedidas', async () => {
    const { dir } = await tablaDePrueba();
    const filas = await leerTabla(dir, 'SPrueba', ['CODIGO', 'ACTIVO'], { filtro: (f) => f.ACTIVO === true });
    assert.deepStrictEqual(filas, [{ CODIGO: 'C-1', ACTIVO: true }]);
    // el filtro ya ve el texto de los memos
    const largas = await leerTabla(dir, 'SPrueba', ['CODIGO', 'NOTA'], { filtro: (f) => typeof f.NOTA === 'string' && f.NOTA.length > 500 });
    assert.deepStrictEqual(largas.map((f) => f.CODIGO), ['C-3']);
  });

  it('nunca escribe: el archivo queda idéntico', async () => {
    const { dir, dat } = await tablaDePrueba();
    const antes = fs.readFileSync(dat);
    const mtime = fs.statSync(dat).mtimeMs;
    await leerTabla(dir, 'SPrueba', ['CODIGO', 'NOTA']);
    assert.ok(fs.readFileSync(dat).equals(antes));
    assert.strictEqual(fs.statSync(dat).mtimeMs, mtime);
  });

  it('si a2 escribe durante la lectura, vuelve a leer', async () => {
    const { dir, dat } = await tablaDePrueba();
    let llamadas = 0;
    const filas = await leerTabla(dir, 'SPrueba', ['CODIGO'], {
      filtro: () => {
        if (llamadas++ === 0) {
          // a2 guarda un cambio: la fecha de última modificación de la cabecera cambia
          const fd = fs.openSync(dat, 'r+');
          const b = Buffer.alloc(8);
          b.writeDoubleLE(-647246.5, 0);
          fs.writeSync(fd, b, 0, 8, 0x3f);
          fs.closeSync(fd);
        }
        return true;
      },
    });
    assert.deepStrictEqual(filas.map((f) => f.CODIGO), ['C-1', 'C-3']);
    assert.ok(llamadas > 2, 'debió leer la tabla otra vez');
  });

  it('si la tabla no deja de cambiar, avisa en vez de entregar una mezcla', async () => {
    const { dir, dat } = await tablaDePrueba();
    let n = 0;
    await assert.rejects(
      leerTabla(dir, 'SPrueba', ['CODIGO'], {
        intentos: 2,
        filtro: () => {
          const fd = fs.openSync(dat, 'r+');
          const b = Buffer.alloc(8);
          b.writeDoubleLE(-647000 + n++, 0);
          fs.writeSync(fd, b, 0, 8, 0x3f);
          fs.closeSync(fd);
          return true;
        },
      }),
      /la modificó durante 2 lecturas/,
    );
  });

  it('errores claros: tabla, campo, firma', async () => {
    const { dir } = await tablaDePrueba();
    await assert.rejects(leerTabla(dir, 'SNoExiste', ['X']), /No existe la tabla SNoExiste/);
    await assert.rejects(leerTabla(dir, 'SPrueba', ['FC_OTRO']), /no tiene el campo FC_OTRO/);
    escribirTabla(dir, 'SCifrada', CAMPOS.slice(0, 1), [{ valores: { CODIGO: 'x' } }], { firma: Buffer.alloc(16, 7) });
    await assert.rejects(leerTabla(dir, 'SCifrada', ['CODIGO']), /no es una tabla DBISAM 4 sin cifrar/);
  });

  it('estructura sin leer datos', async () => {
    const { dir } = await tablaDePrueba();
    const e = await estructura(dir, 'SPrueba');
    assert.strictEqual(e.registros, 2);
    assert.deepStrictEqual(e.campos.map((c) => c.nombre), CAMPOS.map((c) => c.nombre));
    assert.deepStrictEqual(e.campos.map((c) => c.tipo), [1, 1, 2, 11, 4, 5, 6, 7, 3, 5]);
  });

  it('Windows-1252', () => {
    assert.strictEqual(desdeWindows1252(Buffer.from([0x80, 0x9f, 0xd1, 0xe9, 0x00, 0x41])), '€ŸÑé');
  });
});

/** Tablas en memoria con la misma interfaz que el lector (aplica el filtro igual). */
function tablas(datos: Record<string, FilaDbisam[]>): LeerTabla {
  return async (tabla, columnas, filtro) =>
    (datos[tabla] ?? []).map((f) => Object.fromEntries(columnas.map((c) => [c, f[c] ?? null])) as FilaDbisam).filter((f) => !filtro || filtro(f));
}

describe('consultas de a2 (lógica de los JOIN)', () => {
  const cxc = (tipo: number, extra: FilaDbisam): FilaDbisam => ({ FCC_TIPOTRANSACCION: tipo, FCC_FECHAEMISION: '2026-12-01 09:00:00', ...extra });
  const leer = tablas({
    SOperacionInv: [
      { FTI_TIPO: 11, FTI_DOCUMENTO: 'F-1', FTI_NUMEROCONTROL: '00-1', FTI_FACTORREFERENCIA: 400 },
      { FTI_TIPO: 11, FTI_DOCUMENTO: 'F-2', FTI_NUMEROCONTROL: '00-2', FTI_FACTORREFERENCIA: 400 },
      { FTI_TIPO: 11, FTI_DOCUMENTO: 'F-3', FTI_NUMEROCONTROL: '00-3', FTI_FACTORREFERENCIA: 0 }, // sin tasa: no se envía
    ],
    Scuentasxcobrar: [
      cxc(1, { FCC_NUMERO: 'F-1', FCC_CODIGO: 'CLI-1', FCC_FECHAVENCIMIENTO: '2026-12-15 00:00:00', FCC_BASEIMPONIBLE: 4000, FCC_MONTODOCUMENTO: 4640, FCC_SALDODOCUMENTO: 4640, FCC_CODIGOUNICO: 10 }),
      cxc(54, { FCC_NUMERO: 'F-1', FCC_CODIGO: 'CLI-1', FCC_CODIGOUNICO2: 10, FCC_DOCUMENTOORIGEN: 'Factura', FCC_SALDODOCUMENTO: 1000 }),
      cxc(54, { FCC_NUMERO: 'F-1', FCC_CODIGO: 'CLI-1', FCC_CODIGOUNICO2: 10, FCC_DOCUMENTOORIGEN: 'Factura', FCC_SALDODOCUMENTO: 600 }),
      cxc(1, { FCC_NUMERO: 'F-2', FCC_CODIGO: 'CLI-2', FCC_BASEIMPONIBLE: 1000, FCC_MONTODOCUMENTO: 1160, FCC_SALDODOCUMENTO: 1160, FCC_CODIGOUNICO: 11 }),
      cxc(1, { FCC_NUMERO: 'F-3', FCC_CODIGO: 'CLI-2', FCC_BASEIMPONIBLE: 1, FCC_MONTODOCUMENTO: 1, FCC_SALDODOCUMENTO: 1, FCC_CODIGOUNICO: 12 }),
      cxc(1, { FCC_NUMERO: 'F-0', FCC_CODIGO: 'CLI-1', FCC_FECHAEMISION: '2026-01-01 08:00:00', FCC_BASEIMPONIBLE: 1, FCC_MONTODOCUMENTO: 1, FCC_CODIGOUNICO: 9 }),
      cxc(4, { FCC_NUMERO: 'F-1', FCC_CODIGO: 'CLI-1', FCC_CODIGOUNICO: 20, FCC_MONTODOCUMENTO: 3040 }),
      cxc(4, { FCC_NUMERO: 'F-1', FCC_CODIGO: 'CLI-9', FCC_CODIGOUNICO: 21, FCC_MONTODOCUMENTO: 50 }), // la factura es de otro cliente
      cxc(4, { FCC_NUMERO: 'X', FCC_CODIGO: 'CLI-1', FCC_CODIGOUNICO: 22, FCC_MONTODOCUMENTO: 0 }), // monto 0: no es un cobro
    ],
    SDetalleVenta: [
      { FDI_TIPOOPERACION: 11, FDI_FECHAOPERACION: '2026-12-01', FDI_DOCUMENTO: 'F-1', FDI_LINEA: 0, FDI_CODIGO: 'PLAN', FDI_CANTIDAD: 1, FDI_PRECIOCONDESCUENTO: 4000, FDI_PORCENTIMPUESTO1: 1 },
      { FDI_TIPOOPERACION: 11, FDI_FECHAOPERACION: '2026-12-01', FDI_DOCUMENTO: 'F-1', FDI_LINEA: 1, FDI_CODIGO: 'OTRO', FDI_CANTIDAD: 2, FDI_PRECIOCONDESCUENTO: 10, FDI_PORCENTIMPUESTO1: 0 },
      { FDI_TIPOOPERACION: 12, FDI_FECHAOPERACION: '2026-12-01', FDI_DOCUMENTO: 'F-1', FDI_LINEA: 2 },
    ],
    Sinventario: [{ FI_CODIGO: 'PLAN', FI_DESCRIPCION: 'Plan 50' }],
  });

  it('facturas: tasa de Ventas, suma de las deudas y ventana de fechas', async () => {
    const filas = await CONSULTAS.facturas(leer, '2026-11-01');
    assert.deepStrictEqual(filas, [
      { numero: 'F-1', numero_control: '00-1', cliente_codigo: 'CLI-1', fecha_emision: '2026-12-01', fecha_vencimiento: '2026-12-15', base_imponible_usd: 10, iva_usd: 1.6, total_usd: 11.6, saldo_usd: 4 },
      { numero: 'F-2', numero_control: '00-2', cliente_codigo: 'CLI-2', fecha_emision: '2026-12-01', fecha_vencimiento: null, base_imponible_usd: 2.5, iva_usd: 0.4, total_usd: 2.9, saldo_usd: 2.9 },
    ]);
  });

  it('cobros: la factura del mismo cliente, o ninguna', async () => {
    const filas = await CONSULTAS.cobros(leer, '2026-11-01');
    assert.deepStrictEqual(filas, [
      { numero: 'A2-20', cliente_codigo: 'CLI-1', factura_numero: 'F-1', fecha: '2026-12-01', moneda: 'VES', monto: 3040 },
      { numero: 'A2-21', cliente_codigo: 'CLI-9', factura_numero: null, fecha: '2026-12-01', moneda: 'VES', monto: 50 },
    ]);
  });

  it('renglones: línea desde 1, precio en USD y exento', async () => {
    const filas = await CONSULTAS.facturas_renglones(leer, '2026-11-01');
    assert.deepStrictEqual(filas, [
      { factura_numero: 'F-1', linea: 1, descripcion: 'Plan 50', cantidad: 1, precio_unitario_usd: 10, exento: 0 },
      { factura_numero: 'F-1', linea: 2, descripcion: null, cantidad: 2, precio_unitario_usd: 0.03, exento: 1 },
    ]);
  });

  it('zonas y clientes: el estado de a2 es lógico (verdadero = activo)', async () => {
    const leer2 = tablas({
      Szonas: [
        { FZ_CODIGO: 'Z1', FZ_DESCRIPCION: 'Centro', FZ_STATUS: true },
        { FZ_CODIGO: 'Z2', FZ_DESCRIPCION: 'Norte', FZ_STATUS: false },
      ],
      Sclientes: [{ FC_CODIGO: 'C1', FC_STATUS: true, FC_TELEFONO: '0'.repeat(40), FC_DIRECCION1: 'x'.repeat(600) }],
    });
    assert.deepStrictEqual((await CONSULTAS.zonas(leer2, '')).map((z) => z.activo), [1, 0]);
    const [c] = await CONSULTAS.clientes(leer2, '');
    assert.strictEqual(c?.estado, 'ACTIVO');
    assert.strictEqual(String(c?.telefono_movil).length, 30);
    assert.strictEqual(String(c?.direccion).length, 500);
  });

  it('ROUND(x, 2) como en SQL', () => {
    assert.strictEqual(redondear2(0.025), 0.03);
    assert.strictEqual(redondear2(-0.025), -0.03);
    assert.strictEqual(redondear2(2.675), 2.68);
    assert.strictEqual(redondear2(null), null);
  });
});
