import { existsSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

// Carga .env (si existe) sin dependencias; lo ya definido en el entorno manda.
const archivoEnv = path.resolve(process.cwd(), process.env.ENV_FILE ?? '.env');
if (existsSync(archivoEnv)) process.loadEnvFile(archivoEnv);

const vacio = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const opcional = <T extends z.ZodTypeAny>(s: T) => z.preprocess(vacio, s.optional());
const entero = (porDefecto: number, min: number, max: number) =>
  z.preprocess((v) => (v === undefined || v === '' ? porDefecto : Number(v)), z.number().int().min(min).max(max));
const booleano = (porDefecto: boolean) =>
  z
    .preprocess((v) => (v === undefined || v === '' ? porDefecto : typeof v === 'string' ? v.toLowerCase() : v), z.union([z.boolean(), z.enum(['true', 'false', '1', '0', 'si', 'no'])]))
    .transform((v) => v === true || v === 'true' || v === '1' || v === 'si');
const lista = z
  .string()
  .default('')
  .transform((s) => s.split(',').map((x) => x.trim()).filter(Boolean));

const esquema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
    HOST: z.string().default('127.0.0.1'),
    PORT: entero(4100, 1, 65535),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
    ZONA_HORARIA: z.string().default('America/Caracas'),

    // --- Hacia la API de E-Winet ---------------------------------------------------------
    EWINET_API_URL: z.string().url().default('https://apicobranza.ewinet.com'),
    /** JWT (audiencia ewinet-a2-ingesta) emitido por la API: `npm run a2:jwt -- --emitir=ingesta` en la API. */
    EWINET_JWT: opcional(z.string().min(40)),
    EWINET_API_TIMEOUT_MS: entero(60_000, 5_000, 300_000),
    EWINET_API_REINTENTOS: entero(6, 0, 12),

    // --- Desde la API hacia el middleware (JWT entrante) ------------------------------
    /** Clave PÚBLICA Ed25519 de la API (PEM en base64). Solo verifica: no permite firmar nada. */
    A2_JWT_PUBLIC_KEY: opcional(z.string().min(40)),
    CORS_ORIGINS: lista,
    RATE_LIMIT_POR_MIN: entero(240, 10, 100_000),

    // --- Base de datos de a2 (solo lectura) ---------------------------------------------
    A2_DB_MOTOR: z.enum(['odbc', 'mssql', 'firebird', 'postgres', 'mysql', 'json']),
    /** Solo A2_DB_MOTOR=odbc (DBISAM): cadena de conexión ODBC, p. ej. «DSN=a2lectura» o con Driver=…;ConnectionType=Local;CatalogName=…;ReadOnly=True. */
    A2_ODBC_CONEXION: opcional(z.string().min(3)),
    /** PowerShell que ejecuta el lector ODBC. Por defecto el de 32 bits (el driver de DBISAM es de 32 bits). */
    A2_ODBC_POWERSHELL: opcional(z.string()),
    /** Consulta de prueba de conexión (npm run diagnostico). Use una tabla pequeña real de a2, p. ej. SELECT COUNT(*) FROM zonas. */
    A2_ODBC_SQL_PRUEBA: z.string().default('SELECT 1'),
    A2_DB_HOST: z.string().default('127.0.0.1'),
    A2_DB_PORT: opcional(z.preprocess((v) => Number(v), z.number().int().min(1).max(65535))),
    A2_DB_NOMBRE: opcional(z.string()),
    A2_DB_USUARIO: opcional(z.string()),
    A2_DB_PASSWORD: opcional(z.string()),
    A2_DB_ENCRIPTAR: booleano(false),
    A2_DB_CONFIAR_CERTIFICADO: booleano(true),
    A2_DB_TIMEOUT_MS: entero(120_000, 5_000, 1_800_000),
    A2_DB_POOL: entero(3, 1, 10),
    /** Solo A2_DB_MOTOR=json: carpeta con <entidad>.json (pruebas y cargas desde archivos exportados). */
    A2_JSON_DIR: z.string().default('./datos-json'),

    // --- Sincronización -------------------------------------------------------------------
    CONSULTAS_DIR: z.string().default('./consultas'),
    ESTADO_DIR: z.string().default('./estado'),
    INTERVALO_MIN: entero(10, 1, 1440),
    SINCRONIZAR_AL_INICIAR: booleano(true),
    LOTE_REGISTROS: entero(1000, 50, 5000),
    LOTE_MAX_MB: entero(4, 1, 5),
    /** Facturas y cobros se releen solo desde hoy − N días (el resto, en la pasada completa). */
    VENTANA_DIAS: entero(90, 1, 3650),
    DESDE_COMPLETO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default('2000-01-01'),
    /** Hora (0–23, hora de Caracas) de la pasada completa diaria que reenvía todo; −1 la desactiva. */
    REENVIO_COMPLETO_HORA: entero(3, -1, 23),
  })
  .superRefine((e, ctx) => {
    const exigir = (c: boolean, campo: string, mensaje: string) => {
      if (!c) ctx.addIssue({ code: 'custom', path: [campo], message: mensaje });
    };
    if (e.NODE_ENV === 'production') {
      exigir(e.EWINET_API_URL.startsWith('https://'), 'EWINET_API_URL', 'En producción la API debe ser https');
      exigir(!!e.EWINET_JWT, 'EWINET_JWT', 'Falta el JWT que emite la API');
      exigir(!!e.A2_JWT_PUBLIC_KEY, 'A2_JWT_PUBLIC_KEY', 'Falta la clave pública de la API (sin ella el servicio no puede validar a nadie)');
    }
    if (e.A2_DB_MOTOR === 'odbc') exigir(!!e.A2_ODBC_CONEXION, 'A2_ODBC_CONEXION', 'A2_DB_MOTOR=odbc requiere la cadena de conexión ODBC (ver documentacion/01-metodo-de-extraccion.md)');
    if (e.A2_DB_MOTOR !== 'json' && e.A2_DB_MOTOR !== 'odbc') {
      exigir(!!e.A2_DB_NOMBRE, 'A2_DB_NOMBRE', 'Indique la base de datos (o la ruta del archivo .fdb en Firebird)');
      exigir(!!e.A2_DB_USUARIO, 'A2_DB_USUARIO', 'Indique el usuario de SOLO LECTURA');
    }
  });

export type Config = z.infer<typeof esquema>;

export function leerConfig(entorno: NodeJS.ProcessEnv = process.env): Config {
  const r = esquema.safeParse(entorno);
  if (!r.success) {
    const lineas = r.error.issues.map((i) => `  · ${i.path.join('.') || '(raíz)'}: ${i.message}`).join('\n');
    throw new Error(`Configuración inválida:\n${lineas}`);
  }
  return r.data;
}
