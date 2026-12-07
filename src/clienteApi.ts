import { createHash } from 'node:crypto';
import { decodeJwt } from 'jose';
import type { Config } from './config.js';
import { rutaApi, type Entidad, type Registro } from './contrato.js';
import type { Logger } from './logger.js';

// Cliente de la API de E-Winet (POST /api/v1/middleware/a2/{entidad}).
// Autentica con el JWT que emitió la API (Authorization: Bearer). Reintenta con
// espera exponencial solo lo que vale la pena (red, 429, 5xx, 409 en proceso /
// sincronización en curso) y respeta Retry-After. 409 LOTE_REPETIDO se da por entregado.

export interface ConteoLote {
  recibidos: number;
  creados: number;
  actualizados: number;
  sinCambios: number;
  rechazados: number;
}

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    readonly codigo: string,
    mensaje: string,
    /** Reintentarlo más tarde no ayuda: hay que corregir algo (clave, formato…). */
    readonly definitivo: boolean,
  ) {
    super(mensaje);
  }
}

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class ClienteApi {
  constructor(
    private readonly c: Config,
    private readonly log: Logger,
    private readonly esperar: (ms: number) => Promise<unknown> = dormir,
  ) {}

  private get base() {
    return `${this.c.EWINET_API_URL.replace(/\/+$/, '')}/api/v1/middleware/a2`;
  }

  /** Vencimiento del JWT propio (sin verificar la firma: solo para avisar a tiempo). */
  vencimientoJwt(): Date | null {
    try {
      const exp = this.c.EWINET_JWT ? decodeJwt(this.c.EWINET_JWT).exp : undefined;
      return exp ? new Date(exp * 1000) : null;
    } catch {
      return null;
    }
  }

  private async llamar(metodo: 'GET' | 'POST', ruta: string, cuerpo?: string, loteId?: string): Promise<Response> {
    const ctl = new AbortController();
    const temporizador = setTimeout(() => ctl.abort(), this.c.EWINET_API_TIMEOUT_MS);
    try {
      return await fetch(`${this.base}${ruta}`, {
        method: metodo,
        headers: {
          Authorization: `Bearer ${this.c.EWINET_JWT ?? ''}`,
          Accept: 'application/json',
          ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(loteId ? { 'X-Lote-Id': loteId } : {}),
        },
        body: cuerpo,
        signal: ctl.signal,
      });
    } finally {
      clearTimeout(temporizador);
    }
  }

  /** Prueba de conexión: valida el JWT y devuelve lo que acepta la API. */
  async estado(): Promise<{ loteMaximo?: { registros: number; megabytes: number } }> {
    const r = await this.llamar('GET', '/estado');
    if (r.status === 401 || r.status === 403) throw new ErrorApi(r.status, 'NO_AUTORIZADO', 'La API rechazó el JWT (vencido, revocado o de otra clave). Pida uno nuevo.', true);
    if (!r.ok) throw new ErrorApi(r.status, 'ESTADO', `GET /estado respondió ${r.status}`, false);
    return ((await r.json()) as { datos: { loteMaximo?: { registros: number; megabytes: number } } }).datos;
  }

  /** Envía un lote. Devuelve los conteos de la API, o 'repetido' si ya lo tenía. */
  async enviarLote(entidad: Entidad, registros: Registro[], loteId: string): Promise<ConteoLote | 'repetido'> {
    const cuerpo = JSON.stringify({ data: registros });
    const max = this.c.EWINET_API_REINTENTOS;
    for (let intento = 0; ; intento++) {
      let espera = Math.min(2_000 * 2 ** intento, 300_000);
      let motivo = '';
      try {
        const r = await this.llamar('POST', `/${rutaApi(entidad)}`, cuerpo, loteId);
        if (r.ok) {
          const d = ((await r.json()) as { datos: ConteoLote }).datos;
          return { recibidos: d.recibidos, creados: d.creados, actualizados: d.actualizados, sinCambios: d.sinCambios, rechazados: d.rechazados };
        }
        const e = ((await r.json().catch(() => ({}))) as { error?: { codigo?: string; mensaje?: string } }).error ?? {};
        const codigo = e.codigo ?? `HTTP_${r.status}`;
        if (r.status === 409 && codigo === 'LOTE_REPETIDO') return 'repetido';
        const reintentable = r.status === 429 || r.status >= 500 || (r.status === 409 && (codigo === 'LOTE_EN_PROCESO' || codigo === 'SYNC_EN_CURSO'));
        if (!reintentable) {
          throw new ErrorApi(r.status, codigo, e.mensaje ?? `La API respondió ${r.status}`, r.status !== 413);
        }
        const ra = Number(r.headers.get('retry-after'));
        if (Number.isFinite(ra) && ra > 0) espera = Math.max(espera, ra * 1000);
        motivo = `${r.status} ${codigo}`;
      } catch (e) {
        if (e instanceof ErrorApi) throw e;
        motivo = e instanceof Error ? (e.name === 'AbortError' ? 'tiempo de espera agotado' : e.message) : String(e);
      }
      if (intento >= max) throw new ErrorApi(0, 'SIN_RESPUESTA', `No se pudo entregar el lote de ${entidad} tras ${max + 1} intentos (${motivo})`, false);
      this.log.warn({ entidad, loteId, intento: intento + 1, esperaMs: espera, motivo }, 'Reintentando el envío del lote');
      await this.esperar(espera);
    }
  }
}

/** Identificador estable por ciclo, entidad y número de lote: un reintento del mismo lote repite el id. */
export const idLote = (ciclo: string, entidad: Entidad, n: number, registros: Registro[]) =>
  `${entidad.toLowerCase()}-${ciclo}-${n}-${createHash('sha256').update(JSON.stringify(registros)).digest('base64url').slice(0, 8)}`;
