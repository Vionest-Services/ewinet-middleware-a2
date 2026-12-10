import * as path from 'path';
import { cargarEnv } from './entorno';
import type { NivelLog } from './logger';

// Configuración por variables de entorno (o el archivo .env de la carpeta del servicio).
// Se valida todo al arrancar: un valor inválido detiene el servicio con un mensaje claro.

export type Motor = 'odbc' | 'json';

export interface Config {
  NODE_ENV: 'production' | 'development' | 'test';
  LOG_LEVEL: NivelLog;

  // --- Hacia la API de E-Winet
  EWINET_API_URL: string;
  /** JWT (audiencia ewinet-a2-ingesta) que emite la API. */
  EWINET_JWT?: string;
  EWINET_API_TIMEOUT_MS: number;
  EWINET_API_REINTENTOS: number;

  // --- Base de datos de a2 (solo lectura)
  /** odbc = DBISAM por ODBC (la base real); json = archivos de prueba. */
  A2_DB_MOTOR: Motor;
  /** Cadena de conexión ODBC: «DSN=a2lectura» o «Driver={DBISAM 4 ODBC Driver};ConnectionType=Local;…». */
  A2_ODBC_CONEXION?: string;
  /** PowerShell que ejecuta el lector ODBC. Vacío = el de 32 bits de Windows (el driver de DBISAM es de 32 bits). */
  A2_ODBC_POWERSHELL?: string;
  /** Consulta de la prueba de conexión (dist\diagnostico.js). */
  A2_ODBC_SQL_PRUEBA: string;
  A2_DB_TIMEOUT_MS: number;
  /** Solo A2_DB_MOTOR=json: carpeta con <consulta>.json. */
  A2_JSON_DIR: string;

  // --- Sincronización
  CONSULTAS_DIR: string;
  ESTADO_DIR: string;
  INTERVALO_MIN: number;
  SINCRONIZAR_AL_INICIAR: boolean;
  LOTE_REGISTROS: number;
  LOTE_MAX_MB: number;
  /** Facturas y cobros se releen solo desde hoy − N días (el resto, en la pasada completa). */
  VENTANA_DIAS: number;
  DESDE_COMPLETO: string;
  /** Hora (0–23, hora de Caracas) de la pasada completa diaria que reenvía todo; −1 la desactiva. */
  REENVIO_COMPLETO_HORA: number;
}

const NIVELES: readonly NivelLog[] = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'];

export function leerConfig(entorno: NodeJS.ProcessEnv = process.env): Config {
  if (entorno === process.env) cargarEnv(path.resolve(process.cwd(), process.env.ENV_FILE || '.env'));

  const errores: string[] = [];
  const valor = (k: string): string | undefined => {
    const v = entorno[k];
    return v === undefined || v.trim() === '' ? undefined : v.trim();
  };
  const texto = (k: string, porDefecto: string) => valor(k) ?? porDefecto;
  const opcion = <T extends string>(k: string, opciones: readonly T[], porDefecto?: T): T => {
    const v = valor(k) ?? porDefecto;
    if (v === undefined) {
      errores.push(`${k}: es obligatorio (${opciones.join(' | ')})`);
      return opciones[0] as T;
    }
    if (!(opciones as readonly string[]).includes(v)) errores.push(`${k}: "${v}" no es uno de ${opciones.join(' | ')}`);
    return v as T;
  };
  const entero = (k: string, porDefecto: number, min: number, max: number) => {
    const v = valor(k);
    if (v === undefined) return porDefecto;
    const n = Number(v);
    if (!Number.isInteger(n) || n < min || n > max) {
      errores.push(`${k}: debe ser un entero entre ${min} y ${max}`);
      return porDefecto;
    }
    return n;
  };
  const booleano = (k: string, porDefecto: boolean) => {
    const v = valor(k)?.toLowerCase();
    if (v === undefined) return porDefecto;
    if (['true', '1', 'si', 'sí'].includes(v)) return true;
    if (['false', '0', 'no'].includes(v)) return false;
    errores.push(`${k}: debe ser true o false`);
    return porDefecto;
  };

  const c: Config = {
    NODE_ENV: opcion('NODE_ENV', ['production', 'development', 'test'] as const, 'production'),
    LOG_LEVEL: opcion('LOG_LEVEL', NIVELES, 'info'),
    EWINET_API_URL: texto('EWINET_API_URL', 'https://apicobranza.ewinet.com'),
    EWINET_JWT: valor('EWINET_JWT'),
    EWINET_API_TIMEOUT_MS: entero('EWINET_API_TIMEOUT_MS', 60_000, 5_000, 300_000),
    EWINET_API_REINTENTOS: entero('EWINET_API_REINTENTOS', 6, 0, 12),
    A2_DB_MOTOR: opcion('A2_DB_MOTOR', ['odbc', 'json'] as const),
    A2_ODBC_CONEXION: valor('A2_ODBC_CONEXION'),
    A2_ODBC_POWERSHELL: valor('A2_ODBC_POWERSHELL'),
    A2_ODBC_SQL_PRUEBA: texto('A2_ODBC_SQL_PRUEBA', 'SELECT COUNT(*) AS n FROM Szonas'),
    A2_DB_TIMEOUT_MS: entero('A2_DB_TIMEOUT_MS', 120_000, 5_000, 1_800_000),
    A2_JSON_DIR: texto('A2_JSON_DIR', './datos-json'),
    CONSULTAS_DIR: texto('CONSULTAS_DIR', './consultas'),
    ESTADO_DIR: texto('ESTADO_DIR', './estado'),
    INTERVALO_MIN: entero('INTERVALO_MIN', 10, 1, 1440),
    SINCRONIZAR_AL_INICIAR: booleano('SINCRONIZAR_AL_INICIAR', true),
    LOTE_REGISTROS: entero('LOTE_REGISTROS', 1000, 50, 5000),
    LOTE_MAX_MB: entero('LOTE_MAX_MB', 4, 1, 5),
    VENTANA_DIAS: entero('VENTANA_DIAS', 90, 1, 3650),
    DESDE_COMPLETO: texto('DESDE_COMPLETO', '2000-01-01'),
    REENVIO_COMPLETO_HORA: entero('REENVIO_COMPLETO_HORA', 3, -1, 23),
  };

  let url: URL | null = null;
  try {
    url = new URL(c.EWINET_API_URL);
  } catch {
    errores.push(`EWINET_API_URL: "${c.EWINET_API_URL}" no es una URL`);
  }
  if (c.EWINET_JWT !== undefined && c.EWINET_JWT.length < 40) errores.push('EWINET_JWT: no parece un JWT (muy corto)');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.DESDE_COMPLETO)) errores.push('DESDE_COMPLETO: use el formato AAAA-MM-DD');
  if (c.NODE_ENV === 'production') {
    if (url && url.protocol !== 'https:') errores.push('EWINET_API_URL: en producción la API debe ser https');
    if (!c.EWINET_JWT) errores.push('EWINET_JWT: falta el JWT que emite la API');
  }
  if (c.A2_DB_MOTOR === 'odbc' && !c.A2_ODBC_CONEXION) errores.push('A2_ODBC_CONEXION: A2_DB_MOTOR=odbc requiere la cadena de conexión ODBC (por ejemplo DSN=a2lectura)');

  if (errores.length) throw new Error(`Configuración inválida:\n${errores.map((e) => `  · ${e}`).join('\n')}`);
  return c;
}
