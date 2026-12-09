import { createHash } from 'node:crypto';
import { ESPEC, ESPEC_RENGLON, type Campo, type Entidad, type Registro } from './contrato.js';

// Convierte una fila cruda de la base de datos de a2 (tipos del controlador: Date,
// Decimal, Buffer, CHAR con relleno…) en el JSON del contrato. Cada campo se
// normaliza según su tipo; lo que no calza se descarta con un motivo claro.

export type Resultado = { ok: true; registro: Registro } | { ok: false; clave: string | null; motivo: string };

const ZONA = process.env.ZONA_HORARIA ?? 'America/Caracas';

/** Los controladores devuelven las columnas en mayúsculas o minúsculas según el motor. */
const minusculas = (fila: Record<string, unknown>): Registro => Object.fromEntries(Object.entries(fila).map(([k, v]) => [k.toLowerCase(), v]));

function fechaDeDate(d: Date): string {
  // Una columna DATE llega como medianoche UTC: se toma el día UTC tal cual.
  // Una columna con hora (DATETIME) se lleva al día de calendario de Caracas.
  const esMedianocheUtc = d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0 && d.getUTCMilliseconds() === 0;
  if (esMedianocheUtc) return d.toISOString().slice(0, 10);
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function esFechaReal(s: string) {
  const [a, m, d] = s.split('-').map(Number) as [number, number, number];
  const f = new Date(Date.UTC(a, m - 1, d));
  return f.getUTCFullYear() === a && f.getUTCMonth() === m - 1 && f.getUTCDate() === d;
}

/**
 * a2 (Delphi/DBISAM) guarda la fecha "vacía" como 1899-12-30 (el cero de TDateTime).
 * Cualquier fecha anterior a 1900 se trata como ausente, no como fecha real.
 */
const FECHA_VACIA_HASTA = 1900;
const esFechaVacia = (s: string) => /^\d{4}-/.test(s) && Number(s.slice(0, 4)) < FECHA_VACIA_HASTA;

function aTexto(v: unknown): string | null {
  if (v === null || v === undefined || Buffer.isBuffer(v)) return null;
  if (v instanceof Date) return v.toISOString();
  const s = (typeof v === 'string' ? v : String(v)).replace(/\u0000/g, '').trim();
  return s === '' ? null : s;
}

function convertir(nombre: string, valor: unknown, c: Campo): { ok: true; v: unknown } | { ok: false; motivo: string } {
  const mal = (motivo: string) => ({ ok: false as const, motivo: `${nombre}: ${motivo}` });
  const vacio = valor === null || valor === undefined || (typeof valor === 'string' && valor.trim() === '');
  if (vacio) return c.req ? mal('es obligatorio') : { ok: true, v: null };

  switch (c.tipo) {
    case 'texto': {
      const s = aTexto(valor)!;
      if (c.valores) {
        const u = s.toUpperCase();
        return c.valores.includes(u) ? { ok: true, v: u } : mal(`"${s}" no es uno de ${c.valores.join(' · ')}`);
      }
      return c.max && s.length > c.max ? mal(`supera ${c.max} caracteres`) : { ok: true, v: s };
    }
    case 'fecha': {
      let s: string;
      if (valor instanceof Date) s = fechaDeDate(valor);
      else {
        const x = String(valor).trim();
        const dmy = /^(\d{2})[/-](\d{2})[/-](\d{4})/.exec(x);
        s = dmy ? `${dmy[3]}-${dmy[2]}-${dmy[1]}` : x.slice(0, 10);
      }
      if (esFechaVacia(s)) return c.req ? mal('es obligatorio (a2 la tiene vacía)') : { ok: true, v: null };
      return /^\d{4}-\d{2}-\d{2}$/.test(s) && esFechaReal(s) ? { ok: true, v: s } : mal(`fecha inválida "${String(valor)}"`);
    }
    case 'marca': {
      if (esFechaVacia(valor instanceof Date ? (Number.isNaN(valor.getTime()) ? '' : valor.toISOString()) : String(valor).trim())) return { ok: true, v: null };
      if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? mal('marca de tiempo inválida') : { ok: true, v: valor.toISOString() };
      let s = String(valor).trim().replace(' ', 'T');
      // Sin zona horaria: la hora es la de Caracas (UTC−4, sin cambio de horario).
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)) s += '-04:00';
      else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += 'T00:00:00-04:00';
      const d = new Date(s);
      return Number.isNaN(d.getTime()) || !/(Z|[+-]\d{2}:?\d{2})$/.test(s) ? mal(`marca de tiempo inválida "${String(valor)}"`) : { ok: true, v: d.toISOString() };
    }
    case 'monto':
    case 'monto3':
    case 'monto8': {
      const dec = c.tipo === 'monto' ? 2 : c.tipo === 'monto3' ? 3 : 8;
      let s = typeof valor === 'number' ? String(valor) : String(valor).trim();
      if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.'); // decimal con coma
      // Admite notación científica: el lector ODBC escribe los double con Convert.ToString, y un residuo de
      // punto flotante (un saldo en cero tras restas) sale como 1.13686837721616E-13.
      if (!/^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(s)) return mal(`monto inválido "${String(valor)}"`);
      const n = Number(s);
      if (!Number.isFinite(n) || Math.abs(n) >= 1e14) return mal(`monto inválido "${String(valor)}"`);
      const v = n.toFixed(dec);
      return { ok: true, v: /^-0\.0+$/.test(v) ? v.slice(1) : v }; // -1e-13 → "0.00", no "-0.00"
    }
    case 'entero': {
      const n = typeof valor === 'bigint' ? Number(valor) : Number(String(valor).trim());
      return Number.isInteger(n) ? { ok: true, v: n } : mal(`entero inválido "${String(valor)}"`);
    }
    case 'bool': {
      const s = String(valor).trim().toUpperCase();
      if (valor === true || ['1', 'TRUE', 'S', 'SI', 'SÍ', 'T', 'Y'].includes(s)) return { ok: true, v: true };
      if (valor === false || ['0', 'FALSE', 'N', 'NO', 'F'].includes(s)) return { ok: true, v: false };
      return mal(`booleano inválido "${String(valor)}"`);
    }
  }
}

function normalizarCampos(spec: Record<string, Campo>, fila: Registro): { ok: true; registro: Registro } | { ok: false; motivo: string } {
  const registro: Registro = {};
  const errores: string[] = [];
  for (const [nombre, campo] of Object.entries(spec)) {
    const r = convertir(nombre, fila[nombre], campo);
    if (!r.ok) errores.push(r.motivo);
    else if (r.v !== null) registro[nombre] = r.v;
  }
  return errores.length ? { ok: false, motivo: errores.join('; ') } : { ok: true, registro };
}

export function normalizarRegistro(entidad: Entidad, filaCruda: Record<string, unknown>): Resultado {
  const fila = minusculas(filaCruda);
  const spec = ESPEC[entidad];
  const clave = aTexto(fila[spec.clave] instanceof Date ? fechaDeDate(fila[spec.clave] as Date) : fila[spec.clave]);
  const r = normalizarCampos(spec.campos, fila);
  if (!r.ok) return { ok: false, clave, motivo: r.motivo };
  if (entidad === 'FACTURAS') {
    // Controles que la API repite; así el error queda en el registro de este servicio también.
    const g = r.registro;
    const n = (k: string) => Number(g[k] ?? 0);
    const suma = n('base_imponible_usd') + n('iva_usd') + n('exento_usd');
    if (Math.abs(suma - n('total_usd')) > 0.01) return { ok: false, clave, motivo: `total_usd: ${n('total_usd').toFixed(2)} ≠ base + IVA + exento (${suma.toFixed(2)})` };
    if (n('saldo_usd') > suma + 0.005) return { ok: false, clave, motivo: 'saldo_usd: el saldo supera el total' };
  }
  return { ok: true, registro: r.registro };
}

export function normalizarRenglon(filaCruda: Record<string, unknown>) {
  return normalizarCampos(ESPEC_RENGLON, minusculas(filaCruda));
}

/** JSON con las claves ordenadas: el mismo contenido da siempre la misma huella. */
function estable(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(estable);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, estable((v as Registro)[k])]));
  return v ?? null;
}

/** Huella del registro. `actualizado_en` no cuenta: solo importa que cambie el contenido. */
export function huella(registro: Registro): string {
  const { actualizado_en: _omitido, ...resto } = registro;
  return createHash('sha256').update(JSON.stringify(estable(resto)), 'utf8').digest('base64url').slice(0, 22);
}
