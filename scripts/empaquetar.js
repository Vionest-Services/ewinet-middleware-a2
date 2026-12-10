// Arma la carpeta que se copia a la VM (Windows Server 2008 R2): todo lo necesario para correr el servicio
// con Node 12, sin npm ni internet en la VM. Uso: npm run paquete   (deja el resultado en .\paquete)
// No copia .env, estado\ ni logs\: esos son de cada instalación.
'use strict';
const fs = require('fs');
const path = require('path');

const raiz = path.resolve(__dirname, '..');
const destino = path.resolve(raiz, process.argv[2] || 'paquete');

function copiar(origen, dest) {
  const st = fs.statSync(origen);
  if (st.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const nombre of fs.readdirSync(origen)) copiar(path.join(origen, nombre), path.join(dest, nombre));
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(origen, dest);
  }
}

/** Vacía la carpeta sin borrarla (puede ser un volumen montado de Docker). */
function vaciar(dir, raizVaciado = true) {
  if (!fs.existsSync(dir)) return;
  for (const nombre of fs.readdirSync(dir)) {
    const p = path.join(dir, nombre);
    if (fs.lstatSync(p).isDirectory()) vaciar(p, false);
    else fs.unlinkSync(p);
  }
  if (!raizVaciado) fs.rmdirSync(dir);
}

if (!fs.existsSync(path.join(raiz, 'dist', 'index.js'))) {
  console.error('Falta dist\\index.js: ejecute primero npm run build');
  process.exit(1);
}
vaciar(destino);
const piezas = [
  ['dist', 'dist'],
  ['consultas', 'consultas'],
  ['scripts/odbc-leer.ps1', 'scripts/odbc-leer.ps1'],
  ['scripts/extraer-esquema.ps1', 'scripts/extraer-esquema.ps1'],
  ['deploy/instalar-servicio.ps1', 'deploy/instalar-servicio.ps1'],
  ['deploy/revisar-vm.ps1', 'deploy/revisar-vm.ps1'],
  ['.env.example', '.env.example'],
  ['package.json', 'package.json'],
];
for (const [o, d] of piezas) copiar(path.join(raiz, o), path.join(destino, d));

let archivos = 0;
(function contar(d) {
  for (const n of fs.readdirSync(d)) {
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) contar(p);
    else archivos++;
  }
})(destino);
console.log(`Paquete listo en ${destino} (${archivos} archivos). Cópielo a la VM, por ejemplo a C:\\ewinet\\middleware-a2`);
