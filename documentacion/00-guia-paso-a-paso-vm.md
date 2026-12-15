# Guía paso a paso · Instalar y probar el middleware de a2 en la VM

Esta guía lleva de principio a fin la instalación del middleware de a2 en la VM donde está a2Softway: qué instalar,
a qué ruta apunta cada cosa y cómo comprobar que lee bien los datos, antes y después de dejarlo como servicio. Con
esta guía basta; los documentos 01 a 05 quedan como referencia.

**Qué hace el middleware:** cada 10 minutos lee los archivos de a2, detecta qué cambió y lo envía a la API de
E-Winet (`https://apicobranza.ewinet.com`). Solo **lee**: no escribe en a2, no abre puertos en la VM y no necesita
driver ODBC, licencias ni programas de a2.

**Tiempo:** alrededor de una hora, más unos minutos del primer envío.

## 0. El mapa: qué va en cada ruta

Tenga esta tabla a mano durante toda la instalación. Las rutas de `C:\ewinet` son las recomendadas; si usa otras,
cámbielas igual en todos los pasos.

| Qué | Ruta | Dónde se indica |
|---|---|---|
| Node.js 12.22.12 (el programa que ejecuta el middleware) | `C:\ewinet\node\node.exe` | En cada comando de prueba y en el parámetro `-Node` del instalador (paso 12) |
| NSSM (lo convierte en servicio de Windows) | `C:\ewinet\nssm\win64\nssm.exe` | Parámetro `-Nssm` del instalador |
| El middleware (el paquete) | `C:\ewinet\middleware-a2\`, con `dist\`, `deploy\`, `.env.example` y `package.json` adentro | Parámetro `-Carpeta` del instalador |
| La configuración | `C:\ewinet\middleware-a2\.env` | La crea usted en el paso 11 |
| **Los datos de a2** | La carpeta que tiene `Scuentasxcobrar.dat`, por ejemplo `D:\A2\A2SOFTWAY\EMPRE001\DATA`. La encuentra el paso 7 | `A2_DATOS_DIR` en el `.env` |
| La API de E-Winet | `https://apicobranza.ewinet.com` | `EWINET_API_URL` en el `.env` (ya viene puesta) |
| El JWT (la credencial ante la API) | Una línea de texto que le entregan (paso 3) | `EWINET_JWT` en el `.env` |
| Registro del servicio | `C:\ewinet\middleware-a2\logs\servicio.log` | Lo crea el instalador |
| Resultado del último ciclo | `C:\ewinet\middleware-a2\estado\resumen.json` | Lo crea el middleware |
| Resultado de la revisión de la VM | `C:\ewinet\revision-vm.txt` | Paso 7 |

El middleware solo necesita permiso de **lectura** sobre la carpeta de datos de a2. Todo lo que escribe queda dentro
de `C:\ewinet\middleware-a2\` (en `logs\` y `estado\`).

---

## Parte A · En su PC, antes de ir a la VM

### Paso 1 · Descargar lo que se instala en la VM

El navegador de Windows Server 2008 R2 es antiguo: descargue en su PC y lleve los archivos a la VM.

| Archivo | Enlace |
|---|---|
| Node.js 12.22.12, 64 bits | `https://nodejs.org/dist/v12.22.12/node-v12.22.12-win-x64.zip` |
| Sumas de verificación de Node | `https://nodejs.org/dist/v12.22.12/SHASUMS256.txt` |
| NSSM 2.24 | `https://nssm.cc/release/nssm-2.24.zip` |

- Use exactamente Node.js **12.22.12**: es la última versión que arranca en Windows Server 2008 R2.
- No hace falta nada más: ni driver ODBC, ni Python, ni .NET, ni nada de a2Softway.

### Paso 2 · Armar el paquete del middleware

En su PC, con Git y Docker Desktop abiertos, en PowerShell:

```powershell
git clone https://github.com/Vionest-Services/ewinet-middleware-a2.git
cd ewinet-middleware-a2
docker build -t ewinet-middleware-a2-pruebas .
docker run --rm ewinet-middleware-a2-pruebas
docker run --rm -v "${PWD}\paquete:/app/paquete" ewinet-middleware-a2-pruebas npm run paquete
```

1. `docker build` compila con Node 12, la misma versión de la VM. Si algo no fuera compatible, falla aquí.
2. El primer `docker run` corre las pruebas automáticas: debe terminar con `passing` y sin ningún `failing`.
3. El segundo deja la carpeta **`paquete`** con 21 archivos: `dist\` (el programa ya compilado), `deploy\` (los dos
   scripts de PowerShell), `.env.example` y `package.json`.

**Opcional:** si tiene una copia de la carpeta de datos de a2, pruebe el lector contra ella antes de ir a la VM. La
copia se monta de solo lectura y la prueba solo compara cantidades:

```powershell
$copia = "C:\ruta\de\la\copia\a2Softway\Empre001\Data"
Test-Path "$copia\Scuentasxcobrar.dat"
docker run --rm -v "${copia}:/a2:ro" -e A2_COPIA_DIR=/a2 ewinet-middleware-a2-pruebas
```

- En `$copia` ponga la carpeta que tiene `Scuentasxcobrar.dat`. Cópiela de la barra de direcciones del Explorador
  en vez de escribirla, y entre comillas (la ruta puede tener espacios).
- `Test-Path` debe decir `True` antes de seguir. Si la ruta tiene un error (por ejemplo, `Empres001` en vez de
  `Empre001`), Docker no avisa: crea en su PC una carpeta vacía con ese nombre y monta esa. La prueba lo detecta y
  dice «no tiene los datos de a2»; la carpeta vacía que quedó se puede borrar.
- Resultado esperado: todas las pruebas en `passing`, incluidas las cuatro de «copia real de a2», y una línea con las
  cantidades leídas por consulta.

### Paso 3 · Conseguir el JWT

El JWT es la credencial con que el middleware se identifica ante la API. Lo emite quien administra la API, en la
carpeta `backend` del repositorio de la API:

```bash
npm run a2:jwt -- --emitir=ingesta --dias=90
```

- Se puede emitir en el servidor de la API o en cualquier copia de `backend` con las dependencias de desarrollo
  instaladas y, en su `.env`, la **misma** `A2_MIDDLEWARE_JWT_PRIVATE_KEY` que usa la API en producción.
- Si la API todavía no tiene esa clave: `npm run a2:jwt -- --generar-claves`, se agrega la línea que imprime al
  `.env` de la API y se reinicia la API. Eso se hace una sola vez.
- El comando muestra el token **una sola vez**, junto con su fecha de vencimiento y su `jti`. Anote los dos: el
  `jti` sirve para revocar el token si se filtra.
- Lleve el token a la VM por un medio seguro (por ejemplo, un archivo de texto en una memoria USB, que borra al
  terminar). Nunca por correo ni por WhatsApp.

### Paso 4 · Llevar todo a la VM

Copie a la VM, por ejemplo a `C:\ewinet\descargas`:

- la carpeta `paquete`;
- `node-v12.22.12-win-x64.zip` y `SHASUMS256.txt`;
- `nssm-2.24.zip`;
- el token.

---

## Parte B · En la VM: instalar

Todo se hace con una cuenta de **administrador**. Abra `cmd`: menú Inicio → escriba `cmd` → clic derecho en
**cmd.exe** → **Ejecutar como administrador**.

### Paso 5 · Desbloquear los zip

Windows marca como peligrosos los archivos que vienen de otra PC. Antes de descomprimir cada zip: clic derecho →
**Propiedades** → botón **Desbloquear** (abajo, si aparece) → **Aceptar**.

### Paso 6 · Carpetas, paquete y hora

```bat
mkdir C:\ewinet\node
mkdir C:\ewinet\nssm
mkdir C:\ewinet\middleware-a2
```

1. Copie el **contenido** de la carpeta `paquete` dentro de `C:\ewinet\middleware-a2`. Compruebe que quedó bien:
   ```bat
   dir C:\ewinet\middleware-a2\dist\index.js
   ```
   Si dice «No se encuentra el archivo», copió la carpeta `paquete` entera en vez de su contenido: mueva lo que hay
   dentro de `C:\ewinet\middleware-a2\paquete\` un nivel más arriba.
2. Revise la hora de la VM (la API rechaza el JWT si el reloj está desfasado):
   ```bat
   w32tm /query /status
   time /t
   ```
   Si la hora está mal y la VM **no** es parte de un dominio:
   ```bat
   w32tm /config /manualpeerlist:"time.windows.com" /syncfromflags:manual /update
   w32tm /resync
   ```
   No cambie la zona horaria de Windows: el middleware calcula la hora de Caracas por su cuenta.

### Paso 7 · Revisar la VM y encontrar los datos de a2

```bat
cd C:\ewinet\middleware-a2
powershell -NoProfile -ExecutionPolicy Bypass -File deploy\revisar-vm.ps1 -Salida C:\ewinet\revision-vm.txt
```

La revisión **solo lee**: no cambia nada, no ejecuta programas de a2 y de las tablas de a2 solo lee el encabezado.
Tarda unos minutos porque busca en todos los discos. Al terminar, abra `C:\ewinet\revision-vm.txt` y mire:

| Sección | Qué buscar | Qué hacer |
|---|---|---|
| 1. Sistema | La versión de Windows: debe ser **6.1** (2008 R2) | Si no es 6.1, avise antes de seguir |
| 2. Datos de a2 | La línea `[OK] Datos de a2: <carpeta>` | **Esa carpeta es su `A2_DATOS_DIR`.** Anótela tal cual |
| 3. Modo de trabajo | Si a2Server está corriendo o si las PCs abren la carpeta compartida | Solo informativo: el middleware lee igual en los dos casos |
| 4. Lectura de las tablas | Una línea `[OK]` por tabla, con registros y tamaño | Todas deben salir `[OK]`. Si alguna dice «no es una tabla DBISAM 4 sin cifrar», avise antes de seguir |
| 5. Salida a la API | «La VM llega al puerto 443 de la API» | Si no llega, pida que abran la salida a `apicobranza.ewinet.com:443` en el firewall de la red |
| 6. Firewall | Si los puertos de a2Server (12005 y 12006) están abiertos a cualquiera | Si es así, conviene limitarlos a la red de la oficina (no afecta al middleware) |

**Si la sección 2 dice que no hay `Scuentasxcobrar.dat` en esta VM**, los datos están en otro servidor:

1. En la misma sección, busque las líneas `carpeta de datos registrada: \\servidor\...\Data`: esa es la ruta.
2. Repita la revisión indicándola, para comprobar que se puede leer:
   ```bat
   powershell -NoProfile -ExecutionPolicy Bypass -File deploy\revisar-vm.ps1 -Datos "\\servidor\recurso\...\Data" -Salida C:\ewinet\revision-vm.txt
   ```
3. En ese caso el servicio necesita una cuenta de Windows con permiso de lectura en ese servidor (paso 10).

Cómo reconocer la carpeta de datos correcta: tiene muchos archivos `.dat`, `.blb` e `.idx`, entre ellos
`Scuentasxcobrar.dat`, `Sclientes.dat`, `Sclientes.blb` y `Szonas.dat`. Si a2 tiene varias empresas, use la de la
empresa de E-Winet (normalmente `Empre001`).

`revision-vm.txt` no contiene datos de clientes: se puede compartir para pedir ayuda.

### Paso 8 · Instalar Node.js 12

1. Verifique que el zip no está dañado:
   ```bat
   cd C:\ewinet\descargas
   certutil -hashfile node-v12.22.12-win-x64.zip SHA256
   ```
   Abra `SHASUMS256.txt` con el Bloc de notas: la línea de `node-v12.22.12-win-x64.zip` debe tener el mismo código
   (sin importar mayúsculas ni espacios).
2. Descomprima el zip. Copie el **contenido** de la carpeta `node-v12.22.12-win-x64` en `C:\ewinet\node`.
3. Compruebe:
   ```bat
   C:\ewinet\node\node.exe -v
   ```
   Debe decir `v12.22.12`. No hace falta agregarlo al PATH ni instalar npm.

### Paso 9 · Instalar NSSM

Descomprima `nssm-2.24.zip` y copie su carpeta `win64` dentro de `C:\ewinet\nssm`. Compruebe:

```bat
dir C:\ewinet\nssm\win64\nssm.exe
```

### Paso 10 · Dar permiso de lectura sobre los datos de a2

El servicio corre con una cuenta de Windows sin privilegios. Elija cuál:

| Dónde están los datos (paso 7) | Cuenta del servicio | Qué permiso dar |
|---|---|---|
| **En esta VM** | `LocalService` (la que usa el instalador si no se indica otra) | Lectura sobre la carpeta de datos, con el comando de abajo |
| En **otro servidor** (`\\servidor\...`) | Una cuenta propia, por ejemplo `DOMINIO\ewinet-lector`. Sin dominio: una cuenta local con el mismo nombre y la misma contraseña en los dos equipos | Lectura sobre la carpeta compartida y sobre la carpeta de datos (lo hace quien administra ese servidor) |

Para `LocalService`, con la carpeta que anotó en el paso 7:

```bat
icacls "D:\A2\A2SOFTWAY\EMPRE001\DATA" /grant *S-1-5-19:(OI)(CI)R
```

- `*S-1-5-19` es `LocalService` escrito de forma que funciona con Windows en cualquier idioma.
- Dé **solo lectura** (`R`), nunca modificar: así, aunque algo fallara, Windows no dejaría escribir en los datos de
  a2.
- Para comprobarlo: `icacls "D:\A2\A2SOFTWAY\EMPRE001\DATA"` debe mostrar una línea con `SERVICIO LOCAL` (o
  `LOCAL SERVICE`) y `(R)`.

### Paso 11 · Configurar el `.env`

```bat
cd C:\ewinet\middleware-a2
copy .env.example .env
notepad .env
```

Solo hay que cambiar **dos líneas**:

```ini
EWINET_JWT=eyJhbGciOiJFZERTQSIs...todo el token en una sola línea...
A2_DATOS_DIR=D:\A2\A2SOFTWAY\EMPRE001\DATA
```

- `EWINET_JWT`: el token del paso 3, completo, en una sola línea y sin espacios.
- `A2_DATOS_DIR`: la carpeta del paso 7. Sirve también una ruta de red (`\\servidor\recurso\...\Data`). No hacen
  falta comillas aunque la ruta tenga espacios.
- Guarde con **Archivo → Guardar** y cierre el Bloc de notas.

El resto ya viene con los valores correctos. Para qué sirve cada uno:

| Variable | Qué es | ¿Cambiarla? |
|---|---|---|
| `EWINET_API_URL` | Dirección de la API de E-Winet | No |
| `EWINET_JWT` | La credencial | **Sí** (paso 3) |
| `A2_DB_MOTOR` | `dbisam`: leer los archivos de a2 | No |
| `A2_DATOS_DIR` | Carpeta de datos de a2 | **Sí** (paso 7) |
| `ENTIDADES` | Qué se envía: `zonas,clientes,facturas,cobros` | No, por ahora. `planes`, `contratos` y `tasas` esperan a que se complete lo que falta en a2 |
| `INTERVALO_MIN` | Cada cuántos minutos revisa a2 | No (10) |
| `VENTANA_DIAS` | Facturas y cobros se revisan desde hoy menos N días | No (90) |
| `REENVIO_COMPLETO_HORA` | Hora de Caracas en que reenvía todo una vez al día | No (3 de la mañana) |
| `LOTE_REGISTROS` · `LOTE_MAX_MB` | Tamaño de cada envío | No |
| `ESTADO_DIR` | Dónde guarda lo ya entregado | No |

El `.env` tiene la credencial: no lo copie a otro lado ni lo suba al repositorio. Si una línea empieza con `#`, es
un comentario y no cuenta.

---

## Parte C · Pruebas de obtención de datos

Haga estas pruebas **antes** de instalar el servicio. Las pruebas 1 a 3 **no envían nada** a la API; la 4 hace el
primer envío real. Todas se corren desde `cmd` como administrador, en la carpeta del middleware:

```bat
cd C:\ewinet\middleware-a2
```

### Prueba 1 · ¿El middleware ve las tablas de a2?

```bat
C:\ewinet\node\node.exe dist\esquema.js Szonas Sclientes Scuentasxcobrar
```

Por cada tabla muestra un bloque como este (solo estructura, nunca datos de clientes):

```text
## Szonas

0.0 MB · 7 campos · 18 registros · marca de cambio 0a1b2c3d4e5f6a7b

| # | Campo | Tipo |
|---|---|---|
| 1 | FZ_CODIGO | Texto(20) |
| 2 | FZ_DESCRIPCION | Texto(40) |
...
```

- Las tres tablas deben salir con **registros** mayor que cero.
- Si sale «No se pudo leer: …», vea «Si algo falla», al final.
- Para probar una carpeta antes de ponerla en el `.env`:
  `C:\ewinet\node\node.exe dist\esquema.js --carpeta="D:\otra\ruta\Data" Szonas`
- Esta prueba no necesita el JWT: si todavía no lo tiene, puede hacerla igual.

### Prueba 2 · Diagnóstico completo (no envía datos)

```bat
C:\ewinet\node\node.exe dist\diagnostico.js
```

Revisa todo en cuatro partes. Un resultado normal se ve así (los números son de ejemplo):

```text
1) Configuración (Node v12.22.12)
  [OK]    motor dbisam · datos D:\A2\A2SOFTWAY\EMPRE001\DATA · API https://apicobranza.ewinet.com · intervalo 10 min
  [OK]    entidades: zonas, clientes, facturas, cobros

2) Tablas de a2 (solo lectura)
  [OK]    Szonas: 18 registros · 0 MB
  [OK]    Sclientes: 2600 registros · 3.1 MB
  ...

3) Consultas (últimos 7 días para facturas y cobros)
  [--]    planes: no está en ENTIDADES (no se sincroniza)
  [OK]    zonas: 18 filas · 0 inválidas (0.1 s)
  [FALLA] clientes: 2598 filas · 4 inválidas (2.4 s) (ej.: <código> → <motivo>)
  [OK]    facturas: 150 filas · 0 inválidas (6.0 s)
  [OK]    facturas_renglones: 160 filas (5.8 s)
  [OK]    cobros: 140 filas · 0 inválidas (4.2 s)

4) API de E-Winet
  [OK]    JWT aceptado · lote máximo 5000 registros / 5 MB
```

Cómo leerlo:

| Parte | Qué comprueba | Si sale `[FALLA]` |
|---|---|---|
| 1) Configuración | Que el `.env` está completo y es válido | El mensaje dice qué variable corregir (paso 11) |
| 2) Tablas de a2 | Que puede abrir cada tabla que usa, en solo lectura | Revise `A2_DATOS_DIR` y los permisos (pasos 7 y 10) |
| 3) Consultas | Cuántos registros sacaría de a2 por cada entidad y cuántos no cumplen las reglas de la plataforma. Facturas y cobros, solo de los últimos 7 días | Si dice «inválidas», **no es una falla del middleware**: son datos incompletos en a2 (por ejemplo, un cliente sin RIF). Esos registros no se envían hasta que se corrijan en a2; el resto sí. Cualquier otro mensaje sí hay que resolverlo |
| 4) API de E-Winet | Que la VM llega a la API y que el JWT es válido | «rechazó el JWT»: token mal copiado, vencido o revocado, o la hora de la VM está mal (pasos 3 y 6). Sin respuesta: salida a internet (sección 5 de la revisión) |

Para tener una referencia: en la copia de a2 de diciembre de 2026 salieron 18 zonas y 2.598 clientes, 4 de ellos
inválidos por no tener RIF. En la VM los números pueden ser algo mayores, porque a2 sigue en uso.

Importante: el diagnóstico corre con **su** usuario de administrador. El servicio usará la cuenta del paso 10; si esa
cuenta no tiene permiso, el error aparecerá en el registro del servicio (paso 13), no aquí.

### Prueba 3 · ¿a2 marca sus cambios? (con a2 en uso)

El lector se apoya en una marca que a2 actualiza cada vez que guarda: así sabe si una tabla cambió mientras la leía.
Compruébelo una vez, en horario de oficina:

```bat
C:\ewinet\node\node.exe dist\esquema.js Scuentasxcobrar | find "marca"
```

1. Anote el código que sale después de «marca de cambio».
2. Pida que alguien registre una factura o un cobro en a2.
3. Repita el comando: el código debe ser **distinto**.

Si no cambia, avise: el middleware sigue funcionando (el ciclo siguiente corrige cualquier lectura incompleta),
pero hay que revisarlo.

### Prueba 4 · Primer envío, en primer plano

Esta es la primera prueba que **envía datos** a la API. Corre el middleware en la ventana, igual que lo hará el
servicio, para ver el primer envío completo:

```bat
C:\ewinet\node\node.exe dist\index.js
```

Va mostrando una línea por evento (en formato JSON). En orden, debe ver:

1. `Middleware de a2 en línea (solo lectura)`, con la carpeta de datos y las entidades.
2. `Ciclo de sincronización iniciado`, con `"completo":true`: la primera vez envía todo.
3. Quizás `Registros de a2 que no cumplen el contrato…`: son los inválidos de la prueba 2, con un ejemplo de cada
   uno.
4. `Ciclo de sincronización terminado`, con el `estado` y, por cada entidad, cuántos registros `leidos`,
   `enviados`, `rechazados` e `invalidos`. La primera vez puede tardar varios minutos.

El `estado` final dice cómo salió:

| `estado` | Significa |
|---|---|
| `ok` | Todo enviado y aceptado |
| `parcial` | Se envió todo lo válido, pero hubo registros inválidos o rechazados (están en las líneas anteriores) |
| `sin_cambios` | No había nada nuevo que enviar |
| `error` | El ciclo se detuvo; el motivo está en la línea anterior. Se reintenta en el ciclo siguiente |

Cuando aparezca `Ciclo de sincronización terminado`, detenga el programa con **Ctrl+C**: dirá `Cerrando: se termina
el lote en vuelo y se guarda el estado`. No lo deje corriendo cuando instale el servicio: serían dos copias
enviando lo mismo.

### Prueba 5 · Comprobar en el panel que los datos llegaron

Es la prueba definitiva. Entre al panel de E-Winet (`https://admincobranza.ewinet.com`):

1. Arriba debe decir **«Datos de a2 actualizados hace … »** con unos pocos minutos. Si dice «Aún no han llegado
   datos de a2», no llegó ningún lote: revise el final de la prueba 4.
2. En **Clientes**, la cantidad debe parecerse a la de la prueba 2 (menos los inválidos).
3. Elija en a2 tres facturas recientes y anote número, cliente, total y saldo. Búsquelas en **Facturas** del
   panel: deben estar, con el mismo total y el mismo saldo (en dólares).
4. Revise la campana del panel: si la API rechazó el JWT, lo avisa ahí.

---

## Parte D · Dejarlo como servicio de Windows

### Paso 12 · Instalar el servicio

Con `LocalService` (datos en esta VM):

```bat
cd C:\ewinet\middleware-a2
powershell -NoProfile -ExecutionPolicy Bypass -File deploy\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Node C:\ewinet\node\node.exe -Nssm C:\ewinet\nssm\win64\nssm.exe
```

Con una cuenta propia (datos en otro servidor), agregue al final `-Cuenta DOMINIO\ewinet-lector`. El script pide la
contraseña sin mostrarla.

El script crea el servicio **Ewinet-MiddlewareA2**, que:

- arranca solo con Windows (con inicio retrasado, después de la red y de a2Server) y se levanta solo si se cae;
- escribe su registro en `logs\servicio.log` y lo rota a los 20 MB;
- corre con la cuenta elegida, que solo puede modificar `logs\` y `estado\`;
- deja el `.env` legible solo para esa cuenta y para los administradores;
- al detenerlo, termina el envío que esté haciendo (hasta 20 segundos).

Si el script avisa que no encuentra `Scuentasxcobrar.dat` o que los datos están en la red sin `-Cuenta`, corrija
antes de seguir (pasos 7, 10 y 11).

### Paso 13 · Comprobar el servicio

```bat
sc query Ewinet-MiddlewareA2
type C:\ewinet\middleware-a2\logs\servicio.log
type C:\ewinet\middleware-a2\estado\resumen.json
```

- `sc query` debe decir `RUNNING`.
- En `servicio.log` deben aparecer las mismas líneas de la prueba 4. Si en la prueba 4 todo salió bien y aquí hay un
  error de permiso (`EACCES`, `EPERM`) o «No existe la tabla», la cuenta del servicio no puede leer la carpeta de
  datos: vuelva al paso 10.
- `resumen.json` dice cómo va (las horas están en UTC: a la hora de Caracas réstele 4):

| Campo | Qué dice |
|---|---|
| `ultimoCiclo.estado` | `ok`, `parcial`, `sin_cambios` o `error` (tabla de la prueba 4) |
| `ultimoCiclo.entidades` | Por entidad: `leidos`, `cambios`, `enviados`, `rechazados`, `invalidos` |
| `proximoCiclo` | Cuándo será la próxima revisión |
| `registrosConocidos` | Cuántos registros de cada entidad ya se entregaron a la API |
| `jwtVenceEn` | Cuándo vence el JWT |

Después:

1. **Prueba en vivo:** registre (o pida que registren) un cobro de una factura en a2. A los 10 minutos, como máximo,
   el saldo de esa factura debe haber bajado en el panel.
2. **Reinicio:** reinicie la VM una vez y compruebe con `sc query Ewinet-MiddlewareA2` que el servicio vuelve solo
   (tarda unos 2 minutos por el inicio retrasado).
3. Borre el archivo con el token que trajo a la VM (paso 4).

---

## Parte E · Día a día

| Tarea | Cómo |
|---|---|
| Saber si funciona | En el panel: «Datos de a2 actualizados hace …» (en ámbar si no están al día). En la VM: `estado\resumen.json` |
| Renovar el JWT (antes de que venza; el registro avisa 14 días antes) | Pida uno nuevo (paso 3), cámbielo en `EWINET_JWT` del `.env` y reinicie: `C:\ewinet\nssm\win64\nssm.exe restart Ewinet-MiddlewareA2` |
| Actualizar el middleware | Arme un paquete nuevo (paso 2). En la VM: `C:\ewinet\nssm\win64\nssm.exe stop Ewinet-MiddlewareA2`, reemplace `dist\` y `deploy\` (no toque `.env`, `estado\` ni `logs\`) y `C:\ewinet\nssm\win64\nssm.exe start Ewinet-MiddlewareA2` |
| Activar `planes`, `contratos` o `tasas` | Cuando se resuelva lo que falta en a2: agréguela a `ENTIDADES` en el `.env` y reinicie el servicio |
| Reparar u optimizar tablas desde a2 | Detenga el servicio mientras tanto (`C:\ewinet\nssm\win64\nssm.exe stop Ewinet-MiddlewareA2`) y arránquelo al terminar (`… start Ewinet-MiddlewareA2`); si no, a2 puede decir que una tabla está en uso |
| a2Softway actualizó a2 | Corra `dist\diagnostico.js` (prueba 2). Si falla por un campo o por la firma de una tabla, avise |
| Quitar el servicio | `powershell -NoProfile -ExecutionPolicy Bypass -File deploy\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Nssm C:\ewinet\nssm\win64\nssm.exe -Quitar` |

`estado\` guarda qué se entregó. Si se borra, el servicio vuelve a enviar todo una vez; no se duplica nada.

## Si algo falla

| Mensaje o síntoma | Causa probable | Qué hacer |
|---|---|---|
| `node.exe` no abre o «no es una aplicación Win32 válida» | Zip equivocado o Windows sin actualizaciones | Use el zip `win-x64` de la 12.22.12. Si sigue, instale el Service Pack 1 y las actualizaciones de Windows |
| «Configuración inválida» o `EWINET_JWT: falta…` | Falta o sobra algo en el `.env` | El mensaje dice qué variable corregir (paso 11) |
| «No existe la tabla …» o `ENOENT` | `A2_DATOS_DIR` no es la carpeta de datos, o la cuenta no ve esa carpeta de red | Corrija la ruta (paso 7) o use una cuenta con acceso (paso 10) |
| `EACCES` o `EPERM` | La cuenta no puede leer la carpeta de datos | Permisos del paso 10 |
| `EBUSY` | a2 tiene la tabla abierta en exclusiva (reparar u optimizar) | Nada: se reintenta en el ciclo siguiente |
| «a2 la modificó durante 5 lecturas seguidas» | a2 guardaba sin parar en esa tabla | Nada: se reintenta en el ciclo siguiente. Si pasa en todos los ciclos, avise |
| «no tiene el campo …» o «no es una tabla DBISAM 4 sin cifrar» | a2Softway cambió las tablas o la versión de a2 | Avise antes de seguir |
| «La API rechazó el JWT» | Token vencido, revocado o mal copiado, o la hora de la VM está mal | Paso 6 (hora) y pida un token nuevo (paso 3) |
| «tiempo de espera agotado» o `ECONNRESET` | La VM no sale al puerto 443 | Sección 5 de `revision-vm.txt`; firewall o proxy de la red |
| Error de certificado (`unable to get local issuer certificate`) | La API cambió a una autoridad que Node 12 no conoce | Avise: se resuelve agregando el certificado raíz (documento 03, «Si algo no funciona») |
| El servicio se reinicia una y otra vez | Error al arrancar | Lea `logs\servicio-error.log` |
| «Registros de a2 que no cumplen el contrato» | Datos incompletos en a2 | Se corrigen en a2; en el ciclo siguiente se envían |

## Lista de verificación

- [ ] Las pruebas automáticas pasan y la carpeta `paquete` tiene 21 archivos (paso 2).
- [ ] Hay un JWT vigente, con su `jti` y su vencimiento anotados (paso 3).
- [ ] `revision-vm.txt` tiene la carpeta de datos y todas las tablas en `[OK]` (paso 7).
- [ ] `C:\ewinet\node\node.exe -v` dice `v12.22.12` (paso 8).
- [ ] La cuenta del servicio tiene **solo lectura** sobre la carpeta de datos (paso 10).
- [ ] El `.env` tiene `EWINET_JWT` y `A2_DATOS_DIR` (paso 11).
- [ ] La prueba 2 no tiene `[FALLA]` salvo registros inválidos de a2.
- [ ] La marca de cambio cambia cuando a2 guarda (prueba 3).
- [ ] El primer envío terminó en `ok` o `parcial` y los datos se ven en el panel (pruebas 4 y 5).
- [ ] El servicio está en `RUNNING` y vuelve solo después de reiniciar la VM (paso 13).
- [ ] Se borró la copia del token que se llevó a la VM.

Más detalle: [01 · Cómo se leen los datos de a2](01-metodo-de-extraccion.md) ·
[02 · Middleware](02-documentacion-middleware.md) · [03 · Instalación (referencia)](03-instalacion-windows-2008r2.md) ·
[04 · Hallazgos en los archivos de a2](04-hallazgos-a2.md) · [05 · Esquema de las tablas](05-esquema-tablas-a2.md).
