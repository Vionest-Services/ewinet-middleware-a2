import { createHash } from 'crypto';
import type { Config } from './config';
import { rutaApi, type Entidad, type Registro } from './contrato';
import { ErrorTiempoAgotado, solicitar, type Respuesta } from './http';
import type { Logger } from './logger';
import { base64Url, desdeBase64Url, dormir } from './util';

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
    this.name = 'ErrorApi';
  }
}

const json = <T>(r: Respuesta): T | null => {
  try {
    return JSON.parse(r.texto) as T;
  } catch {
    return null;
  }
};

/** Vencimiento de un JWT leyendo su contenido (sin verificar la firma: solo para avisar a tiempo). */
export function vencimientoDeJwt(jwt: string | undefined): Date | null {
  try {
    const parte = jwt?.split('.')[1];
    if (!parte) return null;
    const exp = (JSON.parse(desdeBase64Url(parte)) as { exp?: unknown }).exp;
    return typeof exp === 'number' ? new Date(exp * 1000) : null;
  } catch {
    return null;
  }
}

export class ClienteApi {
  constructor(
    private readonly c: Config,
    private readonly log: Logger,
    private readonly esperar: (ms: number) => Promise<unknown> = dormir,
  ) {}

  private get base() {
    return `${this.c.EWINET_API_URL.replace(/\/+$/, '')}/api/v1/middleware/a2`;
  }

  vencimientoJwt(): Date | null {
    return vencimientoDeJwt(this.c.EWINET_JWT);
  }

  private llamar(metodo: 'GET' | 'POST', ruta: string, cuerpo?: string, loteId?: string): Promise<Respuesta> {
    const cabeceras: Record<string, string> = { Authorization: `Bearer ${this.c.EWINET_JWT ?? ''}`, Accept: 'application/json' };
    if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
    if (loteId) cabeceras['X-Lote-Id'] = loteId;
    return solicitar(`${this.base}${ruta}`, { metodo, cabeceras, cuerpo, timeoutMs: this.c.EWINET_API_TIMEOUT_MS });
  }

  /** Prueba de conexión: valida el JWT y devuelve lo que acepta la API. */
  async estado(): Promise<{ loteMaximo?: { registros: number; megabytes: number } }> {
    const r = await this.llamar('GET', '/estado');
    if (r.estado === 401 || r.estado === 403) throw new ErrorApi(r.estado, 'NO_AUTORIZADO', 'La API rechazó el JWT (vencido, revocado o de otra clave). Pida uno nuevo.', true);
    if (r.estado < 200 || r.estado >= 300) throw new ErrorApi(r.estado, 'ESTADO', `GET /estado respondió ${r.estado}`, false);
    return json<{ datos: { loteMaximo?: { registros: number; megabytes: number } } }>(r)?.datos ?? {};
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
        if (r.estado >= 200 && r.estado < 300) {
          const d = json<{ datos: ConteoLote }>(r)?.datos;
          if (!d) throw new ErrorApi(r.estado, 'RESPUESTA_INVALIDA', 'La API respondió sin el resumen del lote', false);
          return { recibidos: d.recibidos, creados: d.creados, actualizados: d.actualizados, sinCambios: d.sinCambios, rechazados: d.rechazados };
        }
        const e = json<{ error?: { codigo?: string; mensaje?: string } }>(r)?.error ?? {};
        const codigo = e.codigo ?? `HTTP_${r.estado}`;
        if (r.estado === 409 && codigo === 'LOTE_REPETIDO') return 'repetido';
        const reintentable = r.estado === 429 || r.estado >= 500 || (r.estado === 409 && (codigo === 'LOTE_EN_PROCESO' || codigo === 'SYNC_EN_CURSO'));
        if (!reintentable) throw new ErrorApi(r.estado, codigo, e.mensaje ?? `La API respondió ${r.estado}`, r.estado !== 413);
        const ra = Number(r.cabeceras['retry-after']);
        if (Number.isFinite(ra) && ra > 0) espera = Math.max(espera, ra * 1000);
        motivo = `${r.estado} ${codigo}`;
      } catch (e) {
        if (e instanceof ErrorApi && e.codigo !== 'RESPUESTA_INVALIDA') throw e;
        motivo = e instanceof ErrorTiempoAgotado ? 'tiempo de espera agotado' : e instanceof Error ? e.message : String(e);
      }
      if (intento >= max) throw new ErrorApi(0, 'SIN_RESPUESTA', `No se pudo entregar el lote de ${entidad} tras ${max + 1} intentos (${motivo})`, false);
      this.log.warn({ entidad, loteId, intento: intento + 1, esperaMs: espera, motivo }, 'Reintentando el envío del lote');
      await this.esperar(espera);
    }
  }
}

/** Identificador estable por ciclo, entidad y número de lote: un reintento del mismo lote repite el id. */
export const idLote = (ciclo: string, entidad: Entidad, n: number, registros: Registro[]) =>
  `${entidad.toLowerCase()}-${ciclo}-${n}-${base64Url(createHash('sha256').update(JSON.stringify(registros)).digest()).slice(0, 8)}`;
