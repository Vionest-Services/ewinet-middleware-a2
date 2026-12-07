import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { AlmacenEstado } from './almacenEstado.js';
import { ErrorApi, idLote, type ClienteApi } from './clienteApi.js';
import type { Config } from './config.js';
import { ESPEC, ORDEN_ENTIDADES, type Entidad, type Registro } from './contrato.js';
import type { Fuente } from './fuentes/tipos.js';
import type { Logger } from './logger.js';
import { huella, normalizarRegistro, normalizarRenglon } from './normalizar.js';
import { aplicarParametros, exigirSoloLectura } from './sqlSoloLectura.js';

// Ciclo de sincronización (cada INTERVALO_MIN minutos y bajo demanda):
//   1. Prueba la conexión con la API (si no hay API, ni siquiera se toca la base de a2).
//   2. Por entidad, en orden de dependencias: lee a2 → normaliza → calcula la huella de
//      cada registro → compara con lo último entregado → envía SOLO lo que cambió.
//   3. Confirma en el estado local únicamente lo que la API aceptó.
// A2 nunca se escribe: solo SELECT (ver sqlSoloLectura.ts).

/** Entidades que crecen sin parar: en los ciclos normales se releen solo desde hoy − VENTANA_DIAS. */
const CON_VENTANA = new Set<Entidad>(['FACTURAS', 'COBROS']);

export interface ResumenEntidad {
  entidad: Entidad;
  modo: 'incremental' | 'completo';
  leidos: number;
  invalidos: number;
  cambios: number;
  enviados: number;
  creados: number;
  actualizados: number;
  sinCambios: number;
  rechazados: number;
  ausentesEnA2: number;
  ms: number;
}

export interface ResumenCiclo {
  id: string;
  motivo: string;
  completo: boolean;
  inicio: string;
  fin: string | null;
  estado: 'en_curso' | 'ok' | 'sin_cambios' | 'parcial' | 'error';
  error: string | null;
  entidades: ResumenEntidad[];
}

export interface OpcionesCiclo {
  motivo: string;
  /** Reenvía todo aunque no haya cambiado (pasada completa). */
  completo?: boolean;
  entidades?: readonly Entidad[];
}

const ahoraIso = () => new Date().toISOString();

/** Fecha y hora de calendario de Caracas (UTC−4, sin cambio de horario). */
export function ahoraCaracas(base = new Date()) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(base);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return { fecha: `${g('year')}-${g('month')}-${g('day')}`, hora: Number(g('hour')) };
}

export const restarDias = (fecha: string, dias: number) => new Date(Date.parse(`${fecha}T00:00:00Z`) - dias * 86_400_000).toISOString().slice(0, 10);

export class Sincronizador {
  private enCurso: Promise<ResumenCiclo> | null = null;
  private repetir: OpcionesCiclo | null = null;
  private temporizador: NodeJS.Timeout | null = null;
  private detenido = false;
  private ultimo: ResumenCiclo | null = null;
  private proximo: Date | null = null;
  private ultimaCompleta: string | null = null;
  private readonly sql = new Map<string, string>();

  constructor(
    private readonly c: Config,
    private readonly fuente: Fuente,
    private readonly api: ClienteApi,
    private readonly estado: AlmacenEstado,
    private readonly log: Logger,
  ) {}

  // ---------------------------------------------------------------- consultas SQL
  /** Lee y valida consultas/<id>.sql. Una consulta ausente omite esa entidad (se avisa); una insegura detiene el arranque. */
  private async consulta(id: string): Promise<string | null> {
    const guardada = this.sql.get(id);
    if (guardada !== undefined) return guardada;
    if (this.c.A2_DB_MOTOR === 'json') {
      this.sql.set(id, '');
      return '';
    }
    const archivo = path.resolve(this.c.CONSULTAS_DIR, `${id}.sql`);
    if (!existsSync(archivo)) return null;
    const texto = await readFile(archivo, 'utf8');
    exigirSoloLectura(texto, archivo);
    this.sql.set(id, texto);
    return texto;
  }

  /** Valida todas las consultas al arrancar: un SQL que escriba impide iniciar el servicio. */
  async validarConsultas(): Promise<{ entidad: string; presente: boolean }[]> {
    const ids = [...ORDEN_ENTIDADES.map((e) => e.toLowerCase()), 'facturas_renglones'];
    const r: { entidad: string; presente: boolean }[] = [];
    for (const id of ids) r.push({ entidad: id, presente: (await this.consulta(id)) !== null });
    return r;
  }

  // ---------------------------------------------------------------- ejecución
  /** Ejecuta un ciclo. Si ya hay uno en marcha, pide otro al terminar y devuelve el actual (sin duplicar lecturas). */
  ejecutar(op: OpcionesCiclo): Promise<ResumenCiclo> {
    if (this.enCurso) {
      this.repetir = { ...(this.repetir ?? op), completo: !!(this.repetir?.completo || op.completo) };
      return this.enCurso;
    }
    const p = this.ciclo(op).finally(() => {
      this.enCurso = null;
      const siguiente = this.repetir;
      this.repetir = null;
      if (siguiente && !this.detenido) void this.ejecutar(siguiente);
    });
    this.enCurso = p;
    return p;
  }

  private async ciclo(op: OpcionesCiclo): Promise<ResumenCiclo> {
    const resumen: ResumenCiclo = {
      id: `${Date.now().toString(36)}${randomBytes(2).toString('hex')}`,
      motivo: op.motivo,
      completo: !!op.completo,
      inicio: ahoraIso(),
      fin: null,
      estado: 'en_curso',
      error: null,
      entidades: [],
    };
    this.ultimo = resumen;
    const log = this.log.child({ ciclo: resumen.id });
    log.info({ motivo: op.motivo, completo: resumen.completo }, 'Ciclo de sincronización iniciado');
    try {
      await this.api.estado(); // sin API no se lee a2
      const pedidas = new Set(op.entidades ?? ORDEN_ENTIDADES);
      for (const entidad of ORDEN_ENTIDADES) {
        if (!pedidas.has(entidad)) continue;
        const r = await this.entidad(entidad, resumen.id, !!op.completo, log);
        if (r) resumen.entidades.push(r);
      }
      const huboCambios = resumen.entidades.some((e) => e.enviados > 0);
      resumen.estado = resumen.entidades.some((e) => e.rechazados > 0 || e.invalidos > 0) ? 'parcial' : huboCambios ? 'ok' : 'sin_cambios';
      if (op.completo) await this.marcarCompleta();
    } catch (e) {
      resumen.estado = 'error';
      resumen.error = e instanceof Error ? e.message : String(e);
      log.error({ err: resumen.error }, 'El ciclo terminó con error; se reintenta en el próximo');
    }
    resumen.fin = ahoraIso();
    log.info({ estado: resumen.estado, entidades: resumen.entidades.map(({ entidad, leidos, cambios, enviados, rechazados, invalidos }) => ({ entidad, leidos, cambios, enviados, rechazados, invalidos })) }, 'Ciclo de sincronización terminado');
    return resumen;
  }

  private async entidad(entidad: Entidad, ciclo: string, forzarTodo: boolean, log: Logger): Promise<ResumenEntidad | null> {
    const inicio = Date.now();
    const id = entidad.toLowerCase();
    const sql = await this.consulta(id);
    if (sql === null) {
      log.warn({ entidad }, 'No hay consultas/<entidad>.sql: se omite esta entidad');
      return null;
    }
    const completo = forzarTodo || !this.estado.existe(entidad);
    const hoy = ahoraCaracas().fecha;
    const desde = !completo && CON_VENTANA.has(entidad) ? restarDias(hoy, this.c.VENTANA_DIAS) : this.c.DESDE_COMPLETO;
    const leerTodo = completo || !CON_VENTANA.has(entidad);

    // 1) Leer y normalizar
    const filas = await this.fuente.leer({ id, sql: aplicarParametros(sql, desde) });
    const renglones = entidad === 'FACTURAS' ? await this.renglones(desde) : null;
    const r: ResumenEntidad = { entidad, modo: completo ? 'completo' : 'incremental', leidos: filas.length, invalidos: 0, cambios: 0, enviados: 0, creados: 0, actualizados: 0, sinCambios: 0, rechazados: 0, ausentesEnA2: 0, ms: 0 };
    const vigentes = new Map<string, Registro>();
    const ejemplos: string[] = [];
    for (const fila of filas) {
      const n = normalizarRegistro(entidad, fila);
      if (!n.ok) {
        r.invalidos++;
        if (ejemplos.length < 5) ejemplos.push(`${n.clave ?? '(sin clave)'}: ${n.motivo}`);
        continue;
      }
      const clave = String(n.registro[ESPEC[entidad].clave]);
      if (renglones) {
        const rs = renglones.get(clave);
        if (rs?.error) {
          r.invalidos++;
          if (ejemplos.length < 5) ejemplos.push(`${clave}: ${rs.error}`);
          continue;
        }
        if (rs?.lista.length) n.registro.renglones = rs.lista;
      }
      vigentes.set(clave, n.registro); // si se repite la clave, gana la última
    }
    if (r.invalidos) log.warn({ entidad, invalidos: r.invalidos, ejemplos }, 'Registros de a2 que no cumplen el contrato (no se envían hasta que se corrijan en a2)');

    // 2) Comparar con lo ya entregado
    const memoria = await this.estado.cargar(entidad);
    const cambiados: { clave: string; h: string; registro: Registro }[] = [];
    for (const [clave, registro] of vigentes) {
      const h = huella(registro);
      if (forzarTodo || memoria.get(clave) !== h) cambiados.push({ clave, h, registro });
    }
    r.cambios = cambiados.length;
    if (leerTodo) {
      const ausentes = [...memoria.keys()].filter((k) => !vigentes.has(k));
      r.ausentesEnA2 = ausentes.length;
      if (ausentes.length) {
        // La API no borra nada que venga de a2 (a2 marca inactivo/anulado). Solo se avisa.
        log.info({ entidad, cantidad: ausentes.length, ejemplos: ausentes.slice(0, 5) }, 'Registros que ya no aparecen en a2: no se envía nada (la plataforma no borra)');
        for (const k of ausentes) memoria.delete(k);
      }
    }

    // 3) Enviar solo lo que cambió, en lotes, y confirmar lo aceptado
    let numero = 0;
    const cola = this.partir(cambiados);
    while (cola.length) {
      const lote = cola.shift()!;
      numero++;
      try {
        const resp = await this.api.enviarLote(entidad, lote.map((x) => x.registro), idLote(ciclo, entidad, numero, lote.map((x) => x.registro)));
        if (resp !== 'repetido') {
          r.creados += resp.creados;
          r.actualizados += resp.actualizados;
          r.sinCambios += resp.sinCambios;
          r.rechazados += resp.rechazados;
          if (resp.rechazados) log.warn({ entidad, rechazados: resp.rechazados }, 'La API rechazó registros del lote; quedaron como incidencias para revisar');
        }
        r.enviados += lote.length;
        for (const x of lote) memoria.set(x.clave, x.h);
        await this.estado.guardar(entidad); // progreso a salvo aunque el ciclo se corte después
      } catch (e) {
        if (e instanceof ErrorApi && e.estado === 413 && lote.length > 1) {
          const mitad = Math.ceil(lote.length / 2);
          cola.unshift(lote.slice(0, mitad), lote.slice(mitad));
          log.warn({ entidad, registros: lote.length }, 'Lote demasiado grande para la API: se divide');
          continue;
        }
        await this.estado.guardar(entidad);
        throw e; // detener: las entidades siguientes dependen de esta
      }
    }
    if (!cambiados.length) await this.estado.guardar(entidad);
    r.ms = Date.now() - inicio;
    return r;
  }

  /** Agrupa los renglones por factura. Una factura sin renglones sigue siendo válida. */
  private async renglones(desde: string): Promise<Map<string, { lista: Registro[]; error?: string }> | null> {
    const sql = await this.consulta('facturas_renglones');
    if (sql === null) return null;
    const filas = await this.fuente.leer({ id: 'facturas_renglones', sql: aplicarParametros(sql, desde) });
    const mapa = new Map<string, { lista: Registro[]; error?: string }>();
    for (const fila of filas) {
      const n = normalizarRenglon(fila);
      const minus = Object.fromEntries(Object.entries(fila).map(([k, v]) => [k.toLowerCase(), v]));
      const clave = String(minus.factura_numero ?? '').trim();
      if (!clave) continue;
      const g = mapa.get(clave) ?? { lista: [] };
      if (!n.ok) g.error = `renglón: ${n.motivo}`;
      else {
        const { factura_numero: _f, ...linea } = n.registro;
        g.lista.push(linea);
      }
      mapa.set(clave, g);
    }
    for (const g of mapa.values()) g.lista.sort((a, b) => Number(a.linea) - Number(b.linea));
    return mapa;
  }

  /** Corta en lotes de LOTE_REGISTROS registros y LOTE_MAX_MB megabytes. */
  private partir<T extends { registro: Registro }>(items: T[]): T[][] {
    const maxBytes = this.c.LOTE_MAX_MB * 1024 * 1024 * 0.9; // margen para la envoltura {"data":[…]}
    const lotes: T[][] = [];
    let actual: T[] = [];
    let bytes = 0;
    for (const it of items) {
      const b = Buffer.byteLength(JSON.stringify(it.registro)) + 1;
      if (actual.length && (actual.length >= this.c.LOTE_REGISTROS || bytes + b > maxBytes)) {
        lotes.push(actual);
        actual = [];
        bytes = 0;
      }
      actual.push(it);
      bytes += b;
    }
    if (actual.length) lotes.push(actual);
    return lotes;
  }

  // ---------------------------------------------------------------- planificador
  private archivoMeta() {
    return path.join(this.c.ESTADO_DIR, 'meta.json');
  }

  private async marcarCompleta() {
    this.ultimaCompleta = ahoraCaracas().fecha;
    await mkdir(this.c.ESTADO_DIR, { recursive: true });
    await writeFile(this.archivoMeta(), JSON.stringify({ ultimaCompleta: this.ultimaCompleta }), 'utf8');
  }

  /** ¿Toca la pasada completa del día? Una vez al día, a partir de la hora configurada. */
  tocaCompleta(base = new Date()): boolean {
    if (this.c.REENVIO_COMPLETO_HORA < 0) return false;
    const { fecha, hora } = ahoraCaracas(base);
    return hora >= this.c.REENVIO_COMPLETO_HORA && this.ultimaCompleta !== fecha;
  }

  async iniciar(): Promise<void> {
    try {
      this.ultimaCompleta = (JSON.parse(await readFile(this.archivoMeta(), 'utf8')) as { ultimaCompleta?: string }).ultimaCompleta ?? null;
    } catch {
      this.ultimaCompleta = null;
    }
    const tick = async () => {
      if (this.detenido) return;
      try {
        await this.ejecutar({ motivo: 'programado', completo: this.tocaCompleta() });
      } catch (e) {
        this.log.error({ err: e }, 'Fallo inesperado del planificador');
      }
      if (this.detenido) return;
      const ms = this.c.INTERVALO_MIN * 60_000;
      this.proximo = new Date(Date.now() + ms);
      this.temporizador = setTimeout(() => void tick(), ms);
    };
    if (this.c.SINCRONIZAR_AL_INICIAR) void tick();
    else {
      const ms = this.c.INTERVALO_MIN * 60_000;
      this.proximo = new Date(Date.now() + ms);
      this.temporizador = setTimeout(() => void tick(), ms);
    }
  }

  async detener(): Promise<void> {
    this.detenido = true;
    if (this.temporizador) clearTimeout(this.temporizador);
    await this.enCurso?.catch(() => undefined); // deja terminar el lote en vuelo
  }

  async instantanea() {
    const entidades: Record<string, number> = {};
    for (const e of ORDEN_ENTIDADES) entidades[e.toLowerCase()] = await this.estado.total(e);
    return {
      enCurso: this.enCurso !== null,
      enCola: this.repetir !== null,
      proximoCiclo: this.proximo?.toISOString() ?? null,
      ultimaPasadaCompleta: this.ultimaCompleta,
      ultimoCiclo: this.ultimo,
      registrosConocidos: entidades,
      jwtVenceEn: this.api.vencimientoJwt()?.toISOString() ?? null,
    };
  }
}
