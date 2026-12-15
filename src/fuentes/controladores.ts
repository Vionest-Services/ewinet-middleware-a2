import * as fs from 'fs';
import * as path from 'path';
import type { Config } from '../config';
import { CONSULTAS, TABLAS, esConsulta } from './consultasA2';
import { estructura, leerTabla } from './dbisam';
import type { Consulta, Fila, Fuente, TablaRevisada } from './tipos';

const fsp = fs.promises;

// ----------------------------------------------------------------------------- DBISAM (los archivos de a2)
/** Lee las tablas de a2 directamente de su carpeta de datos (A2_DATOS_DIR), sin driver ni candados. */
class FuenteDbisam implements Fuente {
  readonly motor = 'dbisam';
  constructor(private readonly c: Config) {}

  async leer({ id, desde }: Consulta): Promise<Fila[]> {
    if (!esConsulta(id)) throw new Error(`Consulta desconocida: ${id}`);
    const carpeta = this.c.A2_DATOS_DIR!;
    return CONSULTAS[id]((tabla, columnas, filtro) => leerTabla(carpeta, tabla, columnas, { filtro }), desde);
  }

  async probar(ids: readonly string[]): Promise<TablaRevisada[]> {
    const tablas = [...new Set(ids.filter(esConsulta).flatMap((id) => TABLAS[id]))];
    const r: TablaRevisada[] = [];
    for (const t of tablas) {
      const e = await estructura(this.c.A2_DATOS_DIR!, t);
      r.push({ tabla: t, registros: e.registros, megabytes: Math.round((e.tamano / 1048576) * 10) / 10 });
    }
    return r;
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
  async probar(): Promise<TablaRevisada[]> {
    return [];
  }
  async cerrar() {}
}

export function crearFuente(c: Config): Fuente {
  return c.A2_DB_MOTOR === 'dbisam' ? new FuenteDbisam(c) : new FuenteJson(c);
}
