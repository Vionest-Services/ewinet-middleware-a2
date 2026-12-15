# 01 · Cómo se leen los datos de a2

Dónde guarda a2 sus datos, cómo los lee el middleware sin tocarlos y qué hace falta en la VM para conectarlo.
Los detalles de cada tabla están en [04-hallazgos-a2.md](04-hallazgos-a2.md) y
[05-esquema-tablas-a2.md](05-esquema-tablas-a2.md). La instalación paso a paso, en
[03-instalacion-windows-2008r2.md](03-instalacion-windows-2008r2.md).

## Resumen

1. a2 (Herramienta Administrativa 13.01.0) guarda todo en **DBISAM 4**, de Elevate Software. Cada tabla son tres
   archivos dentro de una carpeta: `.dat` (datos), `.idx` (índices) y `.blb` (textos largos). Por eso en la VM
   no hay ningún `.fdb` (eso es Firebird) ni una base de SQL Server: **la base de datos es la carpeta
   `Empre001\Data`** (112 tablas, unos 1,2 GB).
2. Según la configuración de a2 que se recibió, los datos de producción están en
   **`\\172.16.0.252\A2\A2SOFTWAY\EMPRE001\DATA`**: la carpeta compartida `A2` del servidor 172.16.0.252, que
   las PCs de la oficina ven como la unidad **`S:`**. `deploy\revisar-vm.ps1` confirma en la VM si esa carpeta
   está en ella y en qué disco.
3. El middleware lee los archivos de a2 con un **lector propio de DBISAM 4** (§4): sin driver ODBC, sin
   licencias y sin programas de terceros. Solo necesita la ruta de la carpeta de datos (`A2_DATOS_DIR`).
4. Funciona igual si a2 trabaja con **a2Server** o si las PCs abren la **carpeta compartida**: en los dos casos
   las tablas son archivos de una carpeta, y el middleware los lee directamente (§3).
5. El acceso es de **solo lectura**: abre los archivos solo para leer, no toma candados (nunca frena a a2) y la
   cuenta de Windows del servicio solo tiene permiso de lectura sobre la carpeta (§6).

## 1. Qué hay en las carpetas recibidas

| Carpeta | Qué es |
|---|---|
| `a2-data\a2Softway\` | **a2 instalado completo**: el programa (`A2Admin.exe`, el configurador `A2Sistema.exe`, las DLL), el registro de empresas `sempresas.dat`, los datos de la empresa `Empre001\Data`, los ejercicios cerrados `Empre001\HISTORIA` y el servidor de base de datos `Server\a2Server.exe` con su `a2Server.ini` |
| `a2-data\a2\` | Los accesos directos que usan las PCs de la oficina: *a2Ewinet* abre `S:\a2Softway\A2Admin.exe`; *a2Configuracion Ewinet*, `C:\a2Softway\A2Sistema.exe`; los reportes están en `S:\a2Softway\Empre001\REPORTS` |
| `a2-data\Database System Utility.exe` | La utilidad de Elevate Software para abrir tablas DBISAM. No se ejecutó |
| `a2Softway\a2Softway\` | Solo el programa (con su instalador `Instala.exe`), sin datos. Su `SEmpresas.Dat` tiene la configuración de producción (§2) |
| `a2DiarioHM … .7z` | Respaldo de a2 Contabilidad. No tiene datos de cobranza |

El middleware no usa ninguno de estos programas: lee los archivos de `Empre001\Data`.

## 2. Dónde están los datos

a2 anota la ubicación de cada empresa en `sempresas.dat`, dentro de la carpeta del programa. Lo que dicen las
dos copias recibidas (leído del archivo, sin ejecutar a2):

| Copia | Carpeta de datos (`FE_DIRDATOS`) | Tipo de conexión (`FE_TIPOCONEXION`) | a2Server registrado |
|---|---|---|---|
| `a2Softway\a2Softway` (producción) | `\\172.16.0.252\A2\A2SOFTWAY\EMPRE001\DATA\` | 0 | `127.0.0.1`, puertos 12005 y 12006 |
| `a2-data\a2Softway` (la copia analizada) | `\\10.50.0.221\a2\a2Softway\Empre001\Data` | 0 | `127.0.0.1`, puertos 12005 y 12006 |

- Las PCs abren a2 desde `S:\a2Softway\`, la misma carpeta compartida (los accesos directos también la nombran
  `\\SVEWINET\a2`, que debe ser el nombre de ese servidor). Cada PC usa `S:\a2Softway\Tmp\` para sus temporales.
- La copia analizada se reconfiguró para otra máquina (10.50.0.221); la de producción apunta a 172.16.0.252.

**En la VM**, la carpeta de datos se reconoce porque tiene `Scuentasxcobrar.dat` (la tabla más grande, unos
150 MB). `deploy\revisar-vm.ps1` la busca en todos los discos, lee las rutas de `sempresas.dat` y lista las
carpetas compartidas. Sin el script, desde `cmd`:

```bat
ipconfig | find "IPv4"
net share
dir C:\Scuentasxcobrar.dat /s /b
dir D:\Scuentasxcobrar.dat /s /b
```

- Si la VM es 172.16.0.252, `net share` muestra en qué carpeta local está el recurso `A2`, y los datos están en
  `<esa carpeta>\A2SOFTWAY\EMPRE001\DATA`.
- Si la VM es otra máquina, el middleware lee por la red (`\\172.16.0.252\A2\…`), y el servicio necesita una
  cuenta con permiso de lectura en ese recurso (ver [03](03-instalacion-windows-2008r2.md), pasos 5 y 8).

## 3. Cómo trabaja a2 (y por qué no importa para el middleware)

**Lo verificado en los archivos:**

- a2 trae su propio servidor DBISAM, `a2Server.exe` (puerto 12005; administración, 12006). Su registro en la
  copia muestra que se ha usado.
- En las dos copias de `sempresas.dat` el tipo de conexión es `0`. Lo más probable es que las PCs abran las
  tablas directo en `S:`; `deploy\revisar-vm.ps1` lo confirma en la oficina.
- a2 coordina sus candados en el archivo **`a2Server.lck`** de la carpeta de datos.

**Para el middleware da igual:** con a2Server o sin él, las tablas son los mismos archivos `.dat` y `.blb` de la
carpeta de datos, y el middleware los lee directamente. No necesita a2Server, ni usuarios ni claves de a2, y no
participa en los candados de a2.

## 4. El lector propio de DBISAM (sin driver ni licencia)

**Por qué:** la única forma «oficial» de leer DBISAM desde fuera de a2 es el driver ODBC de Elevate Software,
que se paga (desde 269 USD en diciembre de 2026) y no viene con a2. La empresa no pagará licencias. La única
alternativa de código abierto encontrada es *pydbisam* (Python, licencia ISC): según su propio autor no es
confiable, no lee los memos (las direcciones de los clientes están en memos) y exigiría instalar Python en la VM.

**Qué se hizo:** un lector escrito para este servicio, `src\fuentes\dbisam.ts` (unas 300 líneas, sin librerías).
El formato se descifró sobre la copia de a2 y está descrito en [04](04-hallazgos-a2.md) §2.1.

- Lee los tipos que usan las tablas de a2: texto, fecha, hora, fecha y hora, lógico, enteros, reales y moneda,
  y memos (de texto y binarios). El tipo BCD no se usa en las consultas: si alguna lo pidiera, avisa en vez de
  leerlo mal.
- Comprueba la **firma de DBISAM 4** de cada tabla. Si a2Softway cambiara de versión o cifrara las tablas, el
  lector se niega a leer y lo dice; no entrega datos mal interpretados.
- Las consultas (qué tablas se cruzan y cómo) están en `src\fuentes\consultasA2.ts`, escritas en TypeScript
  con la misma lógica que antes tenían en SQL.
- Probado contra la copia de a2: el número de registros de la cabecera coincide con los leídos en las 7 tablas
  que usa; salen 18 zonas, 2.598 clientes y las facturas, renglones y cobros del período, con los mismos
  rechazos que ya documenta [04](04-hallazgos-a2.md) (4 clientes sin RIF y una factura con saldo mayor al total).

**Consistencia mientras a2 trabaja.** El lector no toma candados, así que a2 puede guardar en medio de una
lectura. Para no entregar una mezcla, lee la cabecera de la tabla (que lleva la fecha de su última
modificación) y el tamaño del archivo antes y después; si cambiaron, vuelve a leer (hasta 5 veces, con una pausa
creciente). Si la tabla no se queda quieta, esa entidad se salta y se reintenta en el ciclo siguiente.
Pendiente de comprobar en la VM con a2 en uso: que a2 actualiza esa fecha cada vez que guarda (la copia es
estática). Aun si no lo hiciera, la huella de cada registro hace que el ciclo siguiente (10 minutos) corrija
cualquier diferencia, y la API valida cada registro.

## 5. Lo que hay que configurar

1. En el `.env`: `A2_DB_MOTOR=dbisam` y `A2_DATOS_DIR` = la carpeta de datos (la que tiene
   `Scuentasxcobrar.dat`), por ejemplo `D:\A2\A2SOFTWAY\EMPRE001\DATA` si la VM es el servidor, o
   `\\172.16.0.252\A2\A2SOFTWAY\EMPRE001\DATA` si no lo es.
2. Permiso de **lectura** sobre esa carpeta para la cuenta del servicio
   ([03](03-instalacion-windows-2008r2.md), paso 5).
3. `ENTIDADES`: qué se sincroniza. Por defecto `zonas,clientes,facturas,cobros`; planes, contratos y tasas
   esperan una decisión ([04](04-hallazgos-a2.md) §5).

## 6. Qué hace el middleware para no afectar a a2

1. **Solo lectura:** el lector abre los archivos solo para leer (las pruebas comprueban que la tabla queda
   idéntica, byte a byte) y la cuenta del servicio solo tiene permiso de **lectura** sobre la carpeta de datos.
2. **Sin candados:** no usa `a2Server.lck` ni `dbisam.lck`, así que nunca hace esperar a a2. A cambio, verifica
   cada lectura (§4).
3. **Un solo lector:** una tabla a la vez, nunca en paralelo.
4. **Costo de cada ciclo:** el lector recorre las tablas completas (no usa los índices): unos 470 MB de lectura
   secuencial por ciclo, que Windows sirve casi siempre desde su caché. En la copia, un ciclo tomó unos 13
   segundos y 150 MB de memoria (en Docker, sobre un disco de Windows). Solo se **envían** facturas y cobros desde
   hoy − 90 días; la pasada completa diaria (3:00 a. m., hora de Caracas) los envía todos.
5. **Primero la API:** si la API de E-Winet no responde o rechaza el JWT, el ciclo termina sin leer a2.
6. **Nada se escribe en las carpetas de a2:** el estado y los registros del middleware van en su propia carpeta.
   No se ejecuta ningún programa de a2.
7. **Mantenimiento de a2:** reparar u optimizar una tabla desde a2 exige abrirla en exclusiva. Si coincide con
   los pocos segundos en que el servicio la lee, a2 dirá que la tabla está en uso: repita en unos segundos, o
   detenga el servicio mientras dura el mantenimiento (`nssm stop Ewinet-MiddlewareA2`).

## 7. Primera carga y operación normal

- **Primer arranque:** el estado local está vacío, así que se lee todo (sin ventana de fechas) y se envía en
  lotes de 1.000, en orden: zonas → clientes → facturas (con sus renglones) → cobros. La API importa un lote a la
  vez; con decenas de miles de facturas tarda varios minutos, y es normal.
- **Cada 10 minutos:** lee, compara la huella de cada registro con lo ya entregado y envía **solo lo que cambió**.
  Si no cambió nada, no envía nada.
- **Pasada completa diaria** (3:00 a. m.): relee y reenvía todo para corregir cualquier desfase; la API descarta
  lo que no cambió.
- **Si algo falla:** el lote no se da por entregado; se reintenta con espera creciente y el ciclo siguiente
  retoma exactamente lo pendiente.
- **Primeros días del mes:** la lectura cuesta lo mismo que cualquier otro día (§6) y solo viajan los registros
  distintos. El límite real es la importación de la API, que procesa un lote a la vez. El registro del servicio
  deja, por ciclo y entidad, cuántos registros se leyeron, cuántos cambiaron y cuánto tardó (`ms`): mida el
  primer cierre de mes antes de ajustar `LOTE_REGISTROS` o `INTERVALO_MIN`.

## 8. Riesgos y cómo se cubren

| Riesgo | Cómo se cubre |
|---|---|
| El middleware escribe en a2 | El lector solo abre para leer (probado: el archivo queda idéntico); la cuenta del servicio solo tiene permiso de lectura |
| La lectura frena la facturación | No toma candados: a2 nunca espera al middleware. Lee una tabla a la vez |
| Lectura incompleta mientras a2 guarda | Compara cabecera y tamaño antes y después y vuelve a leer; el ciclo siguiente corrige lo que quede; la API valida cada registro |
| a2Softway actualiza a2 y cambia una tabla | El lector verifica la firma de DBISAM 4 y que existan los campos que usa; `node dist\diagnostico.js` lo muestra y `node dist\esquema.js` saca la estructura nueva para compararla con [05](05-esquema-tablas-a2.md) |
| Reparar u optimizar tablas en a2 con el servicio leyendo | a2 avisa que la tabla está en uso; se repite o se detiene el servicio un momento (§6) |
| Corte de luz o reinicio de la VM | El estado se guarda en disco de forma atómica; el servicio arranca solo |
| Robo de credenciales | El JWT solo está en el `.env` (lo leen el servicio y los administradores); se revoca desde la API; el registro oculta claves y tokens |
