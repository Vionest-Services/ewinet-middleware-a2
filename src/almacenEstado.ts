import * as fs from 'fs';
import * as path from 'path';
import type { Entidad } from './contrato';

const fsp = fs.promises;

// Memoria de lo ya enviado: clave natural → huella del último contenido ENTREGADO.
// Se guarda en un archivo por entidad (escritura atómica: temporal + renombrar) para
// que un reinicio o un corte de luz no obligue a reenviar todo ni deje un archivo a medias.
// Solo se confirma lo que la API aceptó; un lote que falló se reintenta en el siguiente ciclo.

export type Huellas = Map<string, string>;

export class AlmacenEstado {
  private readonly cache = new Map<Entidad, Huellas>();
  constructor(private readonly dir: string) {}

  private archivo(e: Entidad) {
    return path.join(this.dir, `${e.toLowerCase()}.json`);
  }

  /** ¿Ya hubo una carga inicial de esta entidad? Si no, se lee completa (sin ventana de fechas). */
  existe(e: Entidad) {
    return this.cache.has(e) || fs.existsSync(this.archivo(e));
  }

  async cargar(e: Entidad): Promise<Huellas> {
    const previo = this.cache.get(e);
    if (previo) return previo;
    let mapa: Huellas = new Map();
    try {
      mapa = new Map(Object.entries(JSON.parse(await fsp.readFile(this.archivo(e), 'utf8')) as Record<string, string>));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw new Error(`Estado de ${e} ilegible (${this.archivo(e)}): bórrelo para recargar todo. ${String(err)}`);
    }
    this.cache.set(e, mapa);
    return mapa;
  }

  async guardar(e: Entidad): Promise<void> {
    const mapa = this.cache.get(e);
    if (!mapa) return;
    await escribirAtomico(this.archivo(e), JSON.stringify(Object.fromEntries(mapa)));
  }

  async total(e: Entidad) {
    return (await this.cargar(e)).size;
  }
}

/** Escribe en un temporal y lo renombra: nunca queda un archivo a medias. */
export async function escribirAtomico(destino: string, contenido: string): Promise<void> {
  await fsp.mkdir(path.dirname(destino), { recursive: true });
  const temporal = `${destino}.${process.pid}.tmp`;
  await fsp.writeFile(temporal, contenido, 'utf8');
  await fsp.rename(temporal, destino);
}
