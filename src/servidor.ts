import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import type { Config } from './config.js';
import { ORDEN_ENTIDADES, type Entidad } from './contrato.js';
import type { Veredicto } from './jwtEntrante.js';
import type { Logger } from './logger.js';
import type { Sincronizador } from './sincronizador.js';

// API HTTP del middleware. REGLA: sin un JWT válido firmado por la API, TODA ruta responde 401
// (también las inexistentes, para no revelar qué hay). Estas rutas nunca tocan la base de datos
// de a2 ni esperan a que termine una lectura: pedir una sincronización encola y responde 202,
// así que cualquier cantidad de peticiones simultáneas cuesta casi nada.

export interface DependenciasServidor {
  config: Config;
  log: Logger;
  sincronizador: Pick<Sincronizador, 'ejecutar' | 'instantanea'>;
  verificar: (token: string) => Promise<Veredicto>;
}

const NO_AUTORIZADO = { error: { codigo: 'NO_AUTORIZADO', mensaje: 'Credencial ausente o inválida' } };

export function crearApp({ config, log, sincronizador, verificar }: DependenciasServidor) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 'loopback'); // detrás de nginx en la misma máquina

  app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } }, crossOriginResourcePolicy: { policy: 'same-site' } }));

  // CORS: solo los orígenes de la lista (la API de E-Winet). Ayuda contra navegadores ajenos;
  // la seguridad real contra servidores es el JWT (y nginx / el cortafuegos).
  const permitidos = new Set(config.CORS_ORIGINS);
  app.use(
    cors({
      origin: (origen, cb) => cb(null, !origen || permitidos.has(origen)),
      methods: ['GET', 'POST'],
      allowedHeaders: ['Authorization', 'Content-Type'],
      maxAge: 600,
    }),
  );

  // El límite va antes de la autenticación: cuenta también los intentos con credencial errada.
  app.use(rateLimit({ windowMs: 60_000, limit: config.RATE_LIMIT_POR_MIN, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: { codigo: 'DEMASIADAS_SOLICITUDES', mensaje: 'Demasiadas solicitudes' } } }));

  // Autenticación: va antes que cualquier ruta.
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    const m = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') ?? '');
    const v = m?.[1] ? await verificar(m[1]) : ({ ok: false, motivo: 'credencial ausente' } as const);
    if (!v.ok) {
      log.warn({ ip: req.ip, ruta: `${req.method} ${req.path}`, motivo: v.motivo }, 'Acceso rechazado');
      res.status(401).set('WWW-Authenticate', 'Bearer').json(NO_AUTORIZADO);
      return;
    }
    res.locals.jti = v.jti;
    next();
  });

  app.use(express.json({ limit: '10kb' }));

  /** Estado del servicio y del último ciclo (lo que ve la API para saber si los datos están al día). */
  app.get('/v1/estado', async (_req, res) => {
    res.json({ datos: { servicio: 'middleware-a2', version: '1.0.0', motor: config.A2_DB_MOTOR, intervaloMin: config.INTERVALO_MIN, hora: new Date().toISOString(), ...(await sincronizador.instantanea()) } });
  });

  /** Liveness: responde 200 si el proceso está vivo (también requiere JWT). */
  app.get('/v1/salud', (_req, res) => {
    res.json({ estado: 'ok', hora: new Date().toISOString() });
  });

  /**
   * "Sincroniza ya": la API (o Administración desde el panel) pide un ciclo sin esperar a los 10 minutos.
   * Cuerpo opcional: { "entidades": ["facturas","cobros"], "completo": false }.
   * Responde 202 de inmediato; si ya hay un ciclo en marcha, se encola uno más.
   */
  app.post('/v1/sincronizar', (req, res) => {
    const cuerpo = (req.body ?? {}) as { entidades?: unknown; completo?: unknown };
    let entidades: Entidad[] | undefined;
    if (cuerpo.entidades !== undefined) {
      const pedidas = Array.isArray(cuerpo.entidades) ? cuerpo.entidades.map((x) => String(x).toUpperCase()) : [];
      const validas = ORDEN_ENTIDADES.filter((e) => pedidas.includes(e));
      if (!pedidas.length || validas.length !== pedidas.length) {
        res.status(422).json({ error: { codigo: 'VALIDACION', mensaje: 'entidades inválidas', detalles: { aceptadas: ORDEN_ENTIDADES.map((e) => e.toLowerCase()) } } });
        return;
      }
      entidades = validas;
    }
    void sincronizador
      .ejecutar({ motivo: `solicitado:${String(res.locals.jti).slice(0, 8)}`, completo: cuerpo.completo === true, ...(entidades ? { entidades } : {}) })
      .catch((e: unknown) => log.error({ err: e }, 'Ciclo solicitado falló'));
    res.status(202).json({ datos: { aceptado: true } });
  });

  app.use((_req, res) => {
    res.status(404).json({ error: { codigo: 'NO_ENCONTRADO', mensaje: 'Ruta inexistente' } });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
    if (status >= 500) log.error({ err }, 'Error no controlado');
    res.status(status >= 400 && status < 500 ? status : 500).json({ error: { codigo: status === 400 ? 'SOLICITUD_INVALIDA' : 'ERROR_INTERNO', mensaje: status === 400 ? 'JSON mal formado' : 'Error interno' } });
  });

  return app;
}
