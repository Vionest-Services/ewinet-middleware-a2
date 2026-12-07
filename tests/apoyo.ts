import { createServer, type IncomingMessage, type Server } from 'node:http';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { leerConfig, type Config } from '../src/config.js';
import { crearLogger } from '../src/logger.js';

export const log = crearLogger('silent');

export async function carpetaTemporal(prefijo = 'mw-a2-') {
  return mkdtemp(path.join(tmpdir(), prefijo));
}

export async function escribirJson(dir: string, id: string, filas: unknown[]) {
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${id}.json`), JSON.stringify(filas), 'utf8');
}

export function config(extra: Record<string, string> = {}): Config {
  return leerConfig({ NODE_ENV: 'test', A2_DB_MOTOR: 'json', ...extra } as NodeJS.ProcessEnv);
}

export interface PeticionApi {
  metodo: string;
  ruta: string;
  auth: string | undefined;
  loteId: string | undefined;
  cuerpo: { data: Record<string, unknown>[] } | null;
}
type Respuesta = { estado: number; cuerpo: unknown; cabeceras?: Record<string, string> } | undefined;

/** API de E-Winet simulada: guarda lo que recibe y responde según `responder` (por defecto, todo bien). */
export async function apiFalsa(responder: (p: PeticionApi, n: number) => Respuesta = () => undefined) {
  const peticiones: PeticionApi[] = [];
  const servidor: Server = createServer((req: IncomingMessage, res) => {
    const trozos: Buffer[] = [];
    req.on('data', (t: Buffer) => trozos.push(t));
    req.on('end', () => {
      const txt = Buffer.concat(trozos).toString('utf8');
      const p: PeticionApi = {
        metodo: req.method ?? '',
        ruta: req.url ?? '',
        auth: req.headers.authorization,
        loteId: req.headers['x-lote-id'] as string | undefined,
        cuerpo: txt ? (JSON.parse(txt) as PeticionApi['cuerpo']) : null,
      };
      peticiones.push(p);
      const r = responder(p, peticiones.length);
      let estado = 200;
      let cuerpo: unknown;
      let cab: Record<string, string> = {};
      if (r) {
        estado = r.estado;
        cuerpo = r.cuerpo;
        cab = r.cabeceras ?? {};
      } else if (p.ruta.endsWith('/estado')) cuerpo = { datos: { loteMaximo: { registros: 5000, megabytes: 5 } } };
      else {
        const n = p.cuerpo?.data.length ?? 0;
        cuerpo = { datos: { recibidos: n, creados: n, actualizados: 0, sinCambios: 0, rechazados: 0 } };
      }
      res.writeHead(estado, { 'Content-Type': 'application/json', ...cab });
      res.end(JSON.stringify(cuerpo));
    });
  });
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
  const puerto = (servidor.address() as { port: number }).port;
  return {
    url: `http://127.0.0.1:${puerto}`,
    peticiones,
    envios: () => peticiones.filter((p) => p.metodo === 'POST'),
    cerrar: () => new Promise<void>((ok) => servidor.close(() => ok())),
  };
}
