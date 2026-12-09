# 02 · Middleware de a2 · documentación

Servicio **Node.js + TypeScript + Express** que corre en la máquina virtual de a2Softway, **lee** su base de
datos (nunca escribe), detecta qué cambió, lo convierte a JSON y **lo envía** a la API de E-Winet
(`https://apicobranza.ewinet.com`).

```
 ┌────────────────────────── VM Windows (a2Softway) ──────────────────────────┐        ┌──────── VPS E-Winet ────────┐
 │                                                                            │        │                             │
 │  BD de a2 ──SELECT──▶  Middleware (Node)  ──── HTTPS + JWT (POST lotes) ───┼───────▶│ apicobranza.ewinet.com      │
 │ (solo lectura)         · cada 10 min compara                               │        │  /api/v1/middleware/a2/...  │
 │                        · solo envía lo que cambió                          │        │  (valida el JWT, importa,   │
 │                        · 127.0.0.1:4100                                    │◀───────┼──  concilia pagos)          │
 │                              ▲                                             │ HTTPS  │                             │
 │                     nginx :443 (solo la IP del VPS)  ◀── "sincroniza ya" ──┼──+JWT──│                             │
 └────────────────────────────────────────────────────────────────────────────┘        └─────────────────────────────┘
```

Documentos relacionados: `01-metodo-de-extraccion.md` (cómo leer a2 y preparar la VM) ·
`03-despliegue-nginx.md` (instalación, nginx, puertos).

---

## 1. ¿Qué soluciona?

E-Winet cobra y concilia pagos con datos que hoy solo existen dentro de a2Softway (clientes, contratos, facturas,
cobros, tasa BCV). Sin un puente, Administración tendría que cargarlos a mano y los saldos que ve el suscriptor
en la app estarían desactualizados.

Este servicio resuelve cuatro problemas concretos:

| Problema | Cómo lo resuelve |
|---|---|
| Los datos de a2 no llegan solos a la plataforma | Lee la base de datos de a2 y los envía a la API en el formato exacto de su contrato (versión 1.0) |
| a2 no puede ser modificado ni frenado | Es **unidireccional y de solo lectura**: usuario `SELECT`, guardia que rechaza todo lo que no sea `SELECT`, lectura sin bloqueos |
| Enviar todo cada vez sería lento y costoso | **Detecta cambios**: cada 10 minutos compara una huella SHA-256 por registro con lo último entregado y envía **solo lo distinto** |
| El pico de los primeros días del mes | Lotes grandes, un solo lector, reintentos con espera, peticiones entrantes que nunca tocan la base de a2 |

**Qué NO hace:** no escribe en a2, no borra nada en la plataforma (a2 marca `INACTIVO`/`anulada` y eso es lo que
se envía), no expone la base de datos a la red, no guarda datos personales fuera del estado de huellas
(`estado/*.json` contiene claves y hashes, no nombres ni montos).

---

## 2. ¿Qué datos y cómo los recibe?

### 2.1 Desde la base de datos de a2 (lo que el servicio *lee*)

Siete entidades, **en este orden de dependencias** (lo que otras referencian va primero):
`zonas → planes → clientes → contratos → facturas → cobros → tasas`. Más `facturas_renglones` (el detalle
de cada factura, se une a su factura antes de enviar).

Cada entidad se lee con **una consulta `SELECT`** en `consultas/<entidad>.sql`, cuyas columnas se llaman
exactamente como los campos del contrato. Plantillas genéricas en `consultas/plantillas/`. Para el a2 de
E-Winet (DBISAM) hay **borradores ya escritos sobre sus tablas reales** en `consultas/a2-dbisam/` (ver
[05-hallazgos-a2.md](05-hallazgos-a2.md)): cada uno trae en su cabecera la confianza y las advertencias; `planes` y
`contratos` están bloqueados hasta decidir las brechas del §5 de ese documento.

| Entidad | Obligatorios (`*`) y más importantes |
|---|---|
| `zonas` | `codigo`*, `nombre`*, ciudad, estado, activo |
| `planes` | `codigo`*, `nombre`*, `velocidad_bajada_mbps`*, `velocidad_subida_mbps`*, `precio_mensual_usd`* |
| `clientes` | `codigo`* (contraseña inicial de la app), `documento`* (usuario de la app), `nombre`*, `estado`* (ACTIVO · SUSPENDIDO · INACTIVO), **`telefono_movil`** (WhatsApp), email, dirección, `zona_codigo` |
| `contratos` | `numero`*, `cliente_codigo`*, `plan_codigo`*, `estado`* (ACTIVO · SUSPENDIDO · CORTADO · RETIRADO), `fecha_inicio`*, `precio_mensual_usd`*, `zona_codigo`, `fecha_proximo_vencimiento` |
| `facturas` | `numero`*, `cliente_codigo`*, `fecha_emision`*, `fecha_vencimiento`*, `base_imponible_usd`*, `iva_usd`*, `total_usd`* (= base + IVA + exento), `saldo_usd`* (según a2), **`contrato_numero`** (muy recomendado), `anulada` |
| `facturas_renglones` | `factura_numero`*, `linea`*, `descripcion`*, `cantidad`*, `precio_unitario_usd`* |
| `cobros` | `numero`*, `cliente_codigo`*, `fecha`*, `moneda`* (USD · VES), `monto`*, **`referencia`** y **`banco_codigo`** (clave de la conciliación automática), `factura_numero` |
| `tasas` | `fecha`*, `tasa_usd_ves`* (hasta 8 decimales) |

La especificación completa de campos y reglas está en `documentacion/A2_INTEGRACION.md` §6–§7 de la API (la API
manda: si difieren, vale `backend/src/modules/a2/contrato.ts`).

### 2.2 Cómo se transforman (normalización)

Antes de enviar, cada fila pasa por `src/normalizar.ts`:

| Tipo | Regla |
|---|---|
| Textos | Se recortan; vacío → se omite (`null`); más largo que el máximo → registro inválido |
| Fechas | `AAAA-MM-DD`. Acepta `DD/MM/AAAA`. Una columna `DATETIME` cae en el día **de Caracas** (UTC−4) |
| Marcas de tiempo | ISO 8601 en UTC; una marca sin zona se interpreta como hora de Caracas |
| Montos | Texto con punto y 2 decimales (`"51.72"`); acepta coma decimal; tasas 8 decimales; cantidades 3 |
| Booleanos | `1/0`, `S/N`, `SI/NO`, `true/false` |
| Estados | Se pasan a mayúsculas y deben ser uno de los permitidos |
| Columnas extra | Se descartan (solo sale lo que está en el contrato) |

Un registro que no cumple (falta un obligatorio, fecha inexistente, factura cuyo total ≠ base + IVA + exento…)
**no se envía**, se cuenta como `invalidos` y queda en el registro con el motivo y la clave. El resto del lote
sigue. La API vuelve a validar todo (segunda barrera).

### 2.3 Qué recibe por HTTP (las órdenes que le llegan al servicio)

El servicio escucha en `127.0.0.1:4100` (nginx lo publica en el 443). **Toda** ruta exige JWT; sin él, **401**.

| Método y ruta | Para qué | Respuesta |
|---|---|---|
| `GET /v1/estado` | Último ciclo, próximo ciclo, cuántos registros conoce por entidad, vencimiento del JWT | `200` JSON |
| `GET /v1/salud` | ¿El proceso está vivo? | `200` `{ "estado": "ok" }` |
| `POST /v1/sincronizar` | "Sincroniza ya" (capturar un evento sin esperar los 10 min). Cuerpo opcional: `{ "entidades": ["facturas","cobros"], "completo": false }` | `202` inmediato; si ya hay un ciclo en marcha, encola uno más |

Cualquier otra ruta → 401 sin JWT, 404 con JWT. JSON mal formado → 400. Entidad desconocida → 422.

---

## 3. ¿Cómo se configura?

### 3.1 Seguridad: el JWT (lo crea la API, no el middleware)

Se usa **Ed25519 (EdDSA)**: la API tiene la clave **privada** (variable de entorno, solo ahí) y firma; el
middleware solo guarda la clave **pública**, que **no permite firmar nada**. Aunque roben la VM, no pueden
fabricar tokens.

Hay **dos tokens**, con audiencia distinta (uno nunca sirve como el otro):

| Token | Lo firma | Lo presenta | Lo valida | Audiencia |
|---|---|---|---|---|
| **De ingesta** | La API | El middleware → API (`Authorization: Bearer`) para enviar datos | La API | `ewinet-a2-ingesta` |
| **De middleware** | La API | La API → middleware ("sincroniza ya", sondeo) | El middleware, con la clave pública | `ewinet-a2-middleware` |

Se verifica: firma, algoritmo (solo EdDSA; rechaza `none`), emisor (`ewinet-api`), audiencia, vigencia, `jti`
presente y que no esté revocado.

**Pasos en la API (en el VPS, lo hace quien administre la API):**

1. Generar el par de claves (no toca la BD ni el `.env`):
   ```bash
   cd backend && npm run a2:jwt -- --generar-claves
   ```
   Imprime `A2_MIDDLEWARE_JWT_PRIVATE_KEY=…` (va al `.env` de la **API**) y `A2_JWT_PUBLIC_KEY=…` (va al `.env` del **middleware**).
2. Poner `A2_MIDDLEWARE_JWT_PRIVATE_KEY` en el `.env` de la API (`~/ewinet/shared/backend.env`) y reiniciar la API.
3. Emitir los tokens (se muestran **una sola vez**; anote el `jti`):
   ```bash
   npm run a2:jwt -- --emitir=ingesta --dias=90       # → EWINET_JWT del middleware
   npm run a2:jwt -- --emitir=middleware --dias=30    # → lo que usará la API para llamar al middleware
   ```
4. Entregar el token y la clave pública a quien administra la VM **por un canal seguro** (nunca correo ni WhatsApp).
5. Cuando el middleware ya funcione con JWT, dejar vacío `A2_MIDDLEWARE_API_KEYS` para que la vieja `X-API-Key` deje de aceptarse
   (mientras tanto conviven).
6. **Revocar** un token: agregar su `jti` a `A2_MIDDLEWARE_JWT_REVOCADOS` y reiniciar. **Invalidarlos todos:** generar otra clave privada.
7. **Renovar:** el token vence (90 días por defecto). El servicio lo avisa en el registro al arrancar si faltan menos de 14 días y `GET /v1/estado` muestra `jwtVenceEn`. Emita uno nuevo, cambie `EWINET_JWT` y reinicie el servicio.

### 3.2 Variables del middleware (`.env`)

Plantilla completa y comentada: `.env.example`. Resumen:

| Variable | Qué es | Por defecto |
|---|---|---|
| `EWINET_API_URL` | URL de la API (en producción debe ser `https`) | `https://apicobranza.ewinet.com` |
| `EWINET_JWT` | Token de ingesta emitido por la API | — (obligatorio en producción) |
| `A2_JWT_PUBLIC_KEY` | Clave pública Ed25519 de la API (PEM en base64) | — (obligatorio en producción) |
| `CORS_ORIGINS` | Orígenes web permitidos, separados por comas | — |
| `HOST` / `PORT` | Dónde escucha el servicio | `127.0.0.1` / `4100` |
| `A2_DB_MOTOR` | `odbc` (DBISAM, el motor de a2) · `mssql` · `firebird` · `postgres` · `mysql` · `json` | — |
| `A2_ODBC_CONEXION` | Solo motor `odbc`: `DSN=a2lectura` (DSN de sistema **de 32 bits**, `ReadOnly=True`; en su caso remoto contra el servidor de a2, `127.0.0.1:12005`, cifrado y con usuario de solo lectura: [05](05-hallazgos-a2.md) §6) o la cadena equivalente `Driver={DBISAM 4 ODBC Driver};ConnectionType=Remote;RemoteIPAddress=127.0.0.1;RemotePort=12005;CatalogName=<catálogo>;UID=…;PWD=…;RemoteEncryption=True;RemoteEncryptionPassword=…;ReadOnly=True;` (con `ConnectionType=Local;CatalogName=<carpeta>` solo sobre una copia) | — |
| `A2_ODBC_POWERSHELL` · `A2_ODBC_SQL_PRUEBA` | Ruta del PowerShell de 32 bits (vacío = el de `SysWOW64`) · consulta de la prueba de conexión | vacío · `SELECT 1` |
| `A2_DB_HOST` · `A2_DB_PORT` · `A2_DB_NOMBRE` · `A2_DB_USUARIO` · `A2_DB_PASSWORD` | Conexión de **solo lectura** a a2 | host `127.0.0.1` |
| `INTERVALO_MIN` | Cada cuántos minutos se compara | `10` |
| `LOTE_REGISTROS` / `LOTE_MAX_MB` | Tamaño máximo de cada envío (la API acepta hasta 5.000 / 5 MB) | `1000` / `4` |
| `VENTANA_DIAS` | Facturas y cobros se releen desde hoy − N días | `90` |
| `REENVIO_COMPLETO_HORA` | Hora de Caracas de la pasada completa diaria (−1 = desactivar) | `3` |
| `RATE_LIMIT_POR_MIN` | Peticiones entrantes por IP y minuto | `240` |
| `EWINET_API_TIMEOUT_MS` / `EWINET_API_REINTENTOS` | Espera por petición y reintentos de cada lote | `60000` / `6` |
| `LOG_LEVEL` | `info` en producción | `info` |

El servicio **no arranca** (y dice por qué) si falta algo obligatorio, si la API no es `https` en producción o si
alguna consulta de `consultas/` no es un `SELECT`.

### 3.3 Comandos

```bash
npm ci                 # instalar (en la VM, con internet; si no, copie node_modules ya instalado)
npm run build          # compila a dist/
npm run diagnostico    # prueba conexión de solo lectura + consultas + JWT contra la API. NO envía datos
npm start              # arranca el servicio (en producción lo hace NSSM, ver documento 03)
npm test               # pruebas automáticas (no requieren la base de a2)
```

Para ensayar toda la cadena **sin la base de a2**: `A2_DB_MOTOR=json` y dejar archivos `datos-json/<entidad>.json`
(arreglos de filas con los nombres de columna del contrato).

---

## 4. ¿Cómo envía los datos?

### 4.1 El ciclo (cada 10 minutos y bajo demanda)

1. **Prueba la API** (`GET …/middleware/a2/estado`). Si responde 401/403 (JWT vencido o revocado) o no responde,
   el ciclo termina **sin leer la base de a2**.
2. Por cada entidad, en orden de dependencias: **lee** (`SELECT`) → **normaliza** → calcula la **huella** de
   cada registro → la **compara** con la última entregada (`estado/<entidad>.json`).
3. Los registros nuevos o cambiados se agrupan en **lotes** (hasta 1.000 registros / 4 MB) y se envían **uno a uno**.
4. Solo se **confirma en el estado local lo que la API aceptó**. Un lote fallido se reintenta en el siguiente ciclo.
5. Si una entidad falla de forma definitiva, se **detiene el ciclo** (las siguientes dependen de ella).

*Pasada completa:* una vez al día (por defecto 3:00 a. m. Caracas) y en el primer arranque se leen y reenvían
**todos** los registros, ignorando las huellas; la API descarta lo que no cambió. Los registros que ya no aparecen
en a2 solo se registran (la plataforma no borra nada que venga de a2).

**El "feedback" solo ocurre cuando hay cambios:** si no cambió nada, no se envía ninguna petición de datos.
El resultado de cada lote (creados, actualizados, sin cambios, rechazados) queda en el registro y en `GET /v1/estado`.

### 4.2 La petición

```
POST https://apicobranza.ewinet.com/api/v1/middleware/a2/{entidad}      entidad ∈ zonas|planes|clientes|contratos|facturas|cobros|tasas
Authorization: Bearer <EWINET_JWT>
Content-Type:  application/json
X-Lote-Id:     facturas-mj3k9x2a-1-Qx7bT2aP        ← único por ciclo, entidad y número de lote (anti-repetición, 24 h)

{ "data": [ { "numero": "F-084427", "numero_control": "00-084427", "cliente_codigo": "EW-44148", "contrato_numero": "CT-20210",
              "fecha_emision": "2026-09-12", "fecha_vencimiento": "2026-09-27",
              "base_imponible_usd": "51.72", "iva_usd": "8.28", "total_usd": "60.00", "saldo_usd": "60.00", "anulada": false,
              "renglones": [ { "linea": 1, "descripcion": "Internet Hogar 100 Mbps", "cantidad": "1.000", "precio_unitario_usd": "51.72", "exento": false } ],
              "actualizado_en": "2026-09-12T12:00:00.000Z" } ] }
```

### 4.3 Reintentos y manejo de respuestas

| Respuesta de la API | Qué hace el middleware |
|---|---|
| `200` | Lote entregado; guarda las huellas |
| `409 LOTE_REPETIDO` | Ya lo tenía: lo da por entregado |
| `409 LOTE_EN_PROCESO` · `409 SYNC_EN_CURSO` · `429` · `5xx` · sin respuesta | **Reintenta** con espera exponencial (2 s, 4 s, 8 s… hasta 5 min) respetando `Retry-After`, reutilizando el **mismo** `X-Lote-Id`; hasta 6 reintentos |
| `413` | **Divide** el lote en dos y reintenta |
| `401` / `403` | JWT vencido, revocado o IP no permitida: **no reintenta**; el ciclo termina con error visible |
| `400` · `404` · `415` · `422` | Error de formato o de ruta: **no reintenta**; se detiene el ciclo y queda en el registro |
| `200` con `rechazados > 0` | Los registros inválidos para la API quedan como **incidencias en la API** (las revisa Vionest); el resto sí se importó |

### 4.4 Concurrencia y velocidad

- **Un único lector** de a2 por vez; si llega una orden de sincronizar durante un ciclo, se **encola una**
  (no se multiplican las lecturas por más peticiones que lleguen).
- **Peticiones entrantes** (`/v1/estado`, `/v1/sincronizar`…) se atienden desde memoria, sin consultar a2: el
  servicio absorbe ráfagas sin afectar la lectura. nginx mantiene conexiones persistentes con Node y aplica un
  límite por IP.
- La velocidad de extremo a extremo está limitada por la **importación secuencial de la API**, no por este
  servicio (ver `01-metodo-de-extraccion.md` §5).

---

## 5. ¿Qué debe recibir de los otros servicios?

| De quién | Qué debe recibir el middleware | Qué pasa si falta |
|---|---|---|
| **API de E-Winet** (`apicobranza.ewinet.com`) | **(a)** El **JWT de ingesta** (`EWINET_JWT`) y la **clave pública** (`A2_JWT_PUBLIC_KEY`), entregados por canal seguro. **(b)** Respuesta `200` a `GET /api/v1/middleware/a2/estado` con `"autenticado": true`. **(c)** Respuestas a cada lote (tabla 4.3). **(d)** Opcional: peticiones `GET /v1/estado` y `POST /v1/sincronizar` con un **JWT de audiencia `ewinet-a2-middleware`** desde la IP del VPS | Sin JWT válido: 401 en todo y no se envía nada. Sin respuesta de la API: reintenta y no toca a2 |
| **Base de datos de a2** | Un **usuario de solo lectura**, el motor accesible desde la VM (normalmente `127.0.0.1`), y que cada consulta devuelva las columnas del contrato | Sin conexión: el ciclo falla y se reintenta en 10 min; si una consulta falla, esa entidad no se envía y se informa |
| **Sistema operativo de la VM** | **Hora sincronizada** (los JWT dependen del reloj; tolerancia ±30 s), salida a `apicobranza.ewinet.com:443`, DNS, y permiso de escritura del servicio sobre `logs/` y `estado/` | Reloj desfasado ⇒ tokens "vencidos" o "aún no válidos" |
| **nginx** (si se publica el 443) | Pasar la petición a `127.0.0.1:4100` con `X-Forwarded-For`; limitar a la IP del VPS | Sin nginx el servicio igual **envía** datos (la publicación solo es necesaria para que la API lo llame) |
| **Quien administra a2 / a2Softway** | Cambios de esquema avisados con tiempo; confirmar si existen reportes/API/eventos propios | Un cambio de esquema rompe una consulta: `npm run diagnostico` lo muestra |

**Lo que la API necesita tener (lado API, resumen):** la variable `A2_MIDDLEWARE_JWT_PRIVATE_KEY`, el módulo
`src/modules/a2/jwtMiddleware.ts`, la verificación `Authorization: Bearer` en `rutasMiddleware.ts` y el script
`npm run a2:jwt`. Ya están en el repositorio (rama de trabajo) y se despliegan con el resto del API; la
`X-API-Key` actual sigue funcionando hasta que usted la retire.

---

## 6. Operación

| Qué | Dónde |
|---|---|
| Registro del servicio (JSON, rotado a 20 MB) | `<carpeta>\logs\servicio.log` |
| Estado en vivo | `GET /v1/estado` (JWT de middleware) |
| Memoria de lo entregado | `<carpeta>\estado\*.json` — **respáldela**; si se borra, el siguiente arranque hace una carga completa (inofensivo, solo más lento) |
| Forzar recarga total de una entidad | Borrar `estado\<entidad>.json` y reiniciar el servicio |
| Alertas que debe vigilar | `"El ciclo terminó con error"`, `"rechazó el JWT"`, `"vence en menos de 14 días"`, `"Registros de a2 que no cumplen el contrato"` |

**Limitaciones conocidas (para que no haya sorpresas):**
- La **estructura de a2** ya se levantó de sus archivos ([05](05-hallazgos-a2.md) y [06](06-esquema-tablas-a2.md))
  y hay consultas en borrador en `consultas/a2-dbisam/`, pero **ninguna se ha ejecutado todavía contra el
  servidor de a2**: la prueba real es `npm run diagnostico` en la VM. `planes` y `contratos` siguen bloqueados
  (a2 no guarda velocidades, fecha de inicio ni precio del contrato: §5 del 05), y enviar `tasas` es una decisión
  pendiente porque en la API la tasa de a2 reemplaza a la del BCV de esa fecha.
- Los controladores de base de datos (`mssql`, `node-firebird`, `pg`, `mysql2`) están **cargados y tipados pero
  no probados contra una instancia real de a2**: la prueba real es `npm run diagnostico` en la VM.
- Lecturas de entidades grandes se hacen en memoria (decenas de miles de filas sin problema; si una tabla
  superara el millón de filas hay que paginar la consulta).
- La API **todavía no llama** al middleware por su cuenta (no hay un botón «sincronizar ahora» en el panel ni un sondeo): el endpoint `POST /v1/sincronizar` está listo y se puede invocar con `curl` desde el VPS (ver documento 03, paso 10); conectarlo al panel es un desarrollo aparte, pequeño.
- Una factura cuyo cambio ocurre **fuera de la ventana** y ya está saldada se corrige en la pasada diaria, no en 10 minutos.
