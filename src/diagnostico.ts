// En la VM: node dist\diagnostico.js (en desarrollo: npm run diagnostico) — comprueba, SIN enviar nada, que todo está listo:
//   1) configuración   2) conexión de SOLO LECTURA a a2   3) cada consulta (filas y registros válidos)
//   4) JWT contra la API (GET /estado)
import * as fs from 'fs';
import * as path from 'path';
import { ClienteApi } from './clienteApi';
import { leerConfig } from './config';
import { ESPEC, ORDEN_ENTIDADES } from './contrato';
import { crearFuente } from './fuentes/controladores';
import { crearLogger } from './logger';
import { normalizarRegistro } from './normalizar';
import { aplicarParametros, exigirSoloLectura } from './sqlSoloLectura';
import { ahoraCaracas, restarDias } from './util';

const ok = (m: string) => console.log(`  [OK]    ${m}`);
const mal = (m: string) => console.log(`  [FALLA] ${m}`);

async function main() {
  console.log(`\n1) Configuración (Node ${process.version})`);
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

  console.log('\n3) Consultas (últimos 7 días para facturas y cobros)');
  const desde = restarDias(ahoraCaracas().fecha, 7);
  for (const id of [...ORDEN_ENTIDADES.map((e) => e.toLowerCase()), 'facturas_renglones']) {
    try {
      let sql = '';
      if (c.A2_DB_MOTOR !== 'json') {
        const archivo = path.resolve(c.CONSULTAS_DIR, `${id}.sql`);
        if (!fs.existsSync(archivo)) {
          console.log(`  [--]    ${id}: sin consultas\\${id}.sql (esta entidad no se sincroniza)`);
          continue;
        }
        sql = fs.readFileSync(archivo, 'utf8');
        exigirSoloLectura(sql, `${id}.sql`);
      }
      const t0 = Date.now();
      const filas = await fuente.leer({ id, sql: aplicarParametros(sql, desde) });
      const seg = ((Date.now() - t0) / 1000).toFixed(1);
      const entidad = ORDEN_ENTIDADES.find((e) => e.toLowerCase() === id);
      if (!entidad) {
        ok(`${id}: ${filas.length} filas (${seg} s)`);
        continue;
      }
      const invalidas = filas.map((f) => normalizarRegistro(entidad, f)).filter((r) => !r.ok);
      const ejemplo = invalidas[0] && !invalidas[0].ok ? ` (ej.: ${invalidas[0].clave ?? '?'} → ${invalidas[0].motivo})` : '';
      (invalidas.length ? mal : ok)(`${id}: ${filas.length} filas · ${invalidas.length} inválidas (${seg} s)${ejemplo}`);
      const primera = filas[0];
      if (primera) {
        const columnas = new Set(Object.keys(primera).map((x) => x.toLowerCase()));
        const faltan = Object.keys(ESPEC[entidad].campos).filter((k) => ESPEC[entidad].campos[k]?.req && !columnas.has(k));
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
