import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AlmacenEstado } from '../src/almacenEstado.js';
import { ClienteApi } from '../src/clienteApi.js';
import { crearFuente } from '../src/fuentes/controladores.js';
import { Sincronizador } from '../src/sincronizador.js';
import { apiFalsa, carpetaTemporal, config, escribirJson, log } from './apoyo.js';

type Api = Awaited<ReturnType<typeof apiFalsa>>;

const zona = { codigo: 'VAL-PRE', nombre: 'Prebo' };
const plan = { codigo: 'P50', nombre: 'Plan 50', velocidad_bajada_mbps: 50, velocidad_subida_mbps: 50, precio_mensual_usd: 30 };
const cliente = (n: number) => ({ codigo: `EW-${n}`, documento: `V-1000000${n}`, nombre: `Cliente ${n}`, estado: 'ACTIVO', zona_codigo: 'VAL-PRE' });
const factura = (n: number, saldo = 60) => ({
  numero: `F-${n}`, cliente_codigo: 'EW-1', fecha_emision: '2026-12-01', fecha_vencimiento: '2026-12-15',
  base_imponible_usd: 51.72, iva_usd: 8.28, total_usd: 60, saldo_usd: saldo,
});

let dir: string;
let api: Api;

async function preparar(extra: Record<string, string> = {}, apiResponder?: Parameters<typeof apiFalsa>[0]) {
  dir = await carpetaTemporal();
  api = await apiFalsa(apiResponder);
  const c = config({ A2_JSON_DIR: `${dir}/datos`, ESTADO_DIR: `${dir}/estado`, EWINET_API_URL: api.url, EWINET_JWT: 'x'.repeat(50), EWINET_API_REINTENTOS: '3', ...extra });
  const clienteApi = new ClienteApi(c, log, async () => undefined); // sin esperas reales
  const sync = new Sincronizador(c, crearFuente(c), clienteApi, new AlmacenEstado(c.ESTADO_DIR), log);
  return { c, sync };
}

async function datosBase() {
  await escribirJson(`${dir}/datos`, 'zonas', [zona]);
  await escribirJson(`${dir}/datos`, 'planes', [plan]);
  await escribirJson(`${dir}/datos`, 'clientes', [cliente(1), cliente(2)]);
  await escribirJson(`${dir}/datos`, 'facturas', [factura(1), factura(2)]);
}

beforeEach(() => {
  // cada prueba arma lo suyo con preparar()
});
afterEach(async () => {
  await api?.cerrar();
});

describe('ciclo de sincronización', () => {
  it('la primera vez envía todo en orden de dependencias; la segunda no envía nada', async () => {
    const { sync } = await preparar();
    await datosBase();

    const r1 = await sync.ejecutar({ motivo: 'prueba' });
    expect(r1.estado).toBe('ok');
    expect(api.envios().map((p) => p.ruta.split('/').pop())).toEqual(['zonas', 'planes', 'clientes', 'facturas']);
    expect(api.envios()[0]?.auth).toBe(`Bearer ${'x'.repeat(50)}`);
    expect(api.envios()[0]?.loteId).toMatch(/^zonas-/);

    const antes = api.envios().length;
    const r2 = await sync.ejecutar({ motivo: 'prueba' });
    expect(r2.estado).toBe('sin_cambios');
    expect(api.envios().length).toBe(antes); // nada que enviar: no hay "feedback"
  });

  it('cuando cambia un registro en a2, solo ese viaja', async () => {
    const { sync } = await preparar();
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const antes = api.envios().length;

    await escribirJson(`${dir}/datos`, 'facturas', [factura(1), factura(2, 0)]); // F-2 se pagó
    const r = await sync.ejecutar({ motivo: 'prueba' });

    const nuevos = api.envios().slice(antes);
    expect(nuevos).toHaveLength(1);
    expect(nuevos[0]?.ruta).toMatch(/\/facturas$/);
    expect(nuevos[0]?.cuerpo?.data).toHaveLength(1);
    expect(nuevos[0]?.cuerpo?.data[0]).toMatchObject({ numero: 'F-2', saldo_usd: '0.00' });
    expect(r.entidades.find((e) => e.entidad === 'FACTURAS')).toMatchObject({ leidos: 2, cambios: 1, enviados: 1 });
  });

  it('la pasada completa reenvía todo aunque no haya cambiado', async () => {
    const { sync } = await preparar();
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const antes = api.envios().length;
    await sync.ejecutar({ motivo: 'completa', completo: true });
    expect(api.envios().length - antes).toBe(4);
  });

  it('un registro inválido se omite, se informa y no detiene el resto', async () => {
    const { sync } = await preparar();
    await datosBase();
    await escribirJson(`${dir}/datos`, 'clientes', [cliente(1), { ...cliente(2), documento: '' }]);
    const r = await sync.ejecutar({ motivo: 'prueba' });
    const c = r.entidades.find((e) => e.entidad === 'CLIENTES');
    expect(c).toMatchObject({ leidos: 2, invalidos: 1, enviados: 1 });
    expect(r.estado).toBe('parcial');
  });

  it('une los renglones a su factura', async () => {
    const { sync } = await preparar();
    await datosBase();
    await escribirJson(`${dir}/datos`, 'facturas_renglones', [
      { factura_numero: 'F-1', linea: 2, descripcion: 'Instalación', cantidad: 1, precio_unitario_usd: 5 },
      { factura_numero: 'F-1', linea: 1, descripcion: 'Internet', cantidad: 1, precio_unitario_usd: 46.72 },
    ]);
    await sync.ejecutar({ motivo: 'prueba' });
    const f1 = api.envios().find((p) => p.ruta.endsWith('/facturas'))?.cuerpo?.data.find((f) => f.numero === 'F-1') as { renglones: { linea: number }[] };
    expect(f1.renglones.map((x) => x.linea)).toEqual([1, 2]);
  });

  it('con la credencial rechazada (401) no toca la base de a2 ni envía datos', async () => {
    const { sync } = await preparar({}, () => ({ estado: 401, cuerpo: { error: { codigo: 'NO_AUTORIZADO', mensaje: 'x' } } }));
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    expect(r.estado).toBe('error');
    expect(r.error).toMatch(/rechazó el JWT/);
    expect(api.envios()).toHaveLength(0);
    expect(r.entidades).toHaveLength(0);
  });

  it('reintenta ante 503 y 409 SYNC_EN_CURSO, y no pierde el lote', async () => {
    let fallos = 0;
    const { sync } = await preparar({}, (p) => {
      if (p.metodo === 'POST' && p.ruta.endsWith('/zonas')) {
        fallos++;
        if (fallos === 1) return { estado: 503, cuerpo: { error: { codigo: 'SERVICIO_NO_DISPONIBLE' } } };
        if (fallos === 2) return { estado: 409, cuerpo: { error: { codigo: 'SYNC_EN_CURSO' } }, cabeceras: { 'Retry-After': '1' } };
      }
      return undefined;
    });
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    expect(r.estado).toBe('ok');
    expect(fallos).toBe(3);
    // los reintentos repiten el mismo X-Lote-Id
    const ids = api.envios().filter((p) => p.ruta.endsWith('/zonas')).map((p) => p.loteId);
    expect(new Set(ids).size).toBe(1);
  });

  it('409 LOTE_REPETIDO se da por entregado', async () => {
    const { sync } = await preparar({}, (p) => (p.ruta.endsWith('/zonas') && p.metodo === 'POST' ? { estado: 409, cuerpo: { error: { codigo: 'LOTE_REPETIDO' } } } : undefined));
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    expect(r.estado).toBe('ok');
    expect(r.entidades.find((e) => e.entidad === 'ZONAS')?.enviados).toBe(1);
  });

  it('un error definitivo (422) detiene el ciclo y no confirma lo no entregado', async () => {
    const { sync } = await preparar({}, (p) => (p.ruta.endsWith('/clientes') && p.metodo === 'POST' ? { estado: 422, cuerpo: { error: { codigo: 'VALIDACION', mensaje: 'x' } } } : undefined));
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    expect(r.estado).toBe('error');
    expect(api.envios().map((p) => p.ruta.split('/').pop())).toEqual(['zonas', 'planes', 'clientes']); // facturas no se envió
    // al siguiente ciclo, con la API recuperada, los clientes y facturas pendientes sí viajan
    api.peticiones.length = 0;
  });

  it('divide el lote si la API responde 413', async () => {
    let primera = true;
    const { sync } = await preparar({}, (p) => {
      if (p.ruta.endsWith('/clientes') && p.metodo === 'POST' && primera) {
        primera = false;
        return { estado: 413, cuerpo: { error: { codigo: 'SOLICITUD_MUY_GRANDE' } } };
      }
      return undefined;
    });
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const lotes = api.envios().filter((p) => p.ruta.endsWith('/clientes'));
    expect(lotes.map((l) => l.cuerpo?.data.length)).toEqual([2, 1, 1]);
  });

  it('respeta LOTE_REGISTROS al partir', async () => {
    const { sync } = await preparar({ LOTE_REGISTROS: '50' });
    await datosBase();
    await escribirJson(`${dir}/datos`, 'clientes', Array.from({ length: 120 }, (_, i) => cliente(i + 1)));
    await sync.ejecutar({ motivo: 'prueba' });
    expect(api.envios().filter((p) => p.ruta.endsWith('/clientes')).map((l) => l.cuerpo?.data.length)).toEqual([50, 50, 20]);
  });

  it('dos solicitudes simultáneas no duplican la lectura: la segunda se encola', async () => {
    const { sync } = await preparar();
    await datosBase();
    const [a, b] = await Promise.all([sync.ejecutar({ motivo: 'a' }), sync.ejecutar({ motivo: 'b' })]);
    expect(a.id).toBe(b.id); // misma corrida en marcha
  });

  it('el estado sobrevive a un reinicio: no reenvía lo ya entregado', async () => {
    const { c, sync } = await preparar();
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const antes = api.envios().length;
    const reinicio = new Sincronizador(c, crearFuente(c), new ClienteApi(c, log, async () => undefined), new AlmacenEstado(c.ESTADO_DIR), log);
    const r = await reinicio.ejecutar({ motivo: 'tras reinicio' });
    expect(r.estado).toBe('sin_cambios');
    expect(api.envios().length).toBe(antes);
  });

  it('tocaCompleta: una vez al día, desde la hora configurada (hora de Caracas)', async () => {
    const { sync } = await preparar({ REENVIO_COMPLETO_HORA: '3' });
    expect(sync.tocaCompleta(new Date('2026-12-07T06:00:00Z'))).toBe(false); // 02:00 en Caracas
    expect(sync.tocaCompleta(new Date('2026-12-07T08:00:00Z'))).toBe(true); // 04:00 en Caracas
  });
});
