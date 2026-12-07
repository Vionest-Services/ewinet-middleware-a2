// npm run diagnostico — comprueba, SIN enviar nada, que todo está listo:
//   1) configuración   2) conexión de SOLO LECTURA a a2   3) cada consulta (filas y registros válidos)
//   4) JWT contra la API (GET /estado)
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ClienteApi } from './clienteApi.js';
import { leerConfig } from './config.js';
import { ESPEC, ORDEN_ENTIDADES } from './contrato.js';
import { crearFuente } from './fuentes/controladores.js';
import { crearLogger } from './logger.js';
import { normalizarRegistro } from './normalizar.js';
import { restarDias, ahoraCaracas } from './sincronizador.js';
import { aplicarParametros, exigirSoloLectura } from './sqlSoloLectura.js';

const ok = (m: string) => console.log(`  ✔ ${m}`);
const mal = (m: string) => console.log(`  ✘ ${m}`);

async function main() {
  console.log('\n1) Configuración');
  const c = leerConfig();
  ok(`motor ${c.A2_DB_MOTOR} · API ${c.EWINET_API_URL} · intervalo ${c.INTERVALO_MIN} min`);

  console.log('\n2) Conexión a la base de datos de a2 (solo lectura)');
  const fuente = crearFuente(c);
  try {
    await fuente.probar();
    ok('conexión establecida');
  } catch (e) {
    mal(`no se pudo conectar: ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
    return;
  }

  console.log('\n3) Consultas');
  const desde = restarDias(ahoraCaracas().fecha, 7);
  for (const id of [...ORDEN_ENTIDADES.map((e) => e.toLowerCase()), 'facturas_renglones']) {
    try {
      let sql = '';
      if (c.A2_DB_MOTOR !== 'json') {
        sql = await readFile(path.resolve(c.CONSULTAS_DIR, `${id}.sql`), 'utf8').catch(() => '');
        if (!sql) {
          mal(`${id}: no existe consultas/${id}.sql`);
          continue;
        }
        exigirSoloLectura(sql, `${id}.sql`);
      }
      const filas = await fuente.leer({ id, sql: aplicarParametros(sql, desde) });
      const entidad = ORDEN_ENTIDADES.find((e) => e.toLowerCase() === id);
      if (!entidad) {
        ok(`${id}: ${filas.length} filas`);
        continue;
      }
      const invalidas = filas.map((f) => normalizarRegistro(entidad, f)).filter((r) => !r.ok);
      (invalidas.length ? mal : ok)(`${id}: ${filas.length} filas · ${invalidas.length} inválidas${invalidas[0] && !invalidas[0].ok ? ` (ej.: ${invalidas[0].clave ?? '?'} → ${invalidas[0].motivo})` : ''}`);
      if (filas[0]) {
        const faltan = Object.keys(ESPEC[entidad].campos).filter((k) => ESPEC[entidad].campos[k]?.req && !(k in Object.fromEntries(Object.keys(filas[0]!).map((x) => [x.toLowerCase(), 1]))));
        if (faltan.length) mal(`${id}: la consulta no devuelve las columnas obligatorias: ${faltan.join(', ')}`);
      }
    } catch (e) {
      mal(`${id}: ${e instanceof Error ? e.message : String(e)}`);
      process.exitCode = 1;
    }
  }
  await fuente.cerrar();

  console.log('\n4) API de E-Winet');
  try {
    const d = await new ClienteApi(c, crearLogger('silent')).estado();
    ok(`JWT aceptado · lote máximo ${d.loteMaximo?.registros ?? '?'} registros / ${d.loteMaximo?.megabytes ?? '?'} MB`);
  } catch (e) {
    mal(e instanceof Error ? e.message : String(e));
    process.exitCode = 1;
  }
  console.log('');
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
