# 03 · Instalación en la VM (Windows Server 2008 R2)

El middleware corre como servicio de Windows con **Node.js 12.22.12**, la última versión de Node que soporta
Windows Server 2008 R2 (de la 14 en adelante, Node se niega a arrancar en este sistema). Solo hace conexiones de
**salida** hacia la API por HTTPS: no necesita nginx, certificados ni puertos abiertos en la VM.

Todo se hace en la VM con una cuenta de **administrador**. Los comandos son de `cmd` o de PowerShell 2.0, que es
lo que trae Windows Server 2008 R2.

## Lo que hace falta

| Pieza | De dónde |
|---|---|
| Node.js 12.22.12, zip de 64 bits | `https://nodejs.org/dist/v12.22.12/node-v12.22.12-win-x64.zip` y `SHASUMS256.txt` de la misma carpeta. Descárguelos en otra PC y cópielos: el navegador de la VM es antiguo |
| NSSM 2.24 (convierte el programa en servicio) | `https://nssm.cc/release/nssm-2.24.zip` |
| Driver ODBC de DBISAM 4 | Elevate Software o a2Softway ([01](01-metodo-de-extraccion.md) §4) |
| El paquete del middleware | La carpeta `paquete`, que se arma con Docker en la PC de desarrollo ([02](02-documentacion-middleware.md) §3.3) |
| El JWT de ingesta | Lo emite la API ([02](02-documentacion-middleware.md) §3.1) |
| Solo en modo Remoto: usuario de a2Server, `Encryption Password` y nombre de la base de datos | Quien administra a2, o a2Softway |

Antes de descomprimir un zip copiado desde otra PC: clic derecho → **Propiedades** → **Desbloquear**. Si no, Windows
marca los archivos como descargados de internet.

## Paso 1 · Carpetas y hora

```bat
mkdir C:\ewinet\node
mkdir C:\ewinet\nssm
mkdir C:\ewinet\middleware-a2
w32tm /query /status
```

La hora de la VM tiene que ser la correcta (la API rechaza un JWT si el reloj está desfasado). Si `w32tm` muestra
un origen inválido o la hora está mal y la VM **no** es parte de un dominio:

```bat
w32tm /config /manualpeerlist:"time.windows.com" /syncfromflags:manual /update
w32tm /resync
```

No hace falta cambiar la zona horaria de Windows: el middleware calcula la hora de Caracas por su cuenta (UTC−4).

## Paso 2 · Copiar el paquete y revisar la VM

1. Copie el **contenido** de la carpeta `paquete` a `C:\ewinet\middleware-a2` (debe quedar
   `C:\ewinet\middleware-a2\dist\index.js`).
2. Ejecute la revisión. Solo lee: no cambia nada ni abre las tablas de a2.

```bat
cd C:\ewinet\middleware-a2
powershell -NoProfile -ExecutionPolicy Bypass -File deploy\revisar-vm.ps1 -Salida C:\ewinet\revision-vm.txt
```

Lo que debe mirar en el resultado:

| Sección | Qué dice | Qué hacer |
|---|---|---|
| 1. Sistema | Versión de Windows (debe ser 6.1, es decir, 2008 R2) y si ya hay Node | Si no es 6.1, avise antes de seguir |
| 2. Datos de a2 | En qué carpeta está `Scuentasxcobrar.dat`, qué rutas tiene registradas `sempresas.dat` y las carpetas compartidas | Anote la carpeta de datos: es el catálogo del DSN en modo Local |
| 3. Modo de trabajo | Si a2Server corre y tiene clientes, o si las PCs abren la carpeta compartida | Define el modo: Remoto o Local ([01](01-metodo-de-extraccion.md) §3). Si dice que a2Server corre sin clientes, repítalo en horario de oficina |
| 4. Driver ODBC | Si el driver de DBISAM está instalado | Si no, paso 5 |
| 5. Salida a la API | Si la VM llega al puerto 443 de `apicobranza.ewinet.com` | Si no, hay que abrir la salida en el firewall de la red. El middleware no usa proxy |
| 6. Firewall | Si los puertos de a2Server (12005/12006) están abiertos a cualquier origen | Si es así, limítelos a la red de la oficina |

`revision-vm.txt` no contiene datos de clientes: se puede compartir para pedir ayuda.

## Paso 3 · Node.js 12

1. Verifique el zip (el resultado debe coincidir con la línea de `node-v12.22.12-win-x64.zip` en `SHASUMS256.txt`):
   ```bat
   certutil -hashfile node-v12.22.12-win-x64.zip SHA256
   ```
2. Descomprímalo y copie el contenido de la carpeta `node-v12.22.12-win-x64` a `C:\ewinet\node`.
3. Compruebe:
   ```bat
   C:\ewinet\node\node.exe -v
   ```
   Debe decir `v12.22.12`. No hace falta agregarlo al PATH ni instalar npm: el paquete ya viene compilado.

## Paso 4 · NSSM

Descomprima `nssm-2.24.zip` y copie la carpeta `win64` a `C:\ewinet\nssm` (debe quedar
`C:\ewinet\nssm\win64\nssm.exe`).

## Paso 5 · Driver ODBC, DSN y permisos sobre los datos

1. Instale el driver ODBC de DBISAM 4.
2. Cree el DSN de sistema `a2lectura`, de **solo lectura**, con `C:\Windows\SysWOW64\odbcad32.exe` (el de 32 bits),
   en el modo que indicó el paso 2. Instrucciones: [01](01-metodo-de-extraccion.md) §5.
3. Elija la cuenta con que correrá el servicio:

| Caso | Cuenta | Permiso que necesita |
|---|---|---|
| Modo Remoto (a2Server en esta VM) | `LocalService` (la que usa el instalador por defecto) | Ninguno sobre los datos: lee a través de a2Server |
| Modo Local, datos **en esta VM** | `LocalService` | Lectura sobre la carpeta de datos (comando de abajo) |
| Modo Local, datos en **otro** servidor (`\\…\A2\…`) | Una cuenta propia, por ejemplo `DOMINIO\ewinet-lector`. Sin dominio: una cuenta local con el mismo nombre y la misma contraseña en los dos equipos | Lectura sobre el recurso compartido y la carpeta. `LocalService` no puede entrar a carpetas de la red |

Para `LocalService` con los datos en esta VM (cambie la ruta por la que mostró el paso 2):

```bat
icacls "D:\A2\A2SOFTWAY\EMPRE001\DATA" /grant *S-1-5-19:(OI)(CI)R
```

Dé **solo lectura** (`R`), nunca modificar: así, aunque algo fallara, Windows no permitiría escribir en los datos de
a2, y DBISAM trata la base como de solo lectura.

## Paso 6 · Configurar el `.env`

```bat
cd C:\ewinet\middleware-a2
copy .env.example .env
notepad .env
```

Complete al menos:

- `EWINET_JWT=` el token de ingesta (una sola línea, sin espacios).
- `A2_ODBC_CONEXION=DSN=a2lectura` (o la cadena completa de `.env.example`).

El resto de los valores por defecto sirven. El `.env` no se copia a ningún otro lado ni se sube al repositorio.

## Paso 7 · Diagnóstico (no envía nada)

```bat
cd C:\ewinet\middleware-a2
C:\ewinet\node\node.exe dist\diagnostico.js
```

Revisa, en orden: 1) la configuración, 2) la conexión de solo lectura a a2, 3) cada consulta (filas, registros que
no cumplen el contrato y segundos que tardó; facturas y cobros, de los últimos 7 días) y 4) el JWT contra la API.
Corrija hasta que no quede ningún `[FALLA]`.

- Los registros inválidos que aparezcan son datos de a2 que no cumplen el contrato (por ejemplo, un cliente sin
  RIF). No se envían; se corrigen en a2.
- Mire los segundos de cada consulta y pregunte si a2 se sintió lento mientras corría.
- El diagnóstico corre con **su** usuario de administrador. El servicio usará la cuenta del paso 5: si esa cuenta no
  tiene permiso, el error aparecerá en el registro del servicio (paso 9), no aquí.

## Paso 8 · Instalar el servicio

Con `LocalService`:

```bat
cd C:\ewinet\middleware-a2
powershell -NoProfile -ExecutionPolicy Bypass -File deploy\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Node C:\ewinet\node\node.exe -Nssm C:\ewinet\nssm\win64\nssm.exe
```

Con una cuenta propia, agregue `-Cuenta DOMINIO\ewinet-lector`: el script pide la contraseña sin mostrarla.

El script crea el servicio **Ewinet-MiddlewareA2**, que:

- arranca solo con Windows (inicio automático retrasado, después de la red y de a2Server) y se levanta si se cae;
- escribe su registro en `logs\servicio.log` y rota el archivo a los 20 MB;
- corre con la cuenta elegida, que solo puede modificar `logs\` y `estado\`;
- deja el `.env` legible solo para esa cuenta y para los administradores;
- al detenerlo, termina el lote que esté enviando (hasta 20 segundos).

## Paso 9 · Comprobar

```bat
sc query Ewinet-MiddlewareA2
type C:\ewinet\middleware-a2\logs\servicio.log
type C:\ewinet\middleware-a2\estado\resumen.json
```

- `sc query` debe decir `RUNNING`.
- En el registro deben aparecer «Middleware de a2 en línea (solo lectura)» y, al rato, «Ciclo de sincronización
  terminado» con `estado` `ok` o `parcial` (`parcial` = hubo registros inválidos; están listados en el registro).
- La primera vez envía todo; puede tardar varios minutos.
- En el panel de E-Winet deben aparecer los clientes y las facturas. Si la API rechaza el JWT, el panel lo avisa en la
  campana.
- Reinicie la VM una vez y compruebe que el servicio vuelve solo (tarda unos 2 minutos por el inicio retrasado).

## Mantenimiento

| Tarea | Cómo |
|---|---|
| Actualizar el middleware | Arme un paquete nuevo. En la VM: `C:\ewinet\nssm\win64\nssm.exe stop Ewinet-MiddlewareA2`, reemplace `dist\`, `consultas\`, `scripts\` y `deploy\` (no toque `.env`, `estado\` ni `logs\`) y `… nssm.exe start Ewinet-MiddlewareA2` |
| Renovar el JWT | Cambie `EWINET_JWT` en el `.env` y `C:\ewinet\nssm\win64\nssm.exe restart Ewinet-MiddlewareA2` |
| Activar una consulta pendiente | Muévala de `consultas\pendientes\` a `consultas\` y reinicie el servicio |
| a2Softway actualizó a2 | Corra `dist\diagnostico.js`. Si una consulta falla por una columna, compare el esquema actual con [05](05-esquema-tablas-a2.md) usando `scripts\extraer-esquema.ps1` (solo estructura, sin datos; se ejecuta con el PowerShell de `C:\Windows\SysWOW64\WindowsPowerShell\v1.0\`) |
| Quitar el servicio | `powershell -NoProfile -ExecutionPolicy Bypass -File deploy\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Nssm C:\ewinet\nssm\win64\nssm.exe -Quitar` |

`estado\` guarda qué se entregó. Si se pierde, el servicio vuelve a enviar todo una vez; no se duplica nada.

## Si algo no funciona

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| `node.exe` no abre o dice que no es una aplicación válida | Zip equivocado o Windows sin actualizaciones | Use el zip `win-x64` de la 12.22.12. Si persiste, instale el Service Pack 1 y las actualizaciones de Windows |
| «Configuración inválida» | Falta o sobra algo en el `.env` | El mensaje dice qué variable corregir |
| «Lectura ODBC fallida» con *data source name not found* | El DSN se creó con el administrador de 64 bits o como DSN de usuario | Créelo con `C:\Windows\SysWOW64\odbcad32.exe`, en la pestaña DSN de sistema |
| «Lectura ODBC fallida» al abrir una tabla (modo Local) | La cuenta no puede leer la carpeta de datos | Revise los permisos del paso 5 |
| «Lectura ODBC fallida» al conectar (modo Remoto) | a2Server no está corriendo, o el usuario o la `Encryption Password` no coinciden | Revise el servicio de a2Server y los datos del DSN |
| «La API rechazó el JWT» | Token vencido, revocado, mal copiado, o la hora de la VM está mal | Paso 1 (hora) y pida un token nuevo |
| «tiempo de espera agotado» o *ECONNRESET* hacia la API | No hay salida al 443 (firewall o proxy de la red) | Sección 5 de `revision-vm.txt` |
| Error de certificado (*unable to get local issuer certificate*) | La API cambió a una autoridad que Node 12 no conoce | Agregue el certificado raíz: `nssm set Ewinet-MiddlewareA2 AppEnvironmentExtra NODE_OPTIONS=--max-old-space-size=1536 NODE_EXTRA_CA_CERTS=C:\ewinet\raiz.pem` (repita `NODE_OPTIONS`: el comando reemplaza las variables anteriores) y reinicie el servicio |
| El servicio se reinicia una y otra vez | Error al arrancar | Lea `logs\servicio-error.log` |
| «Registros de a2 que no cumplen el contrato» | Datos incompletos en a2 | Se corrigen en a2; en el ciclo siguiente se envían |
