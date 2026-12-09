# 03 · Despliegue del middleware en la VM Windows con nginx

Guía paso a paso, para ejecutar **en la máquina virtual de a2** (Windows). Orden: preparar → instalar →
configurar → probar → publicar con nginx → abrir puertos → verificar.

> **Dos modos. Decida antes de empezar.**
> - **Modo A · solo salida (el más seguro).** El middleware *envía* datos a la API y nada entra a la VM.
>   No se abre **ningún** puerto de entrada ni se necesita nginx. Pierde únicamente la orden «sincroniza ya»
>   desde la API (igual sincroniza cada 10 min). **Si no hay necesidad, quédese aquí**: salte los pasos 8 y 10 (del 9, haga solo la verificación de puertos).
> - **Modo B · con nginx (esta guía completa).** Además de enviar, la API puede llamar al middleware
>   (`/v1/sincronizar`, `/v1/estado`) por HTTPS 443, restringido a la IP del VPS.

## Puertos (resumen)

| Dirección | Puerto | Hacia / desde | Modo | Para qué |
|---|---|---|---|---|
| **Entrada** | **443/TCP** | **solo** desde `190.111.120.55` (VPS de E-Winet) | B | nginx (HTTPS) → middleware |
| Entrada | 80/TCP | Internet, **solo mientras** se emite/renueva el certificado | B | Validación de Let's Encrypt (HTTP-01) y redirección a https |
| **Salida** | **443/TCP** | `apicobranza.ewinet.com` (190.111.120.55) | A y B | El middleware envía los lotes y consulta `/estado` |
| Salida | 53/UDP+TCP | DNS | A y B | Resolver `apicobranza.ewinet.com` |
| Salida | 123/UDP | NTP (`time.windows.com`, `pool.ntp.org`) | A y B | **Hora exacta: los JWT dependen del reloj** |
| Salida | 80/TCP y 443/TCP | Internet | solo instalación | Descargar Node.js, paquetes npm, nginx, win-acme |
| **Local** | 4100/TCP | `127.0.0.1` | A y B | El servicio Node. **No se abre en el firewall** |
| **Local** | 12005/TCP | `127.0.0.1` (y la red local solo si otras PC usan a2) | A y B | Servidor DBISAM de a2 (`a2Server.exe`); el middleware se conecta aquí. **Nunca abierto a internet** |
| **Local** | 12006/TCP | `127.0.0.1` (utilidad de administración) | A y B | Administración del servidor de a2. **No se abre** |
| **Local** | 1433 / 3050 / 5432 / 3306 | `127.0.0.1` | A y B | Otros motores (si a2 no fuera DBISAM). **No deben estar abiertos a la red** |
| Salida | 80/TCP | `app.a2softway.com.ve` | — | Lo usa **a2** (no el middleware) para validar su licencia: no lo bloquee |

Si el proveedor de la VM o el router hace *NAT*, el reenvío del 443 (y temporalmente el 80) hacia la VM lo
solicita usted al proveedor, igual que ya lo hizo con el VPS. El filtro por IP se aplica **dos veces**: en el
Firewall de Windows y en nginx.

---

## Paso 1 · Preparar la VM

PowerShell **como administrador**:

```powershell
# Zona horaria de Venezuela y hora sincronizada (imprescindible para los JWT)
Set-TimeZone -Id "Venezuela Standard Time"
Set-Service w32time -StartupType Automatic
Start-Service w32time
w32tm /config /manualpeerlist:"time.windows.com pool.ntp.org" /syncfromflags:manual /reliable:yes /update
w32tm /resync /force
w32tm /query /status        # compruebe "Origen" y que la hora coincide con la real (tolerancia ±30 s)

# Carpetas
New-Item -ItemType Directory -Force C:\ewinet\middleware-a2, C:\nginx | Out-Null
```

Compruebe la salida hacia la API (debe decir `TcpTestSucceeded : True`):

```powershell
Test-NetConnection apicobranza.ewinet.com -Port 443
```

## Paso 2 · Instalar Node.js

1. Descargue el instalador **Node.js LTS (≥ 22)** de <https://nodejs.org> y verifique su suma SHA-256 con la
   publicada en el sitio (`Get-FileHash .\node-*.msi -Algorithm SHA256`).
2. Instale con las opciones por defecto (agrega `node` al PATH).
3. Compruebe en una consola **nueva**: `node -v` (≥ v22) y `npm -v`.

> Node 22 requiere Windows 10 / Windows Server 2016 o más nuevo. Si la VM es anterior, avíseme antes de seguir:
> hay que ajustar la versión de Node y las dependencias.

## Paso 3 · Copiar el proyecto

La carpeta es `middleware-a2/` del repositorio. Cópiela **sin** `node_modules`, `.env`, `estado` ni `logs` a
`C:\ewinet\middleware-a2` (zip por canal seguro, carpeta compartida o USB). Luego, en la VM:

```powershell
cd C:\ewinet\middleware-a2
npm ci                 # instala dependencias (necesita internet)
npm run build          # genera dist\
npm test               # opcional: pruebas automáticas; no necesitan la base de a2
```

## Paso 4 · Usuario de solo lectura en la base de datos

Siga `01-metodo-de-extraccion.md`, pasos 1 y 2 (identificar el motor, crear el usuario `mw_ewinet_lectura`
solo con `SELECT` y comprobar que no puede escribir). Compruebe que la base **escucha solo en local** o que su
puerto está bloqueado en el firewall (el script del paso 9 lo verifica).

## Paso 5 · Configurar `.env`

```powershell
cd C:\ewinet\middleware-a2
Copy-Item .env.example .env
notepad .env
```

Complete como mínimo: `EWINET_JWT`, `A2_JWT_PUBLIC_KEY` (ambos los entrega quien administra la API, ver
`02-…md` §3.1) y la conexión a la base: con DBISAM, `A2_DB_MOTOR=odbc` y `A2_ODBC_CONEXION=DSN=a2lectura`
(antes cree ese DSN **de sistema, de 32 bits**, en solo lectura, con `C:\Windows\SysWOW64\odbcad32.exe`: ver
`01-…md` §0-bis; el PowerShell de 32 bits ya viene con Windows y no hay que instalar nada más). En su caso el DSN
es **remoto contra el servidor de a2** (`127.0.0.1`, puerto `12005`), con el catálogo, un usuario de solo lectura y
la conexión cifrada (`05-…md` §6). Con otro motor: `A2_DB_MOTOR`, `A2_DB_NOMBRE`, `A2_DB_USUARIO`,
`A2_DB_PASSWORD`. El 12005 **no se abre a internet**; si otras PC de la oficina usan a2, solo a la red local
(ver la tabla de puertos). Pegue cada valor en **una sola línea**, sin comillas. Después restrinja el archivo (lo repite el script del paso 7, pero conviene ya):

```powershell
icacls .\.env /inheritance:r /grant:r "BUILTIN\Administrators:F" | Out-Null
```

## Paso 6 · Consultas y prueba de conexión (todavía sin enviar nada)

1. Copie a `consultas\` los borradores de `consultas\a2-dbisam\*.sql`, que ya usan las tablas reales de a2 (lea la
   cabecera de cada uno). **No copie** `planes.sql` ni `contratos.sql` mientras sigan bloqueados, ni `tasas.sql`
   hasta que E-Winet decida si la tasa de a2 debe reemplazar a la del BCV (`05-…md` §5). Una entidad sin archivo
   no se sincroniza: el servicio solo lo avisa.
2. Ejecute:
   ```powershell
   npm run diagnostico
   ```
   Debe terminar sin `✘`: conexión de solo lectura, cada consulta con sus filas, cero registros inválidos
   inexplicables, y `JWT aceptado` contra la API. **No envía datos.** El único `✘` esperado es
   `no existe consultas/<entidad>.sql` para las entidades que, a propósito, no copió en el punto 1.
3. Solo cuando esté limpio, siga.

## Paso 7 · Instalar como servicio de Windows (24/7)

1. Descargue **NSSM** (<https://nssm.cc>), verifique el archivo y descomprímalo, p. ej. en `C:\tools\nssm\`.
2. Ejecute (PowerShell como administrador):
   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   cd C:\ewinet\middleware-a2\deploy
   .\instalar-servicio.ps1 -Carpeta C:\ewinet\middleware-a2 -Nssm C:\tools\nssm\win64\nssm.exe
   ```
   Crea el servicio **Ewinet-MiddlewareA2**: inicio automático retrasado (espera al motor de base de datos),
   reinicio automático si se cae (5 s), registro rotado a 20 MB en `logs\`, cuenta `LocalService` (sin
   privilegios) y `.env` legible solo por ese servicio y los administradores. Si el motor usa autenticación
   integrada de Windows, cambie la cuenta del servicio por la que tenga acceso.
3. Verifique:
   ```powershell
   Get-Service Ewinet-MiddlewareA2                  # Status: Running
   Get-Content C:\ewinet\middleware-a2\logs\servicio.log -Tail 20
   ```
   Debe ver `"Middleware de a2 en línea (solo lectura)"` y luego `"Ciclo de sincronización terminado"`.
   **La primera carga puede tardar varios minutos** (envía todo el histórico en lotes de 1.000).
4. Prueba local del JWT (con el token de *middleware* que le entregue quien administra la API):
   ```powershell
   $t = "<JWT_DE_MIDDLEWARE>"
   curl.exe -s -o NUL -w "sin token: %{http_code}`n" http://127.0.0.1:4100/v1/estado          # 401
   curl.exe -s -H "Authorization: Bearer $t" http://127.0.0.1:4100/v1/estado                  # 200 + JSON
   ```

**En este punto el Modo A está terminado.** Para el Modo B continúe.

## Paso 8 · nginx (Modo B)

1. Descargue **nginx para Windows, versión estable** (<https://nginx.org/en/download.html>), verifique y
   descomprima en `C:\nginx` (debe quedar `C:\nginx\nginx.exe`).
2. Cree las carpetas y copie la configuración:
   ```powershell
   New-Item -ItemType Directory -Force C:\nginx\certs, C:\nginx\acme | Out-Null
   Copy-Item C:\ewinet\middleware-a2\deploy\nginx.conf C:\nginx\conf\nginx.conf -Force
   notepad C:\nginx\conf\nginx.conf     # cambie a2.ewinet.com por su dominio real y confirme la IP 190.111.120.55
   ```
3. **Dominio y certificado.** Necesita un nombre DNS (p. ej. `a2.ewinet.com`) con registro **A** a la IP pública de
   la VM, y el puerto 80 alcanzable un momento. Ábralo y emita el certificado con **win-acme**
   (<https://www.win-acme.com>, cliente gratuito de Let's Encrypt para Windows):
   ```powershell
   cd C:\ewinet\middleware-a2\deploy
   .\firewall.ps1 -IpEwinet 190.111.120.55 -Abrir80            # abre 443 (solo VPS) y 80 (temporal)
   cd C:\tools\win-acme
   .\wacs.exe --target manual --host a2.ewinet.com --validation filesystem --webroot C:\nginx\acme `
              --store pemfiles --pemfilespath C:\nginx\certs `
              --installation script --script "C:\nginx\recargar.bat" --accepttos --emailaddress <correo_de_aviso>
   ```
   Cree antes `C:\nginx\recargar.bat` con una sola línea: `C:\nginx\nginx.exe -p C:\nginx -s reload`.
   win-acme deja `a2.ewinet.com-chain.pem` y `a2.ewinet.com-key.pem` en `C:\nginx\certs` (**confirme los nombres
   reales** y ajústelos en `nginx.conf`) y crea la **tarea programada de renovación automática**.
   Como la renovación necesita el puerto 80, **déjelo abierto** (solo sirve el desafío y redirige a https), o cierre y
   ábralo en cada renovación con `.\firewall.ps1 -Quitar80` / `-Abrir80`. Si no puede abrir el 80, use validación
   DNS (`--validation dns-01`) con su proveedor de DNS.
4. Pruebe la sintaxis y arranque nginx **como servicio** (nginx para Windows no trae uno propio; use NSSM igual
   que en el paso 7):
   ```powershell
   C:\nginx\nginx.exe -p C:\nginx -t                      # debe decir "syntax is ok"
   C:\tools\nssm\win64\nssm.exe install Ewinet-Nginx C:\nginx\nginx.exe
   C:\tools\nssm\win64\nssm.exe set Ewinet-Nginx AppDirectory C:\nginx
   C:\tools\nssm\win64\nssm.exe set Ewinet-Nginx AppParameters "-p C:\nginx"
   C:\tools\nssm\win64\nssm.exe set Ewinet-Nginx Start SERVICE_AUTO_START
   C:\tools\nssm\win64\nssm.exe set Ewinet-Nginx AppExit Default Restart
   C:\tools\nssm\win64\nssm.exe start Ewinet-Nginx
   ```

## Paso 9 · Cortafuegos

```powershell
cd C:\ewinet\middleware-a2\deploy
.\firewall.ps1 -IpEwinet 190.111.120.55        # 443 solo desde el VPS (el 80 se abre/cierra con -Abrir80 / -Quitar80)
```
El script termina verificando que **ninguna regla de entrada** abre los puertos de base de datos
(1433, 1434, 3050, 5432, 3306) ni el 4100. Si avisa, ciérrelos: la base de datos no debe ser alcanzable desde la red.

## Paso 10 · Pruebas desde fuera (Modo B)

Desde el **VPS de E-Winet** (la única IP permitida), con el JWT de *middleware*:

```bash
curl -s -o /dev/null -w "sin token: %{http_code}\n" https://a2.ewinet.com/v1/estado          # 401
curl -s -H "Authorization: Bearer $JWT_MIDDLEWARE" https://a2.ewinet.com/v1/estado | head -c 400   # 200
curl -s -X POST -H "Authorization: Bearer $JWT_MIDDLEWARE" -H "Content-Type: application/json" \
     -d '{"entidades":["facturas","cobros"]}' https://a2.ewinet.com/v1/sincronizar            # 202
```
Desde **cualquier otra IP** debe responder **401** (no 403) también con un token válido. Y desde la VM:
`Test-NetConnection apicobranza.ewinet.com -Port 443`.

## Paso 11 · Comprobación final (checklist)

- [ ] `Get-Service Ewinet-MiddlewareA2` → **Running**, inicio **Automático (retrasado)**
- [ ] `logs\servicio.log` muestra ciclos cada 10 min y, tras la primera carga, `"estado":"sin_cambios"` cuando no hay movimientos
- [ ] Se reinicia la VM de prueba y el servicio vuelve solo
- [ ] Sin JWT, **todas** las rutas responden 401; con JWT válido responde 200
- [ ] El usuario de la base de datos **no puede** escribir (probado con `UPDATE … WHERE 1=0` → permiso denegado)
- [ ] El puerto de la base de datos y el 4100 **no** están abiertos a la red
- [ ] Hora correcta y sincronizada (`w32tm /query /status`)
- [ ] `estado\` incluido en el respaldo de la VM

## Mantenimiento

| Tarea | Cómo |
|---|---|
| Actualizar el middleware | Copiar el nuevo código, `npm ci`, `npm run build`, `Restart-Service Ewinet-MiddlewareA2` (conserve `.env`, `estado\`, `consultas\`) |
| Renovar el JWT (antes de que venza) | Pedir uno nuevo a quien administra la API → cambiar `EWINET_JWT` en `.env` → `Restart-Service Ewinet-MiddlewareA2` |
| Cambió el esquema de a2 | `npm run diagnostico` → corregir la consulta → reiniciar el servicio |
| Recargar todo una entidad | Detener el servicio, borrar `estado\<entidad>.json`, iniciar |
| Ver el estado | `GET /v1/estado` (JWT de middleware) o `Get-Content logs\servicio.log -Tail 50` |
| Desinstalar | `.\instalar-servicio.ps1 -Carpeta … -Nssm … -Quitar` (y `nssm remove Ewinet-Nginx confirm`) |

## Si algo no funciona

| Síntoma en el registro | Causa probable | Qué hacer |
|---|---|---|
| `Configuración inválida: …` | Falta una variable obligatoria o `EWINET_API_URL` no es https | Corregir `.env` |
| `La API rechazó el JWT` | Token vencido, revocado, o la API aún no tiene la clave privada | Pedir un JWT nuevo; confirmar con quien administra la API que `A2_MIDDLEWARE_JWT_PRIVATE_KEY` está cargada |
| `jwt vencido` en accesos rechazados | Reloj de la VM desfasado | Paso 1 (sincronizar hora) |
| `Falta el controlador "mssql"` (u otro) | No se instaló la dependencia opcional | `npm i mssql` (o `node-firebird`, `pg`, `mysql2`) y reiniciar |
| `…contiene la palabra prohibida…` al arrancar | Una consulta no es solo `SELECT` | Corregir `consultas\*.sql` |
| `Registros de a2 que no cumplen el contrato` | Datos inválidos en a2 (documento vacío, estado desconocido…) | Corregir en a2; no se envían hasta entonces |
| `No se pudo entregar el lote … tras 7 intentos` | La API caída o saturada | Se reintenta solo en el siguiente ciclo; avisar a quien administra la API si persiste |
| Timeout al conectar a la base | Motor apagado o puerto distinto | `Get-Service`, revisar `A2_DB_HOST`/`A2_DB_PORT` |
