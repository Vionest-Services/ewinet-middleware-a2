import * as assert from 'assert';
import * as fs from 'fs';
import { ORDEN_ENTIDADES } from '../src/contrato';
import { CONSULTAS, TABLAS, type IdConsulta, type LeerTabla } from '../src/fuentes/consultasA2';
import { estructura, leerTabla } from '../src/fuentes/dbisam';
import { normalizarRegistro } from '../src/normalizar';

// Prueba contra una COPIA de la carpeta de datos de a2, montada SOLO LECTURA. Se omite si no hay copia:
//   docker run --rm -v "<copia>\Data:/a2:ro" -e A2_COPIA_DIR=/a2 ewinet-middleware-a2-pruebas
// Solo compara cantidades y estructura: ningún dato de clientes sale en los resultados.
const COPIA = process.env.A2_COPIA_DIR;

(COPIA ? describe : describe.skip)('copia real de a2 (solo lectura)', function () {
  this.timeout(180_000);
  const dir = COPIA!;
  const leer: LeerTabla = (tabla, columnas, filtro) => leerTabla(dir, tabla, columnas, { filtro });

  before(() => {
    // Si la ruta de «docker run -v» no existe, Docker crea en la PC una carpeta VACÍA con ese nombre y monta esa:
    // se avisa una vez y con la causa, en lugar de cuatro «No existe la tabla».
    const archivos = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    if (!archivos.some((f) => f.toLowerCase() === 'scuentasxcobrar.dat')) {
      throw new Error(
        `${dir} no tiene los datos de a2: falta Scuentasxcobrar.dat (hay ${archivos.length} archivos). ` +
          'Revise la ruta de docker run -v: si no existe, Docker crea una carpeta vacía con ese nombre y monta esa.',
      );
    }
  });

  it('la cabecera dice los mismos registros que se leen', async () => {
    for (const t of ['Szonas', 'Sclientes', 'Scuentasxcobrar', 'SOperacionInv', 'SDetalleVenta', 'Sinventario', 'Smoneda']) {
      const e = await estructura(dir, t);
      const filas = await leerTabla(dir, t, [e.campos[0]!.nombre]);
      assert.strictEqual(filas.length, e.registros, t);
    }
  });

  it('todas las tablas que usan las consultas se abren', async () => {
    const tablas = [...new Set(Object.values(TABLAS).flat())];
    for (const t of tablas) assert.ok((await estructura(dir, t)).campos.length > 0, t);
  });

  it('cada consulta devuelve registros válidos del contrato', async () => {
    const desde = '2026-10-01';
    const resumen: Record<string, { filas: number; invalidas: number }> = {};
    for (const id of Object.keys(CONSULTAS) as IdConsulta[]) {
      const filas = await CONSULTAS[id](leer, desde);
      const entidad = ORDEN_ENTIDADES.find((e) => e.toLowerCase() === id);
      const invalidas = entidad ? filas.map((f) => normalizarRegistro(entidad, f)).filter((r) => !r.ok).length : 0;
      resumen[id] = { filas: filas.length, invalidas };
    }
    console.log('      ', JSON.stringify(resumen));
    assert.strictEqual(resumen.zonas?.filas, 18);
    assert.strictEqual(resumen.zonas?.invalidas, 0);
    assert.strictEqual(resumen.clientes?.filas, 2598);
    assert.ok((resumen.facturas?.filas ?? 0) > 0, 'facturas');
    assert.ok((resumen.facturas_renglones?.filas ?? 0) > 0, 'renglones');
    assert.ok((resumen.cobros?.filas ?? 0) > 0, 'cobros');
  });

  it('los memos de direcciones se leen completos (texto, no binario)', async () => {
    const filas = await leerTabla(dir, 'Sclientes', ['FC_DIRECCION1'], { filtro: (f) => f.FC_DIRECCION1 !== null });
    assert.ok(filas.length > 0);
    assert.ok(filas.every((f) => typeof f.FC_DIRECCION1 === 'string'));
  });
});
