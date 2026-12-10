import * as assert from 'assert';
import { aplicarParametros, exigirSoloLectura } from '../src/sqlSoloLectura';

describe('guardia de solo lectura', () => {
  it('acepta SELECT y WITH … SELECT, con comentarios, literales y funciones como REPLACE', () => {
    assert.doesNotThrow(() => exigirSoloLectura("SELECT codigo, nombre FROM clientes WHERE nombre LIKE '%update%' -- delete\n"));
    assert.doesNotThrow(() => exigirSoloLectura('/* x */ WITH a AS (SELECT 1 AS x) SELECT x FROM a;'));
    assert.doesNotThrow(() => exigirSoloLectura("SELECT REPLACE(nombre, 'a', 'b') AS nombre FROM t"));
  });

  for (const sql of [
    'UPDATE clientes SET nombre = 1',
    'DELETE FROM clientes',
    'INSERT INTO t VALUES (1)',
    'SELECT * INTO copia FROM clientes',
    'SELECT 1; DROP TABLE clientes',
    'EXEC sp_who',
    'SELECT 1 FROM t; SELECT 2 FROM t',
    'DROP TABLE x',
    "SELECT * FROM OPENROWSET('x','y','z')",
    'SET NOCOUNT ON; SELECT 1',
    'WITH a AS (SELECT 1) DELETE FROM t',
    'MERGE INTO t USING s ON 1=1 WHEN MATCHED THEN DELETE',
  ]) {
    it(`rechaza ${sql}`, () => {
      assert.throws(() => exigirSoloLectura(sql));
    });
  }

  it('un literal con punto y coma no cuenta como segunda sentencia', () => {
    assert.doesNotThrow(() => exigirSoloLectura("SELECT 'a;b' AS x FROM t"));
  });

  it(':desde solo admite una fecha', () => {
    assert.strictEqual(aplicarParametros('SELECT 1 FROM t WHERE f >= :desde', '2026-12-01'), "SELECT 1 FROM t WHERE f >= '2026-12-01'");
    assert.throws(() => aplicarParametros('SELECT :desde', "2026-12-01'; DROP TABLE x;--"));
  });

  it(':desde_ts da fecha y hora (columnas TIMESTAMP de DBISAM) y no se confunde con :desde', () => {
    assert.strictEqual(
      aplicarParametros('SELECT 1 FROM t WHERE ts >= :desde_ts AND d >= :desde', '2026-12-01'),
      "SELECT 1 FROM t WHERE ts >= '2026-12-01 00:00:00' AND d >= '2026-12-01'",
    );
  });
});
