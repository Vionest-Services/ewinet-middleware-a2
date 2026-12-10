import * as fs from 'fs';

// Lector de archivos .env sin dependencias (Node 12 no trae process.loadEnvFile).
// Formato: una variable por línea, CLAVE=valor. Las líneas que empiezan con # se ignoran, y en un valor sin
// comillas, lo que sigue a « #» es comentario. Un valor entre comillas se toma tal cual.

export function interpretarEnv(texto: string): Record<string, string> {
  const r: Record<string, string> = {};
  for (const linea of texto.replace(/^﻿/, '').split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/.exec(linea);
    if (!m || m[1] === undefined || m[2] === undefined) continue;
    const crudo = m[2].trim();
    const q = /^(['"])([\s\S]*)\1(?:\s+#.*)?$/.exec(crudo);
    r[m[1]] = q && q[2] !== undefined ? q[2] : crudo.replace(/(^|\s+)#.*$/, '').trim();
  }
  return r;
}

/** Carga el archivo en `destino` sin pisar lo que ya esté definido. Devuelve false si no existe. */
export function cargarEnv(archivo: string, destino: NodeJS.ProcessEnv = process.env): boolean {
  if (!fs.existsSync(archivo)) return false;
  for (const [k, v] of Object.entries(interpretarEnv(fs.readFileSync(archivo, 'utf8')))) {
    if (destino[k] === undefined) destino[k] = v;
  }
  return true;
}
