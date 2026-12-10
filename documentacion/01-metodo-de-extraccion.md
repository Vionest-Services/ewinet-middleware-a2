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
3. El middleware lee con el **driver ODBC de DBISAM 4** (32 bits). **No viene con a2**: hay que conseguirlo (§4).
4. Hay dos formas de conectarse: por **a2Server** (modo Remoto) o abriendo la **carpeta** (modo Local). Cuál
   usar depende de cómo trabaja a2 en la oficina; `deploy\revisar-vm.ps1` lo indica (§3).
5. En cualquiera de los dos modos el acceso es de **solo lectura**: driver en `ReadOnly`, consultas que solo
   pueden ser `SELECT` y, en modo Local, una cuenta de Windows que solo tiene permiso de lectura (§6).

## 1. Qué hay en las carpetas recibidas

| Carpeta | Qué es |
|---|---|
| `a2-data\a2Softway\` | **a2 instalado completo**: el programa (`A2Admin.exe`, el configurador `A2Sistema.exe`, las DLL), el registro de empresas `sempresas.dat`, los datos de la empresa `Empre001\Data`, los ejercicios cerrados `Empre001\HISTORIA` y el servidor de base de datos `Server\a2Server.exe` con su `a2Server.ini` |
| `a2-data\a2\` | Los accesos directos que usan las PCs de la oficina: *a2Ewinet* abre `S:\a2Softway\A2Admin.exe`; *a2Configuracion Ewinet*, `C:\a2Softway\A2Sistema.exe`; los reportes están en `S:\a2Softway\Empre001\REPORTS` |
| `a2-data\Database System Utility.exe` | La utilidad de Elevate Software para abrir tablas DBISAM. No se ejecutó |
| `a2Softway\a2Softway\` | Solo el programa (con su instalador `Instala.exe`), sin datos. Su `SEmpresas.Dat` tiene la configuración de producción (§2) |
| `a2DiarioHM … .7z` | Respaldo de a2 Contabilidad. No tiene datos de cobranza |

En ninguna de las carpetas hay un driver ODBC de DBISAM.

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
- Si la VM es otra máquina, el middleware lee por la red (`\\172.16.0.252\A2\…`) o por a2Server, y la cuenta del
  servicio necesita acceso a ese recurso (ver [03](03-instalacion-windows-2008r2.md), paso 5).

## 3. Cómo trabaja a2 y qué modo usar

**Lo verificado en los archivos:**

- a2 trae su propio servidor DBISAM, `a2Server.exe` (puerto 12005; administración, 12006; conexión cifrada con la
  `Encryption Password` de `a2Server.ini`). Su registro en la copia muestra que se ha usado.
- En las dos copias de `sempresas.dat` el tipo de conexión es `0`. El configurador de a2 tiene una casilla
  «TipoConexion» para trabajar con a2Server; lo más probable es que `0` sea la casilla sin marcar, es decir, que
  las PCs abran las tablas directo en `S:`. Falta confirmarlo en la oficina, y eso es lo que mide el script.
- **Archivo de candados.** a2 (`A2Admin.exe`, sus DLL y `a2Server.exe`) configura DBISAM para coordinar los
  candados en el archivo **`a2Server.lck`** de la carpeta de datos, no en el `dbisam.lck` que usa DBISAM por
  defecto. El driver ODBC en modo Local usa `dbisam.lck` y el manual no ofrece forma de cambiarlo. En la carpeta
  de la copia están los dos archivos.

**Consecuencia:**

| Modo | Cómo lee | A favor | En contra |
|---|---|---|---|
| **Remoto** (por a2Server) | ODBC → `127.0.0.1:12005`, conexión cifrada | Lectura coordinada con a2: a2Server usa los mismos candados (`a2Server.lck`) | a2Server tiene que estar corriendo en la VM. Hacen falta un usuario de a2Server, la `Encryption Password` y el nombre de la base de datos en el servidor. Cada consulta frena por un instante las escrituras de a2 sobre esa tabla |
| **Local** (por la carpeta) | ODBC abre la carpeta `Data` con `ReadOnly=True` | No necesita credenciales de a2 ni a2Server. **Nunca frena a a2**: sus candados van en otro archivo | Una lectura que coincide con el momento exacto en que a2 guarda puede salir incompleta o fallar. El ciclo siguiente (10 minutos) la corrige, y la pasada diaria lo revisa todo. La cuenta del servicio necesita leer la carpeta |

**Qué usar:** lo que diga `deploy\revisar-vm.ps1`:

- **a2Server corriendo y con clientes conectados** → modo Remoto. Es como ya trabaja a2.
- **Las PCs abren la carpeta compartida directamente** (lo que indica la configuración recibida) → modo Local.
  No hace falta encender a2Server solo para el middleware.

## 4. El driver ODBC de DBISAM

- Lo fabrica **Elevate Software** (elevatesoft.com, producto *DBISAM ODBC*). Es un solo driver que sirve para
  los dos modos; el modo se elige en la conexión. Hay versión de prueba, que exige registrarse en su sitio, y la
  licencia cuesta desde 269 USD (precios de su página en diciembre de 2026).
- Tiene que ser de la **versión 4** de DBISAM: es el formato de las tablas de a2. **Pregunte primero a
  a2Softway**: puede que ya tengan el driver o una licencia para este uso, y pueden confirmar la versión exacta.
- Es de **32 bits**: se configura con `C:\Windows\SysWOW64\odbcad32.exe` (el administrador de 64 bits no lo ve).
  Por eso el middleware lo usa a través del PowerShell de 32 bits de Windows (`scripts\odbc-leer.ps1`).
- Las tablas de a2 **no están cifradas** y usan la firma estándar de DBISAM (`DBISAM_SIG`), así que el driver
  estándar puede abrirlas.

## 5. El origen de datos (DSN) de solo lectura

1. Instale el driver ODBC de DBISAM en la VM.
2. Abra `C:\Windows\SysWOW64\odbcad32.exe` → **DSN de sistema** → **Agregar** → *DBISAM 4 ODBC Driver*.
   Nombre: `a2lectura`.
3. Según el modo:
   - **Local:** tipo de conexión *Local*; catálogo = la carpeta de datos (por ejemplo `D:\A2\A2SOFTWAY\EMPRE001\DATA`
     si la VM es el servidor, o `\\172.16.0.252\A2\A2SOFTWAY\EMPRE001\DATA` si no lo es).
   - **Remoto:** tipo *Remote*; IP `127.0.0.1`, puerto `12005`; el nombre de la base de datos en a2Server; el
     usuario; conexión cifrada con la `Encryption Password` de `a2Server.ini` (si no coincide, el servidor rechaza
     la conexión). El usuario y la base de datos se ven en la utilidad de administración del servidor DBISAM;
     si no los tiene, pídalos a a2Softway. **No use el usuario administrador de a2Server.**
4. Marque **solo lectura** (*Read-Only*).
5. En el `.env` del middleware: `A2_ODBC_CONEXION=DSN=a2lectura`. En modo Remoto, la clave puede ir en el `.env`
   (que solo leen el servicio y los administradores) en lugar del DSN: `DSN=a2lectura;UID=<usuario>;PWD=<clave>`.

La cadena equivalente sin DSN está en `.env.example`.

## 6. Qué hace el middleware para no afectar a a2

1. **Solo lectura en tres capas:** el driver abre la base con `ReadOnly=True`; el servicio se niega a arrancar si
   una consulta de `consultas\` no es un único `SELECT` (rechaza `INSERT`, `UPDATE`, `DELETE`, `DROP`,
   `SELECT … INTO` y demás); y en modo Local la cuenta del servicio solo tiene permiso de **lectura** sobre la
   carpeta de datos. Según el manual de DBISAM, si no puede escribir el archivo de candados trata la base como de
   solo lectura.
2. **Un solo lector**: una consulta a la vez, nunca en paralelo.
3. **Lecturas acotadas:** zonas y clientes se leen completos (unos miles de filas); facturas y cobros, solo
   desde hoy − 90 días, filtrando por la fecha (que tiene índice). Una vez al día (3:00 a. m., hora de Caracas)
   se hace la pasada completa.
4. **Primero la API:** si la API de E-Winet no responde o rechaza el JWT, el ciclo termina sin leer a2.
5. **Nada se escribe en las carpetas de a2:** el estado y los registros del middleware van en su propia carpeta;
   el SQL temporal, en `%TEMP%`. No se ejecuta ningún programa de a2.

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
- **Primeros días del mes:** la lectura cuesta casi lo mismo (ventana de fechas) y solo viajan los registros
  distintos. El límite real es la importación de la API, que procesa un lote a la vez. El registro del servicio
  deja, por ciclo y entidad, cuántos registros se leyeron, cuántos cambiaron y cuánto tardó (`ms`): mida el
  primer cierre de mes antes de ajustar `LOTE_REGISTROS` o `INTERVALO_MIN`.

## 8. Riesgos y cómo se cubren

| Riesgo | Cómo se cubre |
|---|---|
| Una consulta escribe en a2 | Driver `ReadOnly`, guardia de `SELECT` probada, cuenta con permiso de solo lectura (modo Local) |
| La lectura frena la facturación | Modo Local: no participa en los candados de a2. Modo Remoto: un lector, consultas por fecha con índice, pasada completa de madrugada |
| Lectura incompleta en modo Local mientras a2 guarda | El ciclo siguiente la corrige; la API vuelve a validar cada registro |
| a2Softway actualiza a2 y cambia una tabla | `node dist\diagnostico.js` lo muestra; esa entidad no se envía y queda en el registro |
| Corte de luz o reinicio de la VM | El estado se guarda en disco de forma atómica; el servicio arranca solo |
| Robo de credenciales | El JWT y la clave de a2Server solo están en el `.env` (lo leen el servicio y los administradores); el JWT se revoca desde la API; el registro oculta claves y tokens |
