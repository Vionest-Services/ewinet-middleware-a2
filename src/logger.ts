// Registro de eventos en JSON, una línea por evento, por la salida estándar (NSSM lo lleva a logs\servicio.log).
// Sin dependencias. Nunca escribe credenciales: los campos con nombre de clave o token se ocultan.

export type NivelLog = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent';
type Datos = Record<string, unknown>;
type Metodo = (datosOMensaje?: Datos | string, mensaje?: string) => void;

export interface Logger {
  fatal: Metodo;
  error: Metodo;
  warn: Metodo;
  info: Metodo;
  debug: Metodo;
  trace: Metodo;
  child(contexto: Datos): Logger;
}

const PESO: Record<NivelLog, number> = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60, silent: Infinity };
const OCULTAR = /password|contrase|pwd|jwt|token|authorization|conexion/i;

function serializable(_k: string, v: unknown): unknown {
  if (v instanceof Error) return { mensaje: v.message, tipo: v.name, pila: v.stack };
  return v;
}

function ocultar(datos: Datos): Datos {
  const r: Datos = {};
  for (const [k, v] of Object.entries(datos)) r[k] = OCULTAR.test(k) && typeof v === 'string' ? '[oculto]' : v;
  return r;
}

export function crearLogger(nivel: NivelLog | string, contexto: Datos = { servicio: 'middleware-a2' }, salida: (linea: string) => void = (l) => process.stdout.write(l)): Logger {
  const minimo = PESO[nivel as NivelLog] ?? PESO.info;
  const metodo = (n: Exclude<NivelLog, 'silent'>): Metodo => (datosOMensaje, mensaje) => {
    if (PESO[n] < minimo) return;
    const datos = typeof datosOMensaje === 'string' ? {} : datosOMensaje ?? {};
    const msg = typeof datosOMensaje === 'string' ? datosOMensaje : mensaje;
    const linea = { hora: new Date().toISOString(), nivel: n, ...contexto, ...ocultar(datos), ...(msg ? { msg } : {}) };
    salida(`${JSON.stringify(linea, serializable)}\n`);
  };
  return {
    fatal: metodo('fatal'),
    error: metodo('error'),
    warn: metodo('warn'),
    info: metodo('info'),
    debug: metodo('debug'),
    trace: metodo('trace'),
    child: (extra) => crearLogger(nivel, { ...contexto, ...extra }, salida),
  };
}
