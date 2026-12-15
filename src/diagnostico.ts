// En la VM: node dist\diagnostico.js (en desarrollo: npm run diagnostico) — comprueba, SIN enviar nada, que todo está listo:
//   1) configuración   2) acceso de SOLO LECTURA a las tablas de a2   3) cada consulta (filas y registros válidos)
//   4) JWT contra la API (GET /estado)
import { ClienteApi } from './clienteApi';
import { ENTIDADES_POSIBLES, leerConfig } from './config';
import { ESPEC, ORDEN_ENTIDADES } from './contrato';
import { crearFuente } from './fuentes/controladores';
import { crearLogger } from './logger';
import { normalizarRegistro } from './normalizar';
import { ahoraCaracas, restarDias } from './util';

const ok = (m: string) => console.log(`  [OK]    ${m}`);
const mal = (m: string) => console.log(`  [FALLA] ${m}`);
const nada = (m: string) => console.log(`  [--]    ${m}`);
const texto = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function main() {
  console.log(`\n1) Configuración (Node ${process.version})`);
  const c = leerConfig();
  ok(`motor ${c.A2_DB_MOTOR}${c.A2_DATOS_DIR ? ` · datos ${c.A2_DATOS_DIR}` : ''} · API ${c.EWINET_API_URL} · intervalo ${c.INTERVALO_MIN} min`);
  ok(`entidades: ${c.ENTIDADES.join(', ')}`);

  const ids: string[] = [...c.ENTIDADES];
  if (c.ENTIDADES.includes('facturas')) ids.push('facturas_renglones');

  console.log('\n2) Tablas de a2 (solo lectura)');
  const fuente = crearFuente(c);
  try {
    const tablas = await fuente.probar(ids);
    for (const t of tablas) ok(`${t.tabla}: ${t.registros} registros · ${t.megabytes} MB`);
    if (!tablas.length) ok('sin tablas que revisar (motor de prueba)');
  } catch (e) {
    mal(texto(e));
    process.exitCode = 1;
    return;
  }

  console.log('\n3) Consultas (últimos 7 días para facturas y cobros)');
  const desde = restarDias(ahoraCaracas().fecha, 7);
  for (const id of ENTIDADES_POSIBLES.filter((x) => !ids.includes(x))) nada(`${id}: no está en ENTIDADES (no se sincroniza)`);
  for (const id of ids) {
    try {
      const t0 = Date.now();
      const filas = await fuente.leer({ id, desde });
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
      mal(`${id}: ${texto(e)}`);
      process.exitCode = 1;
    }
  }
  await fuente.cerrar();

  console.log('\n4) API de E-Winet');
  try {
    const d = await new ClienteApi(c, crearLogger('silent')).estado();
    ok(`JWT aceptado · lote máximo ${d.loteMaximo?.registros ?? '?'} registros / ${d.loteMaximo?.megabytes ?? '?'} MB`);
  } catch (e) {
    mal(texto(e));
    process.exitCode = 1;
  }
  console.log('');
}

main().catch((e) => {
  console.error(texto(e));
  process.exit(1);
});
