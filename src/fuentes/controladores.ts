import { execFile } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import type { Config } from '../config';
import type { Consulta, Fila, Fuente } from './tipos';

const fsp = fs.promises;

// ----------------------------------------------------------------------------- ODBC (DBISAM)
/**
 * Lee por ODBC con PowerShell (scripts/odbc-leer.ps1). El driver ODBC de DBISAM es de 32 bits: el PowerShell
 * de 32 bits (SysWOW64) lo carga con System.Data.Odbc, que ya viene con Windows, sin módulos nativos que
 * compilar. Cada consulta es un proceso corto: abre la conexión, ejecuta el SELECT y devuelve JSON.
 */
class FuenteOdbc implements Fuente {
  readonly motor = 'odbc';
  constructor(private readonly c: Config) {}

  private powershell(): string {
    if (this.c.A2_ODBC_POWERSHELL) return this.c.A2_ODBC_POWERSHELL;
    const raiz = process.env.SystemRoot || 'C:\\Windows';
    const x86 = path.join(raiz, 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    return fs.existsSync(x86) ? x86 : path.join(raiz, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  }

  /** scripts\odbc-leer.ps1, buscado hacia arriba desde este archivo (sirve en dist\ y en las pruebas). */
  private script(): string {
    let dir = __dirname;
    for (let i = 0; i < 5; i++) {
      const candidato = path.join(dir, 'scripts', 'odbc-leer.ps1');
      if (fs.existsSync(candidato)) return candidato;
      dir = path.dirname(dir);
    }
    throw new Error('No se encuentra scripts\\odbc-leer.ps1 junto al servicio');
  }

  async leer({ sql }: Consulta): Promise<Fila[]> {
    const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'mw-a2-sql-'));
    const archivoSql = path.join(dir, 'consulta.sql');
    try {
      await fsp.writeFile(archivoSql, sql, 'utf8');
      const salida = await new Promise<string>((ok, mal) => {
        execFile(
          this.powershell(),
          ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', this.script(), '-ArchivoSql', archivoSql, '-TimeoutSeg', String(Math.ceil(this.c.A2_DB_TIMEOUT_MS / 1000))],
          { env: { ...process.env, A2_ODBC_CONEXION: this.c.A2_ODBC_CONEXION ?? '' }, maxBuffer: 1024 * 1024 * 1024, timeout: this.c.A2_DB_TIMEOUT_MS + 30_000, windowsHide: true, encoding: 'utf8' },
          (e, stdout, stderr) => (e ? mal(new Error(`Lectura ODBC fallida: ${String(stderr).trim() || e.message}`)) : ok(stdout)),
        );
      });
      const filas: unknown = JSON.parse(salida);
      return Array.isArray(filas) ? (filas as Fila[]) : [];
    } finally {
      await fsp.unlink(archivoSql).catch(() => undefined);
      await fsp.rmdir(dir).catch(() => undefined);
    }
  }

  async probar() {
    // Una consulta pequeña sobre una tabla real; si el origen está mal configurado falla aquí.
    await this.leer({ id: 'probar', sql: this.c.A2_ODBC_SQL_PRUEBA });
  }
  async cerrar() {}
}

// ----------------------------------------------------------------------------- Archivos JSON
/** Lee <A2_JSON_DIR>/<consulta>.json (arreglo de filas). Solo para pruebas sin la base de a2. */
class FuenteJson implements Fuente {
  readonly motor = 'json';
  constructor(private readonly c: Config) {}
  async leer({ id }: Consulta): Promise<Fila[]> {
    try {
      const datos: unknown = JSON.parse(await fsp.readFile(path.join(this.c.A2_JSON_DIR, `${id}.json`), 'utf8'));
      return Array.isArray(datos) ? (datos as Fila[]) : [];
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw e;
    }
  }
  async probar() {}
  async cerrar() {}
}

export function crearFuente(c: Config): Fuente {
  return c.A2_DB_MOTOR === 'odbc' ? new FuenteOdbc(c) : new FuenteJson(c);
}
