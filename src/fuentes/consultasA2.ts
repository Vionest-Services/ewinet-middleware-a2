import type { FilaDbisam, ValorDbisam } from './dbisam';
import type { Fila } from './tipos';

// Las consultas sobre las tablas de a2 (DBISAM, carpeta Empre001\Data), escritas en TypeScript porque
// el servicio lee los archivos directamente, sin motor SQL. Cada una devuelve las columnas del contrato v1.0.
// De dónde sale cada campo y por qué: documentacion/04-hallazgos-a2.md §4.

export type LeerTabla = (tabla: string, columnas: string[], filtro?: (f: FilaDbisam) => boolean) => Promise<FilaDbisam[]>;
type Consulta = (leer: LeerTabla, desde: string) => Promise<Fila[]>;

// ------------------------------------------------------------------------- utilidades
const txt = (v: ValorDbisam | undefined): string | null => (typeof v === 'string' ? v : null);
const num = (v: ValorDbisam | undefined): number | null => (typeof v === 'number' ? v : typeof v === 'boolean' ? Number(v) : null);
/** Fecha de una fecha y hora («AAAA-MM-DD HH:MM:SS» → «AAAA-MM-DD»). */
const dia = (v: ValorDbisam | undefined): string | null => (typeof v === 'string' ? v.slice(0, 10) : null);
/** Fecha (o fecha y hora) desde «desde», como «campo >= :desde» en SQL: un nulo no pasa. */
const desdeEl = (v: ValorDbisam | undefined, desde: string) => typeof v === 'string' && v >= desde;
/** ROUND(x, 2) de SQL: medio céntimo se aleja del cero. */
export const redondear2 = (x: number | null): number | null => (x === null ? null : (Math.sign(x) * Math.round(Math.abs(x) * 100 + 1e-9)) / 100);
const dividir = (a: number | null, b: number) => (a === null ? null : a / b);
/** Agrupa filas por clave (lo que en SQL sería el JOIN). */
function indice<T>(filas: FilaDbisam[], clave: (f: FilaDbisam) => string | null, valor: (f: FilaDbisam) => T): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const f of filas) {
    const k = clave(f);
    if (k === null) continue;
    const lista = m.get(k);
    if (lista) lista.push(valor(f));
    else m.set(k, [valor(f)]);
  }
  return m;
}
const clave2 = (a: ValorDbisam | undefined, b: ValorDbisam | undefined) => (a === null || a === undefined || b === null || b === undefined ? null : `${String(a)}\u0001${String(b)}`);

/** Facturas de Ventas (SOperacionInv, FTI_TIPO = 11) con tasa válida, por número de factura: número de control y tasa del día. */
async function ventas(leer: LeerTabla) {
  const filas = await leer('SOperacionInv', ['FTI_TIPO', 'FTI_DOCUMENTO', 'FTI_NUMEROCONTROL', 'FTI_FACTORREFERENCIA'], (f) => f.FTI_TIPO === 11 && (num(f.FTI_FACTORREFERENCIA) ?? 0) > 1);
  return indice(filas, (f) => txt(f.FTI_DOCUMENTO), (f) => ({ control: txt(f.FTI_NUMEROCONTROL), tasa: num(f.FTI_FACTORREFERENCIA)! }));
}

// ------------------------------------------------------------------------- activas
/** Szonas (18 zonas). FZ_STATUS (lógico) verdadero es zona en uso. Confianza alta. */
const zonas: Consulta = async (leer) =>
  (await leer('Szonas', ['FZ_CODIGO', 'FZ_DESCRIPCION', 'FZ_STATUS'])).map((z) => ({
    codigo: z.FZ_CODIGO,
    nombre: z.FZ_DESCRIPCION,
    activo: num(z.FZ_STATUS) === 1 ? 1 : 0,
  }));

/**
 * Sclientes. FC_STATUS (lógico) verdadero es cliente activo (746 de los 773 activos facturaron en oct-nov 2026, contra
 * 46 de 1.825 inactivos). a2 no distingue «suspendido». Confianza alta.
 * FC_TELEFONO admite 40 caracteres y el contrato 30: se recorta. FC_FECHAINICIO está vacía en el 94 %.
 */
const clientes: Consulta = async (leer) =>
  (await leer('Sclientes', ['FC_CODIGO', 'FC_RIF', 'FC_DESCRIPCION', 'FC_EMAIL', 'FC_TELEFONO', 'TELEFONO2', 'FC_DIRECCION1', 'FC_ZONA', 'FC_STATUS', 'FC_FECHAINICIO'])).map((c) => ({
    codigo: c.FC_CODIGO,
    documento: c.FC_RIF,
    nombre: c.FC_DESCRIPCION,
    email: c.FC_EMAIL,
    telefono_movil: txt(c.FC_TELEFONO)?.slice(0, 30) ?? null,
    telefono_fijo: c.TELEFONO2,
    direccion: txt(c.FC_DIRECCION1)?.slice(0, 500) ?? null,
    zona_codigo: c.FC_ZONA,
    estado: num(c.FC_STATUS) === 1 ? 'ACTIVO' : 'INACTIVO',
    fecha_alta: c.FC_FECHAINICIO,
  }));

/**
 * Facturas. Confianza media. En a2 una factura está en tres lugares:
 *  · Scuentasxcobrar tipo 1: la factura fiscal (número, base, total), en bolívares.
 *  · SOperacionInv tipo 11: la misma factura en Ventas, con el número de control y la TASA del día
 *    (la de la factura fiscal viene vacía en el 93 % de las recientes). Sin esa tasa no se envía.
 *  · Scuentasxcobrar tipo 54 con FCC_DOCUMENTOORIGEN = 'Factura': la deuda, con el SALDO; su
 *    FCC_CODIGOUNICO2 apunta a la factura. Puede haber más de una; si no hay, el saldo es el de la factura.
 * Montos a USD con la tasa de la propia factura. iva_usd = total − base, para que la suma cuadre al céntimo.
 */
const facturas: Consulta = async (leer, desde) => {
  const tasas = await ventas(leer);
  const cxc = await leer(
    'Scuentasxcobrar',
    ['FCC_TIPOTRANSACCION', 'FCC_NUMERO', 'FCC_CODIGO', 'FCC_FECHAEMISION', 'FCC_FECHAVENCIMIENTO', 'FCC_BASEIMPONIBLE', 'FCC_MONTODOCUMENTO', 'FCC_SALDODOCUMENTO', 'FCC_CODIGOUNICO', 'FCC_CODIGOUNICO2', 'FCC_DOCUMENTOORIGEN'],
    (f) => (f.FCC_TIPOTRANSACCION === 1 && desdeEl(f.FCC_FECHAEMISION, desde)) || (f.FCC_TIPOTRANSACCION === 54 && f.FCC_DOCUMENTOORIGEN === 'Factura'),
  );
  const deudas = indice(cxc.filter((d) => d.FCC_TIPOTRANSACCION === 54), (d) => clave2(d.FCC_CODIGOUNICO2, d.FCC_CODIGO), (d) => num(d.FCC_SALDODOCUMENTO));
  const grupos = new Map<string, Fila & { saldo_usd: number | null }>();
  for (const f of cxc) {
    if (f.FCC_TIPOTRANSACCION !== 1) continue;
    const saldos = deudas.get(clave2(f.FCC_CODIGOUNICO, f.FCC_CODIGO) ?? '') ?? [null];
    for (const o of tasas.get(txt(f.FCC_NUMERO) ?? '') ?? []) {
      const base = redondear2(dividir(num(f.FCC_BASEIMPONIBLE), o.tasa));
      const total = redondear2(dividir(num(f.FCC_MONTODOCUMENTO), o.tasa));
      const fila = {
        numero: f.FCC_NUMERO,
        numero_control: o.control,
        cliente_codigo: f.FCC_CODIGO,
        fecha_emision: dia(f.FCC_FECHAEMISION),
        fecha_vencimiento: dia(f.FCC_FECHAVENCIMIENTO),
        base_imponible_usd: base,
        iva_usd: total === null || base === null ? null : redondear2(total - base),
        total_usd: total,
      };
      // GROUP BY de todas las columnas y SUM(COALESCE(saldo de la deuda, saldo de la factura) / tasa)
      const k = JSON.stringify(fila);
      const g = grupos.get(k) ?? { ...fila, saldo_usd: null };
      for (const s of saldos) {
        const v = dividir(s ?? num(f.FCC_SALDODOCUMENTO), o.tasa);
        if (v !== null) g.saldo_usd = (g.saldo_usd ?? 0) + v;
      }
      grupos.set(k, g);
    }
  }
  return [...grupos.values()];
};

/**
 * Renglones de las facturas: SDetalleVenta tipo 11. FDI_PRECIOCONDESCUENTO es el precio UNITARIO sin IVA
 * (base = Σ precio × cantidad en 407 de 408 facturas). FDI_LINEA empieza en 0. FDI_PORCENTIMPUESTO1 = 0: exento.
 * La tasa es la de la factura en Ventas. Confianza alta.
 */
const facturas_renglones: Consulta = async (leer, desde) => {
  const tasas = await ventas(leer);
  const articulos = indice(await leer('Sinventario', ['FI_CODIGO', 'FI_DESCRIPCION']), (i) => txt(i.FI_CODIGO), (i) => i.FI_DESCRIPCION);
  const renglones = await leer(
    'SDetalleVenta',
    ['FDI_TIPOOPERACION', 'FDI_FECHAOPERACION', 'FDI_DOCUMENTO', 'FDI_LINEA', 'FDI_CODIGO', 'FDI_CANTIDAD', 'FDI_PRECIOCONDESCUENTO', 'FDI_PORCENTIMPUESTO1'],
    (r) => r.FDI_TIPOOPERACION === 11 && desdeEl(r.FDI_FECHAOPERACION, desde),
  );
  const filas: Fila[] = [];
  for (const r of renglones) {
    const linea = num(r.FDI_LINEA);
    const impuesto = num(r.FDI_PORCENTIMPUESTO1);
    for (const o of tasas.get(txt(r.FDI_DOCUMENTO) ?? '') ?? []) {
      for (const descripcion of articulos.get(txt(r.FDI_CODIGO) ?? '') ?? [null]) {
        filas.push({
          factura_numero: r.FDI_DOCUMENTO,
          linea: linea === null ? null : linea + 1,
          descripcion,
          cantidad: r.FDI_CANTIDAD,
          precio_unitario_usd: redondear2(dividir(num(r.FDI_PRECIOCONDESCUENTO), o.tasa)),
          exento: impuesto === 0 ? 1 : 0,
        });
      }
    }
  }
  return filas;
};

/**
 * Cobros: Scuentasxcobrar tipo 4 (abono). El pago lleva el mismo cliente y número que la deuda (tipo 54) que
 * cancela, y la deuda apunta a la factura (tipo 1) por FCC_CODIGOUNICO2. Si hay varias deudas con ese número
 * (16 de 1.795 pagos recientes en la copia), se toma la factura de número menor; si la factura es de otro
 * cliente, el cobro va sin factura. Monto en bolívares (moneda VES). Confianza media.
 * Aún sin referencia ni banco: están en STransCuentas, pero la llave con el pago no está confirmada.
 */
const cobros: Consulta = async (leer, desde) => {
  const cxc = await leer(
    'Scuentasxcobrar',
    ['FCC_TIPOTRANSACCION', 'FCC_CODIGOUNICO', 'FCC_CODIGOUNICO2', 'FCC_CODIGO', 'FCC_NUMERO', 'FCC_FECHAEMISION', 'FCC_MONTODOCUMENTO'],
    (f) =>
      f.FCC_TIPOTRANSACCION === 1 ||
      f.FCC_TIPOTRANSACCION === 54 ||
      (f.FCC_TIPOTRANSACCION === 4 && desdeEl(f.FCC_FECHAEMISION, desde) && (num(f.FCC_MONTODOCUMENTO) ?? 0) > 0),
  );
  const deudas = indice(cxc.filter((d) => d.FCC_TIPOTRANSACCION === 54), (d) => clave2(d.FCC_CODIGO, d.FCC_NUMERO), (d) => d.FCC_CODIGOUNICO2);
  const facturasPorId = indice(cxc.filter((f) => f.FCC_TIPOTRANSACCION === 1), (f) => (f.FCC_CODIGOUNICO === null ? null : String(f.FCC_CODIGOUNICO)), (f) => f);
  const grupos = new Map<string, Fila>();
  for (const p of cxc) {
    if (p.FCC_TIPOTRANSACCION !== 4) continue;
    let menor: string | null = null;
    for (const id of deudas.get(clave2(p.FCC_CODIGO, p.FCC_NUMERO) ?? '') ?? []) {
      for (const f of facturasPorId.get(id === null ? '' : String(id)) ?? []) {
        const n = txt(f.FCC_NUMERO);
        if (f.FCC_CODIGO === p.FCC_CODIGO && n !== null && (menor === null || n < menor)) menor = n;
      }
    }
    const fila = {
      numero: p.FCC_CODIGOUNICO === null ? null : `A2-${String(p.FCC_CODIGOUNICO)}`,
      cliente_codigo: p.FCC_CODIGO,
      factura_numero: menor,
      fecha: dia(p.FCC_FECHAEMISION),
      moneda: 'VES',
      monto: p.FCC_MONTODOCUMENTO,
    };
    const k = JSON.stringify([fila.numero, fila.cliente_codigo, fila.fecha, fila.monto]);
    const previa = grupos.get(k);
    if (!previa || (menor !== null && (previa.factura_numero === null || menor < String(previa.factura_numero)))) grupos.set(k, fila);
  }
  return [...grupos.values()];
};

// ------------------------------------------------------------------------- pendientes (no se cargan por defecto)
/**
 * Planes: Sinventario de la categoría 'COT'. BLOQUEADA: a2 no guarda las velocidades que el contrato exige,
 * 'COT' incluye cargos que no son planes y el precio «mensual» (6 niveles en a2InvCostosPrecios) está por confirmar.
 */
const planes: Consulta = async (leer) => {
  const precios = indice(await leer('a2InvCostosPrecios', ['FIC_CODEITEM', 'FIC_P01PRECIOTOTALEXT']), (p) => txt(p.FIC_CODEITEM), (p) => p.FIC_P01PRECIOTOTALEXT);
  const filas: Fila[] = [];
  for (const i of await leer('Sinventario', ['FI_CODIGO', 'FI_DESCRIPCION', 'FI_STATUS', 'FI_CATEGORIA'], (i) => i.FI_CATEGORIA === 'COT')) {
    for (const precio of precios.get(txt(i.FI_CODIGO) ?? '') ?? [null]) {
      filas.push({ codigo: i.FI_CODIGO, nombre: i.FI_DESCRIPCION, activo: num(i.FI_STATUS) === 1 ? 1 : 0, precio_mensual_usd: precio });
    }
  }
  return filas;
};

/**
 * Contratos: Scargosfijos (un cargo por cliente y producto que se factura cada mes) de productos 'COT'.
 * a2 no tiene número de contrato: se usa el autoincremento del cargo. BLOQUEADA: faltan fecha_inicio
 * y precio_mensual_usd, obligatorios en el contrato v1.0. El estado sale del cliente.
 */
const contratos: Consulta = async (leer) => {
  const clientesPorCodigo = indice(await leer('Sclientes', ['FC_CODIGO', 'FC_ZONA', 'FC_STATUS', 'FC_FECHAINICIO', 'FC_DIACORTE']), (c) => txt(c.FC_CODIGO), (c) => c);
  const cot = indice(await leer('Sinventario', ['FI_CODIGO', 'FI_CATEGORIA'], (i) => i.FI_CATEGORIA === 'COT'), (i) => txt(i.FI_CODIGO), () => true);
  const filas: Fila[] = [];
  for (const f of await leer('Scargosfijos', ['BASE_AUTOINCREMENT', 'FCF_CLIENTE', 'FCF_CODIGOPRODUCTO'])) {
    const vecesCot = cot.get(txt(f.FCF_CODIGOPRODUCTO) ?? '')?.length ?? 0;
    for (const c of clientesPorCodigo.get(txt(f.FCF_CLIENTE) ?? '') ?? []) {
      for (let i = 0; i < vecesCot; i++) {
        filas.push({
          numero: f.BASE_AUTOINCREMENT === null ? null : `CF-${String(f.BASE_AUTOINCREMENT)}`,
          cliente_codigo: f.FCF_CLIENTE,
          plan_codigo: f.FCF_CODIGOPRODUCTO,
          zona_codigo: c.FC_ZONA,
          estado: num(c.FC_STATUS) === 1 ? 'ACTIVO' : 'RETIRADO',
          fecha_inicio: c.FC_FECHAINICIO,
          dia_facturacion: c.FC_DIACORTE,
        });
      }
    }
  }
  return filas;
};

/**
 * Tasas: Smoneda, fila del dólar ('$'). a2 guarda solo la tasa vigente y la fecha en que se actualizó.
 * DECIDIR ANTES DE ACTIVAR: en la API, la tasa que llega de a2 reemplaza a la del BCV de esa fecha, y la de a2
 * la escribe quien opera a2 (no siempre es la del BCV).
 */
const tasas: Consulta = async (leer) =>
  (await leer('Smoneda', ['FM_SIMBOLO', 'FM_LASTUPDATE', 'FM_FACTOR'], (m) => m.FM_SIMBOLO === '$')).map((m) => ({
    fecha: dia(m.FM_LASTUPDATE),
    tasa_usd_ves: m.FM_FACTOR,
  }));

export const CONSULTAS = { zonas, planes, clientes, contratos, facturas, facturas_renglones, cobros, tasas };
export type IdConsulta = keyof typeof CONSULTAS;
export const esConsulta = (id: string): id is IdConsulta => Object.prototype.hasOwnProperty.call(CONSULTAS, id);

/** Tablas que lee cada consulta (para el diagnóstico). */
export const TABLAS: Record<IdConsulta, string[]> = {
  zonas: ['Szonas'],
  planes: ['Sinventario', 'a2InvCostosPrecios'],
  clientes: ['Sclientes'],
  contratos: ['Scargosfijos', 'Sclientes', 'Sinventario'],
  facturas: ['Scuentasxcobrar', 'SOperacionInv'],
  facturas_renglones: ['SDetalleVenta', 'SOperacionInv', 'Sinventario'],
  cobros: ['Scuentasxcobrar'],
  tasas: ['Smoneda'],
};
