import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { AlmacenEstado } from '../src/almacenEstado';
import { ClienteApi } from '../src/clienteApi';
import { crearFuente } from '../src/fuentes/controladores';
import { Sincronizador } from '../src/sincronizador';
import { apiFalsa, carpetaTemporal, config, contiene, escribirJson, log } from './apoyo';

type Api = ReturnType<typeof apiFalsa> extends Promise<infer T> ? T : never;

const zona = { codigo: 'VAL-PRE', nombre: 'Prebo' };
const plan = { codigo: 'P50', nombre: 'Plan 50', velocidad_bajada_mbps: 50, velocidad_subida_mbps: 50, precio_mensual_usd: 30 };
const cliente = (n: number) => ({ codigo: `EW-${n}`, documento: `V-1000000${n}`, nombre: `Cliente ${n}`, estado: 'ACTIVO', zona_codigo: 'VAL-PRE' });
const factura = (n: number, saldo = 60) => ({
  numero: `F-${n}`, cliente_codigo: 'EW-1', fecha_emision: '2026-12-01', fecha_vencimiento: '2026-12-15',
  base_imponible_usd: 51.72, iva_usd: 8.28, total_usd: 60, saldo_usd: saldo,
});
const ultimo = (ruta: string) => ruta.split('/').pop();

let dir: string;
let api: Api | undefined;

async function preparar(extra: Record<string, string> = {}, apiResponder?: Parameters<typeof apiFalsa>[0]) {
  dir = await carpetaTemporal();
  api = await apiFalsa(apiResponder);
  const c = config({ A2_JSON_DIR: `${dir}/datos`, ESTADO_DIR: `${dir}/estado`, EWINET_API_URL: api.url, EWINET_JWT: 'x'.repeat(50), EWINET_API_REINTENTOS: '3', ...extra });
  const clienteApi = new ClienteApi(c, log, async () => undefined); // sin esperas reales
  const sync = new Sincronizador(c, crearFuente(c), clienteApi, new AlmacenEstado(c.ESTADO_DIR), log);
  return { c, sync, api };
}

async function datosBase() {
  await escribirJson(`${dir}/datos`, 'zonas', [zona]);
  await escribirJson(`${dir}/datos`, 'planes', [plan]);
  await escribirJson(`${dir}/datos`, 'clientes', [cliente(1), cliente(2)]);
  await escribirJson(`${dir}/datos`, 'facturas', [factura(1), factura(2)]);
}

afterEach(async () => {
  await api?.cerrar();
  api = undefined;
});

describe('ciclo de sincronización', () => {
  it('la primera vez envía todo en orden de dependencias; la segunda no envía nada', async () => {
    const { sync, api } = await preparar();
    await datosBase();

    const r1 = await sync.ejecutar({ motivo: 'prueba' });
    assert.strictEqual(r1.estado, 'ok');
    assert.deepStrictEqual(api.envios().map((p) => ultimo(p.ruta)), ['zonas', 'planes', 'clientes', 'facturas']);
    assert.strictEqual(api.envios()[0]?.auth, `Bearer ${'x'.repeat(50)}`);
    assert.ok(/^zonas-/.test(api.envios()[0]?.loteId ?? ''));

    const antes = api.envios().length;
    const r2 = await sync.ejecutar({ motivo: 'prueba' });
    assert.strictEqual(r2.estado, 'sin_cambios');
    assert.strictEqual(api.envios().length, antes); // nada que enviar
  });

  it('cuando cambia un registro en a2, solo ese viaja', async () => {
    const { sync, api } = await preparar();
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const antes = api.envios().length;

    await escribirJson(`${dir}/datos`, 'facturas', [factura(1), factura(2, 0)]); // F-2 se pagó
    const r = await sync.ejecutar({ motivo: 'prueba' });

    const nuevos = api.envios().slice(antes);
    assert.strictEqual(nuevos.length, 1);
    assert.strictEqual(ultimo(nuevos[0]?.ruta ?? ''), 'facturas');
    assert.strictEqual(nuevos[0]?.cuerpo?.data.length, 1);
    contiene(nuevos[0]?.cuerpo?.data[0], { numero: 'F-2', saldo_usd: '0.00' });
    contiene(r.entidades.find((e) => e.entidad === 'FACTURAS'), { leidos: 2, cambios: 1, enviados: 1 });
  });

  it('la pasada completa reenvía todo aunque no haya cambiado', async () => {
    const { sync, api } = await preparar();
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const antes = api.envios().length;
    await sync.ejecutar({ motivo: 'completa', completo: true });
    assert.strictEqual(api.envios().length - antes, 4);
  });

  it('un registro inválido se omite, se informa y no detiene el resto', async () => {
    const { sync } = await preparar();
    await datosBase();
    await escribirJson(`${dir}/datos`, 'clientes', [cliente(1), { ...cliente(2), documento: '' }]);
    const r = await sync.ejecutar({ motivo: 'prueba' });
    contiene(r.entidades.find((e) => e.entidad === 'CLIENTES'), { leidos: 2, invalidos: 1, enviados: 1 });
    assert.strictEqual(r.estado, 'parcial');
  });

  it('une los renglones a su factura, ordenados por línea', async () => {
    const { sync, api } = await preparar();
    await datosBase();
    await escribirJson(`${dir}/datos`, 'facturas_renglones', [
      { factura_numero: 'F-1', linea: 2, descripcion: 'Instalación', cantidad: 1, precio_unitario_usd: 5 },
      { factura_numero: 'F-1', linea: 1, descripcion: 'Internet', cantidad: 1, precio_unitario_usd: 46.72 },
    ]);
    await sync.ejecutar({ motivo: 'prueba' });
    const f1 = api.envios().find((p) => p.ruta.endsWith('/facturas'))?.cuerpo?.data.find((f) => f.numero === 'F-1') as { renglones: { linea: number }[] };
    assert.deepStrictEqual(f1.renglones.map((x) => x.linea), [1, 2]);
  });

  it('con el JWT rechazado (401) no toca la base de a2 ni envía datos', async () => {
    const { sync, api } = await preparar({}, () => ({ estado: 401, cuerpo: { error: { codigo: 'NO_AUTORIZADO', mensaje: 'x' } } }));
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    assert.strictEqual(r.estado, 'error');
    assert.ok(/rechazó el JWT/.test(r.error ?? ''), r.error ?? '');
    assert.strictEqual(api.envios().length, 0);
    assert.strictEqual(r.entidades.length, 0);
  });

  it('reintenta ante 503 y 409 SYNC_EN_CURSO, y no pierde el lote', async () => {
    let fallos = 0;
    const { sync, api } = await preparar({}, (p) => {
      if (p.metodo === 'POST' && p.ruta.endsWith('/zonas')) {
        fallos++;
        if (fallos === 1) return { estado: 503, cuerpo: { error: { codigo: 'SERVICIO_NO_DISPONIBLE' } } };
        if (fallos === 2) return { estado: 409, cuerpo: { error: { codigo: 'SYNC_EN_CURSO' } }, cabeceras: { 'Retry-After': '1' } };
      }
      return undefined;
    });
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    assert.strictEqual(r.estado, 'ok');
    assert.strictEqual(fallos, 3);
    // los reintentos repiten el mismo X-Lote-Id
    const ids = api.envios().filter((p) => p.ruta.endsWith('/zonas')).map((p) => p.loteId);
    assert.strictEqual(new Set(ids).size, 1);
  });

  it('409 LOTE_REPETIDO se da por entregado', async () => {
    const { sync } = await preparar({}, (p) => (p.ruta.endsWith('/zonas') && p.metodo === 'POST' ? { estado: 409, cuerpo: { error: { codigo: 'LOTE_REPETIDO' } } } : undefined));
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    assert.strictEqual(r.estado, 'ok');
    assert.strictEqual(r.entidades.find((e) => e.entidad === 'ZONAS')?.enviados, 1);
  });

  it('un error definitivo (422) detiene el ciclo y no confirma lo no entregado', async () => {
    let rechazar = true;
    const { sync, api } = await preparar({}, (p) => (rechazar && p.ruta.endsWith('/clientes') && p.metodo === 'POST' ? { estado: 422, cuerpo: { error: { codigo: 'VALIDACION', mensaje: 'x' } } } : undefined));
    await datosBase();
    const r = await sync.ejecutar({ motivo: 'prueba' });
    assert.strictEqual(r.estado, 'error');
    assert.deepStrictEqual(api.envios().map((p) => ultimo(p.ruta)), ['zonas', 'planes', 'clientes']); // facturas no se envió
    // al siguiente ciclo, con la API recuperada, viajan los clientes y las facturas pendientes (no lo ya entregado)
    rechazar = false;
    api.peticiones.length = 0;
    const r2 = await sync.ejecutar({ motivo: 'prueba' });
    assert.strictEqual(r2.estado, 'ok');
    assert.deepStrictEqual(api.envios().map((p) => ultimo(p.ruta)), ['clientes', 'facturas']);
  });

  it('divide el lote si la API responde 413', async () => {
    let primera = true;
    const { sync, api } = await preparar({}, (p) => {
      if (p.ruta.endsWith('/clientes') && p.metodo === 'POST' && primera) {
        primera = false;
        return { estado: 413, cuerpo: { error: { codigo: 'SOLICITUD_MUY_GRANDE' } } };
      }
      return undefined;
    });
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const lotes = api.envios().filter((p) => p.ruta.endsWith('/clientes'));
    assert.deepStrictEqual(lotes.map((l) => l.cuerpo?.data.length), [2, 1, 1]);
  });

  it('respeta LOTE_REGISTROS al partir', async () => {
    const { sync, api } = await preparar({ LOTE_REGISTROS: '50' });
    await datosBase();
    await escribirJson(`${dir}/datos`, 'clientes', Array.from({ length: 120 }, (_, i) => cliente(i + 1)));
    await sync.ejecutar({ motivo: 'prueba' });
    assert.deepStrictEqual(api.envios().filter((p) => p.ruta.endsWith('/clientes')).map((l) => l.cuerpo?.data.length), [50, 50, 20]);
  });

  it('dos ciclos pedidos a la vez no duplican la lectura: el segundo se encola', async () => {
    const { sync } = await preparar();
    await datosBase();
    const [a, b] = await Promise.all([sync.ejecutar({ motivo: 'a' }), sync.ejecutar({ motivo: 'b' })]);
    assert.strictEqual(a.id, b.id); // misma corrida en marcha
  });

  it('el estado sobrevive a un reinicio: no reenvía lo ya entregado', async () => {
    const { c, sync, api } = await preparar();
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const antes = api.envios().length;
    const reinicio = new Sincronizador(c, crearFuente(c), new ClienteApi(c, log, async () => undefined), new AlmacenEstado(c.ESTADO_DIR), log);
    const r = await reinicio.ejecutar({ motivo: 'tras reinicio' });
    assert.strictEqual(r.estado, 'sin_cambios');
    assert.strictEqual(api.envios().length, antes);
  });

  it('deja el resumen del último ciclo en estado/resumen.json', async () => {
    const { c, sync } = await preparar();
    await datosBase();
    await sync.ejecutar({ motivo: 'prueba' });
    const resumen = JSON.parse(fs.readFileSync(path.join(c.ESTADO_DIR, 'resumen.json'), 'utf8')) as {
      enCurso: boolean;
      proximoCiclo: string | null;
      ultimoCiclo: { estado: string; fin: string | null };
      registrosConocidos: Record<string, number>;
    };
    assert.strictEqual(resumen.enCurso, false);
    assert.strictEqual(resumen.ultimoCiclo.estado, 'ok');
    assert.ok(resumen.ultimoCiclo.fin);
    assert.ok(resumen.proximoCiclo);
    contiene(resumen.registrosConocidos, { zonas: 1, planes: 1, clientes: 2, facturas: 2, cobros: 0 });
  });

  it('tocaCompleta: una vez al día, desde la hora configurada (hora de Caracas)', async () => {
    const { sync } = await preparar({ REENVIO_COMPLETO_HORA: '3' });
    assert.strictEqual(sync.tocaCompleta(new Date('2026-12-07T06:00:00Z')), false); // 02:00 en Caracas
    assert.strictEqual(sync.tocaCompleta(new Date('2026-12-07T08:00:00Z')), true); // 04:00 en Caracas
  });
});
