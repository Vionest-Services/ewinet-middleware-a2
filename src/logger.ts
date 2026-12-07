import { pino } from 'pino';

export type Logger = ReturnType<typeof pino>;

/** Registro en JSON por la salida estándar (NSSM/pm2 lo llevan a archivo). Nunca registra credenciales. */
export function crearLogger(nivel: string): Logger {
  return pino({
    level: nivel,
    base: { servicio: 'middleware-a2' },
    redact: { paths: ['*.password', '*.jwt', 'authorization', 'req.headers.authorization'], censor: '[oculto]' },
    timestamp: pino.stdTimeFunctions.isoTime,
  });
}
