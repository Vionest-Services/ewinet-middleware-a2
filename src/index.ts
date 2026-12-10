import { AlmacenEstado } from './almacenEstado';
import { ClienteApi } from './clienteApi';
import { leerConfig } from './config';
import { crearFuente } from './fuentes/controladores';
import { crearLogger } from './logger';
import { Sincronizador } from './sincronizador';

// Servicio: cada INTERVALO_MIN minutos lee a2 (solo lectura) y envía a la API lo que cambió.
// No abre ningún puerto: solo hace conexiones de SALIDA hacia la API de E-Winet (HTTPS 443).

async function main() {
  const config = leerConfig();
  const log = crearLogger(config.LOG_LEVEL);
  const fuente = crearFuente(config);
  const api = new ClienteApi(config, log);
  const sincronizador = new Sincronizador(config, fuente, api, new AlmacenEstado(config.ESTADO_DIR), log);

  // Consultas: una que escriba (o que no sea SELECT) impide arrancar.
  const consultas = await sincronizador.validarConsultas();
  const faltan = consultas.filter((c) => !c.presente).map((c) => c.entidad);
  if (faltan.length) log.warn({ faltan }, 'Consultas sin archivo en consultas\\: esas entidades no se sincronizan');

  const venceJwt = api.vencimientoJwt();
  if (venceJwt && venceJwt.getTime() - Date.now() < 14 * 86_400_000) {
    log.warn({ venceEn: venceJwt.toISOString() }, 'El JWT para la API vence en menos de 14 días: pida uno nuevo');
  }

  log.info({ node: process.version, motor: config.A2_DB_MOTOR, intervaloMin: config.INTERVALO_MIN, api: config.EWINET_API_URL }, 'Middleware de a2 en línea (solo lectura)');
  await sincronizador.iniciar();

  let cerrando = false;
  const cerrar = async (senal: string) => {
    if (cerrando) return;
    cerrando = true;
    log.info({ senal }, 'Cerrando: se termina el lote en vuelo y se guarda el estado');
    await sincronizador.detener();
    await fuente.cerrar().catch(() => undefined);
    process.exit(0);
  };
  process.on('SIGINT', () => void cerrar('SIGINT'));
  process.on('SIGTERM', () => void cerrar('SIGTERM'));
  process.on('unhandledRejection', (e) => log.error({ err: e }, 'Promesa rechazada sin manejar'));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
