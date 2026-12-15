// node dist\esquema.js [Tabla ...] > C:\ewinet\esquema-a2.md
// Escribe la ESTRUCTURA de las tablas de a2 (campos, tipos, registros), sin leer ningún dato. Sirve para
// comparar con documentacion/05-esquema-tablas-a2.md cuando a2Softway actualiza a2.
// La carpeta sale de A2_DATOS_DIR (del .env) o de --carpeta=<ruta>. Sin tablas, revisa todas.
import * as fs from 'fs';
import * as path from 'path';
import { cargarEnv } from './entorno';
import { TIPOS, estructura, type CampoDbisam } from './fuentes/dbisam';

/** Mismos nombres que documentacion/05-esquema-tablas-a2.md, para comparar línea a línea. */
function tipo(c: CampoDbisam): string {
  switch (c.tipo) {
    case TIPOS.TEXTO:
      return `Texto(${c.largo})`;
    case TIPOS.FECHA:
      return 'Fecha';
    case TIPOS.FECHA_HORA:
      return 'Fecha y hora';
    case TIPOS.HORA:
      return 'Hora';
    case TIPOS.MEMO:
      return c.subtipo === 22 ? 'Memo' : c.subtipo === 26 ? 'Gráfico' : 'Blob';
    case TIPOS.LOGICO:
      return 'Lógico';
    case TIPOS.ENTERO2:
      return 'Entero corto';
    case TIPOS.ENTERO4:
      return c.subtipo === 29 ? 'Autoincremento' : 'Entero';
    case TIPOS.REAL:
      return c.subtipo === 21 ? 'Número (moneda)' : 'Número';
    case TIPOS.BCD:
      return 'Decimal (BCD)';
    default:
      return `Código ${c.tipo}`;
  }
}

async function main() {
  // El .env de la carpeta actual o, si no hay, el de la carpeta del middleware (dist\..).
  if (!cargarEnv(path.resolve(process.cwd(), process.env.ENV_FILE || '.env'))) cargarEnv(path.resolve(__dirname, '..', '.env'));
  const args = process.argv.slice(2);
  const carpeta = args.find((a) => a.startsWith('--carpeta='))?.slice(10) || process.env.A2_DATOS_DIR;
  if (!carpeta) throw new Error('Indique la carpeta de datos: A2_DATOS_DIR en el .env o --carpeta=<ruta>');
  let tablas = args.filter((a) => !a.startsWith('--'));
  if (!tablas.length) tablas = fs.readdirSync(carpeta).filter((f) => /\.dat$/i.test(f)).map((f) => f.slice(0, -4)).sort((a, b) => a.localeCompare(b));

  console.log(`# Esquema de a2 · ${carpeta} · ${new Date().toISOString().slice(0, 10)}\n`);
  for (const t of tablas) {
    try {
      const e = await estructura(carpeta, t);
      console.log(`## ${t}\n\n${(e.tamano / 1048576).toFixed(1)} MB · ${e.campos.length} campos · ${e.registros} registros · marca de cambio ${e.marca}\n`);
      console.log('| # | Campo | Tipo |\n|---|---|---|');
      e.campos.forEach((c, i) => console.log(`| ${i + 1} | ${c.nombre} | ${tipo(c)} |`));
      console.log('');
    } catch (err) {
      console.log(`## ${t}\n\nNo se pudo leer: ${err instanceof Error ? err.message : String(err)}\n`);
    }
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
