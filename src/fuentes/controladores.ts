import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Config } from '../config.js';
import { cargarControlador, type Consulta, type Fila, type Fuente } from './tipos.js';

// Una clase por motor. Todas abren la conexión en modo SOLO LECTURA cuando el motor
// lo permite, y todas reciben SQL que ya pasó por exigirSoloLectura().

// ----------------------------------------------------------------------------- SQL Server
class FuenteMssql implements Fuente {
  readonly motor = 'mssql';
  private pool: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  constructor(private readonly c: Config) {}
  private async conectar() {
    if (this.pool) return this.pool;
    const sql = await cargarControlador('mssql');
    this.pool = await new sql.ConnectionPool({
      server: this.c.A2_DB_HOST,
      ...(this.c.A2_DB_PORT ? { port: this.c.A2_DB_PORT } : {}),
      database: this.c.A2_DB_NOMBRE,
      user: this.c.A2_DB_USUARIO,
      password: this.c.A2_DB_PASSWORD,
      requestTimeout: this.c.A2_DB_TIMEOUT_MS,
      pool: { max: this.c.A2_DB_POOL, min: 0, idleTimeoutMillis: 30_000 },
      options: { encrypt: this.c.A2_DB_ENCRIPTAR, trustServerCertificate: this.c.A2_DB_CONFIAR_CERTIFICADO, readOnlyIntent: true, useUTC: true },
    }).connect();
    return this.pool;
  }
  async leer({ sql }: Consulta): Promise<Fila[]> {
    const pool = await this.conectar();
    // READ UNCOMMITTED: no bloquea a quienes facturan en a2 mientras leemos (ver documentación).
    const r = await pool.request().query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;\n${sql}`);
    return r.recordset as Fila[];
  }
  async probar() {
    await (await this.conectar()).request().query('SELECT 1 AS ok');
  }
  async cerrar() {
    await this.pool?.close();
    this.pool = undefined;
  }
}

// ----------------------------------------------------------------------------- Firebird
class FuenteFirebird implements Fuente {
  readonly motor = 'firebird';
  private db: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  private fb: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  constructor(private readonly c: Config) {}
  private async conectar() {
    if (this.db) return this.db;
    this.fb = await cargarControlador('node-firebird');
    this.db = await new Promise((ok, mal) =>
      this.fb.attach(
        {
          host: this.c.A2_DB_HOST,
          port: this.c.A2_DB_PORT ?? 3050,
          database: this.c.A2_DB_NOMBRE,
          user: this.c.A2_DB_USUARIO,
          password: this.c.A2_DB_PASSWORD,
          lowercase_keys: true,
          role: null,
          pageSize: 8192,
        },
        (e: Error | null, db: unknown) => (e ? mal(e) : ok(db)),
      ),
    );
    return this.db;
  }
  async leer({ sql }: Consulta): Promise<Fila[]> {
    const db = await this.conectar();
    // Transacción de solo lectura y sin esperar bloqueos de otros usuarios.
    return new Promise<Fila[]>((ok, mal) =>
      db.transaction(this.fb.ISOLATION_READ_COMMITTED_READ_ONLY, (e: Error | null, tx: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
        if (e) return mal(e);
        tx.query(sql, [], (e2: Error | null, filas: Fila[]) => {
          tx.rollback(() => (e2 ? mal(e2) : ok(filas ?? [])));
        });
      }),
    );
  }
  async probar() {
    await this.leer({ id: 'probar', sql: 'SELECT 1 AS ok FROM RDB$DATABASE' });
  }
  async cerrar() {
    const db = this.db;
    this.db = undefined;
    if (db) await new Promise<void>((ok) => db.detach(() => ok()));
  }
}

// ----------------------------------------------------------------------------- PostgreSQL
class FuentePostgres implements Fuente {
  readonly motor = 'postgres';
  private pool: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  constructor(private readonly c: Config) {}
  private async conectar() {
    if (this.pool) return this.pool;
    const pg = await cargarControlador('pg');
    this.pool = new pg.Pool({
      host: this.c.A2_DB_HOST,
      port: this.c.A2_DB_PORT ?? 5432,
      database: this.c.A2_DB_NOMBRE,
      user: this.c.A2_DB_USUARIO,
      password: this.c.A2_DB_PASSWORD,
      max: this.c.A2_DB_POOL,
      statement_timeout: this.c.A2_DB_TIMEOUT_MS,
      ssl: this.c.A2_DB_ENCRIPTAR ? { rejectUnauthorized: !this.c.A2_DB_CONFIAR_CERTIFICADO } : undefined,
      options: '-c default_transaction_read_only=on',
    });
    return this.pool;
  }
  async leer({ sql }: Consulta): Promise<Fila[]> {
    return (await (await this.conectar()).query(sql)).rows as Fila[];
  }
  async probar() {
    await (await this.conectar()).query('SELECT 1');
  }
  async cerrar() {
    await this.pool?.end();
    this.pool = undefined;
  }
}

// ----------------------------------------------------------------------------- MySQL / MariaDB
class FuenteMysql implements Fuente {
  readonly motor = 'mysql';
  private pool: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  constructor(private readonly c: Config) {}
  private async conectar() {
    if (this.pool) return this.pool;
    const mysql = await cargarControlador('mysql2/promise');
    this.pool = mysql.createPool({
      host: this.c.A2_DB_HOST,
      port: this.c.A2_DB_PORT ?? 3306,
      database: this.c.A2_DB_NOMBRE,
      user: this.c.A2_DB_USUARIO,
      password: this.c.A2_DB_PASSWORD,
      connectionLimit: this.c.A2_DB_POOL,
      dateStrings: true, // fechas como texto: sin saltos de zona horaria
      decimalNumbers: false, // decimales como texto exacto
      ssl: this.c.A2_DB_ENCRIPTAR ? { rejectUnauthorized: !this.c.A2_DB_CONFIAR_CERTIFICADO } : undefined,
    });
    this.pool.on('connection', (con: any) => con.query('SET SESSION TRANSACTION READ ONLY')); // eslint-disable-line @typescript-eslint/no-explicit-any
    return this.pool;
  }
  async leer({ sql }: Consulta): Promise<Fila[]> {
    const [filas] = await (await this.conectar()).query({ sql, timeout: this.c.A2_DB_TIMEOUT_MS });
    return filas as Fila[];
  }
  async probar() {
    await (await this.conectar()).query('SELECT 1');
  }
  async cerrar() {
    await this.pool?.end();
    this.pool = undefined;
  }
}

// ----------------------------------------------------------------------------- ODBC (DBISAM)
/**
 * Lee por ODBC con PowerShell (scripts/odbc-leer.ps1). El driver ODBC de DBISAM es de 32 bits y no puede
 * cargarse desde Node de 64 bits; el PowerShell de 32 bits sí, sin módulos nativos que compilar.
 * Cada consulta es un proceso corto: abre la conexión, ejecuta el SELECT y devuelve JSON.
 */
class FuenteOdbc implements Fuente {
  readonly motor = 'odbc';
  constructor(private readonly c: Config) {}

  private powershell(): string {
    if (this.c.A2_ODBC_POWERSHELL) return this.c.A2_ODBC_POWERSHELL;
    const raiz = process.env.SystemRoot ?? 'C:\Windows';
    const x86 = path.join(raiz, 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    return existsSync(x86) ? x86 : path.join(raiz, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  }

  async leer({ sql }: Consulta): Promise<Fila[]> {
    const dir = await mkdtemp(path.join(tmpdir(), 'mw-a2-sql-'));
    try {
      const archivoSql = path.join(dir, 'consulta.sql');
      await writeFile(archivoSql, sql, 'utf8');
      const script = path.resolve(import.meta.dirname, '..', '..', 'scripts', 'odbc-leer.ps1');
      const salida = await new Promise<string>((ok, mal) => {
        execFile(
          this.powershell(),
          ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script, '-ArchivoSql', archivoSql, '-TimeoutSeg', String(Math.ceil(this.c.A2_DB_TIMEOUT_MS / 1000))],
          { env: { ...process.env, A2_ODBC_CONEXION: this.c.A2_ODBC_CONEXION ?? '' }, maxBuffer: 1024 * 1024 * 1024, timeout: this.c.A2_DB_TIMEOUT_MS + 30_000, windowsHide: true, encoding: 'utf8' },
          (e, stdout, stderr) => (e ? mal(new Error(`Lectura ODBC fallida: ${String(stderr).trim() || e.message}`)) : ok(stdout)),
        );
      });
      const filas: unknown = JSON.parse(salida);
      return Array.isArray(filas) ? (filas as Fila[]) : [];
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }

  async probar() {
    // Una consulta que cualquier tabla responde; si el origen está mal configurado falla aquí.
    await this.leer({ id: 'probar', sql: this.c.A2_ODBC_SQL_PRUEBA });
  }
  async cerrar() {}
}

// ----------------------------------------------------------------------------- Archivos JSON
/** Lee <A2_JSON_DIR>/<consulta>.json (arreglo de filas). Para pruebas y cargas desde exportaciones. */
class FuenteJson implements Fuente {
  readonly motor = 'json';
  constructor(private readonly c: Config) {}
  async leer({ id }: Consulta): Promise<Fila[]> {
    try {
      const datos: unknown = JSON.parse(await readFile(path.join(this.c.A2_JSON_DIR, `${id}.json`), 'utf8'));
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
  switch (c.A2_DB_MOTOR) {
    case 'odbc': return new FuenteOdbc(c);
    case 'mssql': return new FuenteMssql(c);
    case 'firebird': return new FuenteFirebird(c);
    case 'postgres': return new FuentePostgres(c);
    case 'mysql': return new FuenteMysql(c);
    case 'json': return new FuenteJson(c);
  }
}
