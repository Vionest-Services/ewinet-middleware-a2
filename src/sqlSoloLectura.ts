// Guardia de solo lectura: ninguna consulta que no sea un SELECT llega a la base de
// datos de a2. Es la SEGUNDA barrera; la primera es el usuario de la base de datos,
// que solo debe tener permiso de lectura (ver documentacion/01-metodo-de-extraccion.md).

const PROHIBIDAS = [
  'insert', 'update', 'delete', 'merge', 'drop', 'alter', 'create', 'truncate', 'rename',
  'grant', 'revoke', 'deny', 'exec', 'execute', 'call', 'into', 'backup', 'restore', 'shutdown',
  'xp_cmdshell', 'openrowset', 'opendatasource', 'bulk', 'dbcc', 'kill', 'set', 'use', 'declare', 'begin', 'commit', 'rollback',
];

/** Quita comentarios y el contenido de los literales de texto para analizar solo la estructura. */
function esqueleto(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n\r]*/g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/"(?:[^"]|"")*"/g, '""');
}

export class ConsultaNoPermitida extends Error {}

/** Lanza si la consulta puede escribir, o si trae más de una sentencia. */
export function exigirSoloLectura(sql: string, origen = 'consulta'): void {
  const e = esqueleto(sql).trim().replace(/;+\s*$/, '');
  if (!/^(select|with)\b/i.test(e)) throw new ConsultaNoPermitida(`${origen}: solo se permite SELECT (o WITH … SELECT)`);
  if (e.includes(';')) throw new ConsultaNoPermitida(`${origen}: solo se permite una sentencia`);
  for (const palabra of PROHIBIDAS) {
    if (new RegExp(`(^|[^A-Za-z0-9_])${palabra}([^A-Za-z0-9_]|$)`, 'i').test(e)) {
      throw new ConsultaNoPermitida(`${origen}: contiene la palabra prohibida "${palabra}" (el servicio es de solo lectura)`);
    }
  }
}

/**
 * Sustituye los parámetros por una fecha ya validada (AAAA-MM-DD): no hay nada que inyectar.
 *   :desde     → 'AAAA-MM-DD'            (columnas de tipo fecha)
 *   :desde_ts  → 'AAAA-MM-DD 00:00:00'   (columnas de fecha y hora: DBISAM compara una marca de
 *                                          tiempo con una constante de marca de tiempo y así usa el índice)
 */
export function aplicarParametros(sql: string, desde: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(desde)) throw new Error('parámetro :desde inválido');
  return sql.replace(/:desde_ts\b/g, `'${desde} 00:00:00'`).replace(/:desde\b/g, `'${desde}'`);
}
