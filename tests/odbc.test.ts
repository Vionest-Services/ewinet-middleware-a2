import * as assert from 'assert';
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { crearFuente } from '../src/fuentes/controladores';
import { carpetaTemporal, config } from './apoyo';

// Prueba el lector ODBC (PowerShell de 32 bits → JSON) con el driver de texto de Windows, que se comporta
// como el de DBISAM en lo que importa: 32 bits, SELECT, tipos y acentos. Solo corre en un Windows con ese
// driver de 32 bits; en Docker (Linux) se omite.
const driver = 'Microsoft Text Driver (*.txt; *.csv)';
function hayDriver() {
  if (process.platform !== 'win32') return false;
  try {
    const raiz = process.env.SystemRoot || 'C:\\Windows';
    const ps32 = path.join(raiz, 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    if (!fs.existsSync(ps32)) return false;
    // Los drivers de 32 bits se registran en HKLM\SOFTWARE\WOW6432Node\ODBC\ODBCINST.INI (sirve también en PowerShell 2.0).
    const r = execFileSync(ps32, ['-NoProfile', '-Command', `Test-Path 'HKLM:\\SOFTWARE\\ODBC\\ODBCINST.INI\\${driver}'`], { encoding: 'utf8' });
    return r.trim() === 'True';
  } catch {
    return false;
  }
}

(hayDriver() ? describe : describe.skip)('lector ODBC (solo lectura)', () => {
  async function preparar() {
    const dir = await carpetaTemporal('mw-a2-odbc-');
    fs.writeFileSync(path.join(dir, 'clientes.csv'), 'codigo,nombre,saldo,fecha_alta\nEW-1,"María ""La Jefa"" Pérez",12.50,2026-09-12\nEW-2,José Ñandú,0,2026-10-01\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'Schema.ini'), '[clientes.csv]\nFormat=CSVDelimited\nColNameHeader=True\nCharacterSet=65001\nCol1=codigo Text\nCol2=nombre Text\nCol3=saldo Double\nCol4=fecha_alta Date\nDateTimeFormat=yyyy-mm-dd\n', 'utf8');
    return config({ A2_DB_MOTOR: 'odbc', A2_ODBC_CONEXION: `Driver={${driver}};Dbq=${dir};Extensions=asc,csv,tab,txt;` });
  }

  it('lee filas con acentos, comillas, decimales y fechas, y nombres en minúsculas', async () => {
    const fuente = crearFuente(await preparar());
    const filas = await fuente.leer({ id: 'clientes', sql: 'SELECT codigo, nombre, saldo, fecha_alta FROM clientes.csv' });
    assert.deepStrictEqual(filas, [
      { codigo: 'EW-1', nombre: 'María "La Jefa" Pérez', saldo: '12.5', fecha_alta: '2026-09-12' },
      { codigo: 'EW-2', nombre: 'José Ñandú', saldo: '0', fecha_alta: '2026-10-01' },
    ]);
  });

  it('un error de la consulta sube con el mensaje del driver', async () => {
    const fuente = crearFuente(await preparar());
    await assert.rejects(fuente.leer({ id: 'x', sql: 'SELECT * FROM no_existe.csv' }), /Lectura ODBC fallida/);
  });
});
