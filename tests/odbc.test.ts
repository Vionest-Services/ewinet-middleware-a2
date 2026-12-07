import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { crearFuente } from '../src/fuentes/controladores.js';
import { carpetaTemporal, config } from './apoyo.js';

// Prueba el conector ODBC (PowerShell de 32 bits → JSON) con el driver de texto de Windows,
// que se comporta como el de DBISAM en lo que importa: 32 bits, SELECT, tipos y acentos.
// Se omite en máquinas sin ese driver (p. ej. Linux).
const driver = 'Microsoft Text Driver (*.txt; *.csv)';
function hayDriver() {
  if (process.platform !== 'win32') return false;
  try {
    const ps32 = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    if (!existsSync(ps32)) return false;
    const r = execFileSync('powershell.exe', ['-NoProfile', '-Command', `(Get-OdbcDriver -Name '${driver}' -Platform '32-bit' -ErrorAction SilentlyContinue).Name`], { encoding: 'utf8' });
    return r.includes('Microsoft Text Driver');
  } catch {
    return false;
  }
}

describe.skipIf(!hayDriver())('conector ODBC (solo lectura)', () => {
  async function preparar() {
    const dir = await carpetaTemporal('mw-a2-odbc-');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'clientes.csv'), 'codigo,nombre,saldo,fecha_alta\nEW-1,"María ""La Jefa"" Pérez",12.50,2026-09-12\nEW-2,José Ñandú,0,2026-10-01\n', 'utf8');
    await writeFile(path.join(dir, 'Schema.ini'), '[clientes.csv]\nFormat=CSVDelimited\nColNameHeader=True\nCharacterSet=65001\nCol1=codigo Text\nCol2=nombre Text\nCol3=saldo Double\nCol4=fecha_alta Date\nDateTimeFormat=yyyy-mm-dd\n', 'utf8');
    return config({ A2_DB_MOTOR: 'odbc', A2_ODBC_CONEXION: `Driver={${driver}};Dbq=${dir};Extensions=asc,csv,tab,txt;` });
  }

  it('lee filas con acentos, comillas, decimales y fechas, y nombres en minúsculas', async () => {
    const fuente = crearFuente(await preparar());
    const filas = await fuente.leer({ id: 'clientes', sql: 'SELECT codigo, nombre, saldo, fecha_alta FROM clientes.csv' });
    expect(filas).toEqual([
      { codigo: 'EW-1', nombre: 'María "La Jefa" Pérez', saldo: '12.5', fecha_alta: '2026-09-12' },
      { codigo: 'EW-2', nombre: 'José Ñandú', saldo: '0', fecha_alta: '2026-10-01' },
    ]);
  });

  it('un error de la consulta sube con el mensaje del driver', async () => {
    const fuente = crearFuente(await preparar());
    await expect(fuente.leer({ id: 'x', sql: 'SELECT * FROM no_existe.csv' })).rejects.toThrow(/Lectura ODBC fallida/);
  });
});
