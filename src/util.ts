// Utilidades sin dependencias, compatibles con Node.js 12.

/**
 * Venezuela usa UTC−4 todo el año (sin horario de verano) desde 2016. Se usa un desfase fijo en lugar de
 * Intl: el Node 12 oficial trae ICU reducido y no garantiza los datos de zonas horarias ni el formato local.
 */
export const DESFASE_CARACAS_MS = -4 * 3_600_000;

/** Día de calendario (AAAA-MM-DD) en Caracas para un instante dado. */
export const diaCaracas = (d: Date) => new Date(d.getTime() + DESFASE_CARACAS_MS).toISOString().slice(0, 10);

/** Fecha y hora de calendario de Caracas. */
export function ahoraCaracas(base = new Date()) {
  const local = new Date(base.getTime() + DESFASE_CARACAS_MS);
  return { fecha: local.toISOString().slice(0, 10), hora: local.getUTCHours() };
}

export const restarDias = (fecha: string, dias: number) => new Date(Date.parse(`${fecha}T00:00:00Z`) - dias * 86_400_000).toISOString().slice(0, 10);

/** Base64 con el alfabeto de URL y sin relleno (Node 12 no tiene la codificación 'base64url'). */
export const base64Url = (b: Buffer) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Decodifica base64url a texto UTF-8. */
export const desdeBase64Url = (s: string) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');

export const dormir = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
