# 02 · Middleware de a2 · documentación

Servicio en **Node.js 12 + TypeScript** que corre en la VM de a2 (Windows Server 2008 R2), **lee** la base de
datos de a2 (nunca escribe), detecta qué cambió y **lo envía** a la API de E-Winet
(`https://apicobranza.ewinet.com`). Solo hace conexiones de **salida**: no abre ningún puerto en la VM.

```
 ┌─────────────── VM Windows Server 2008 R2 ───────────────┐            ┌──────── VPS E-Winet ────────┐
 │                                                         │            │                             │
 │  a2 (DBISAM)  ──lee los archivos────▶  Middleware       │  HTTPS 443 │  apicobranza.ewinet.com     │
 │  Empre001\Data                         (Node 12)  ──────┼──── JWT ──▶│  /api/v1/middleware/a2/...  │
 │                                        · cada 10 min    │  POST lotes│  (valida el JWT, importa,   │
 │                                        · solo lo nuevo  │            │   concilia pagos)           │
 └─────────────────────────────────────────────────────────┘            └─────────────────────────────┘
```

Relacionados: [01](01-metodo-de-extraccion.md) (cómo se leen los datos de a2) ·
[03](03-instalacion-windows-2008r2.md) (instalación en la VM).

## 1. Qué soluciona

Los datos que E-Winet necesita para cobrar y conciliar (clientes, facturas, cobros) solo existen en a2. El
middleware los lleva a la plataforma sin intervención manual y sin tocar a2:

| Problema | Cómo lo resuelve |
|---|---|
| Los datos de a2 no llegan solos a la plataforma | Los lee y los envía en el formato exacto del contrato de la API (versión 1.0) |
| a2 no se puede modificar ni frenar | Solo lectura y sin candados (ver [01](01-metodo-de-extraccion.md) §6), una tabla a la vez |
| Enviar todo cada vez sería lento | Cada 10 minutos compara una huella SHA-256 por registro con lo último entregado y envía **solo lo distinto** |
| La VM solo admite Node 12 | Sin dependencias de ejecución: solo Node 12.22.12 y los módulos que trae Node. Nada que compilar ni instalar con npm en la VM |

**Qué no hace:** no escribe en a2, no borra nada en la plataforma (a2 marca inactivo o anulado y eso es lo que se
envía), no abre puertos y no guarda datos personales fuera de la VM: `estado\*.json` contiene claves y huellas,
no nombres ni montos.

## 2. Qué lee y cómo lo transforma

### 2.1 Entidades

Cada entidad se lee con **una consulta** de `src\fuentes\consultasA2.ts`: cruza las tablas de a2 con el lector
propio de DBISAM ([01](01-metodo-de-extraccion.md) §4) y devuelve columnas con los nombres de los campos del
contrato. Se envían en este orden (lo que otras referencian va primero):
`zonas → planes → clientes → contratos → facturas → cobros → tasas`. `facturas_renglones` se une a su factura antes
de enviarla.

| Consulta | Estado | Origen en a2 ([04](04-hallazgos-a2.md)) |
|---|---|---|
| `zonas` | Activa | `Szonas` |
| `clientes` | Activa | `Sclientes` |
| `facturas` + `facturas_renglones` | Activas | `Scuentasxcobrar`, `SOperacionInv`, `SDetalleVenta` |
| `cobros` | Activa | `Scuentasxcobrar` (pagos ligados a su factura) |
| `planes`, `contratos` | **No se cargan** | a2 no guarda campos obligatorios del contrato ([04](04-hallazgos-a2.md) §5) |
| `tasas` | **No se carga** | Falta decidir si la tasa de a2 debe reemplazar a la del BCV en la API |

La variable `ENTIDADES` dice cuáles se sincronizan (por defecto `zonas,clientes,facturas,cobros`). Para activar una
pendiente se agrega a `ENTIDADES` y se reinicia el servicio.

| Entidad | Campos obligatorios (`*`) y los más importantes |
|---|---|
| `zonas` | `codigo`*, `nombre`*, ciudad, estado, activo |
| `planes` | `codigo`*, `nombre`*, `velocidad_bajada_mbps`*, `velocidad_subida_mbps`*, `precio_mensual_usd`* |
| `clientes` | `codigo`* (contraseña inicial de la app), `documento`* (usuario de la app), `nombre`*, `estado`* (ACTIVO · SUSPENDIDO · INACTIVO), `telefono_movil` (WhatsApp), email, dirección, `zona_codigo` |
| `contratos` | `numero`*, `cliente_codigo`*, `plan_codigo`*, `estado`*, `fecha_inicio`*, `precio_mensual_usd`* |
| `facturas` | `numero`*, `cliente_codigo`*, `fecha_emision`*, `fecha_vencimiento`*, `base_imponible_usd`*, `iva_usd`*, `total_usd`* (= base + IVA + exento), `saldo_usd`*, `numero_control`, `contrato_numero`, `anulada` |
| `facturas_renglones` | `factura_numero`*, `linea`*, `descripcion`*, `cantidad`*, `precio_unitario_usd`* |
| `cobros` | `numero`*, `cliente_codigo`*, `fecha`*, `moneda`* (USD · VES), `monto`*, `referencia`, `banco_codigo`, `factura_numero` |
| `tasas` | `fecha`*, `tasa_usd_ves`* |

La especificación completa está en la API (`backend/src/modules/a2/contrato.ts`); si algo difiere, manda la API.

### 2.2 Normalización

Antes de enviar, cada fila pasa por `src/normalizar.ts`:

| Tipo | Regla |
|---|---|
| Textos | Se recortan; vacío → se omite; más largo que el máximo → registro inválido |
| Fechas | `AAAA-MM-DD` (acepta `DD/MM/AAAA`). La fecha vacía de a2 (`1899-12-30`) cuenta como ausente. Una fecha con hora cae en el día de Caracas |
| Marcas de tiempo | ISO 8601 en UTC; una marca sin zona se toma como hora de Caracas |
| Montos | Texto con punto y 2 decimales (`"51.72"`); acepta coma decimal y la notación científica de un residuo de punto flotante (`1.1E-13` → `"0.00"`); tasas con 8 decimales, cantidades con 3 |
| Booleanos | `1/0`, `S/N`, `SI/NO`, `true/false` |
| Estados | En mayúsculas y dentro de los permitidos |
| Columnas extra | Se descartan |

La hora de Caracas se calcula como **UTC−4 fijo** (Venezuela no cambia de horario), así que no depende de la zona
horaria configurada en Windows ni de los datos de zonas de Node 12.

Un registro que no cumple el contrato **no se envía**: se cuenta como inválido y queda en el registro del servicio
con su clave y el motivo. El resto sigue. La API vuelve a validar todo.

## 3. Configuración

### 3.1 El JWT (lo emite la API)

El middleware se identifica ante la API con un **JWT de ingesta** (audiencia `ewinet-a2-ingesta`), firmado por la
API con su clave privada Ed25519. El middleware solo lo presenta en `Authorization: Bearer`; no guarda ninguna
clave capaz de firmar.

En la API (lo hace quien la administra):

```bash
cd backend
npm run a2:jwt -- --generar-claves               # una sola vez: imprime A2_MIDDLEWARE_JWT_PRIVATE_KEY para el .env de la API
npm run a2:jwt -- --emitir=ingesta --dias=90     # el token: va en EWINET_JWT del middleware (se muestra una sola vez)
```

- Entregue el token por un canal seguro (nunca por correo ni WhatsApp).
- **Revocar:** agregar su `jti` a `A2_MIDDLEWARE_JWT_REVOCADOS` en la API. **Invalidarlos todos:** cambiar la clave privada.
- **Renovar:** el servicio avisa en el registro, al arrancar, si faltan menos de 14 días, y `estado\resumen.json`
  muestra `jwtVenceEn`. Emita otro, cámbielo en `EWINET_JWT` y reinicie el servicio.

### 3.2 Variables (`.env`)

Plantilla comentada: `.env.example`. El servicio lee el `.env` de su carpeta.

| Variable | Qué es | Por defecto |
|---|---|---|
| `EWINET_API_URL` | URL de la API (en producción, `https`) | `https://apicobranza.ewinet.com` |
| `EWINET_JWT` | JWT de ingesta | obligatorio en producción |
| `A2_DB_MOTOR` | `dbisam` (a2) o `json` (archivos de prueba) | obligatorio |
| `A2_DATOS_DIR` | Carpeta de datos de a2, la que tiene `Scuentasxcobrar.dat` (ruta local o `\\servidor\recurso\…\Data`) | obligatorio con `dbisam` |
| `ENTIDADES` | Entidades que se sincronizan, separadas por comas | `zonas,clientes,facturas,cobros` |
| `INTERVALO_MIN` | Minutos entre ciclos | `10` |
| `SINCRONIZAR_AL_INICIAR` | Hacer un ciclo apenas arranca | `true` |
| `LOTE_REGISTROS` / `LOTE_MAX_MB` | Tamaño máximo de cada envío (la API acepta 5.000 / 5 MB) | `1000` / `4` |
| `VENTANA_DIAS` | Facturas y cobros se releen desde hoy − N días | `90` |
| `REENVIO_COMPLETO_HORA` | Hora de Caracas de la pasada completa (−1 la desactiva) | `3` |
| `EWINET_API_TIMEOUT_MS` / `EWINET_API_REINTENTOS` | Espera por petición y reintentos por lote | `60000` / `6` |
| `ESTADO_DIR` | Carpeta del estado (lo ya entregado y el resumen) | `./estado` |
| `LOG_LEVEL` | `info` en producción (`debug` para diagnosticar) | `info` |

El servicio **no arranca** (y dice qué falta) si una variable es inválida, si la API no es `https` en producción,
si falta el JWT, si falta `A2_DATOS_DIR` o si `ENTIDADES` nombra una entidad que no existe.

### 3.3 Comandos

En la VM (no hay npm; se usa el `node.exe` de Node 12):

```bat
cd C:\ewinet\middleware-a2
REM Prueba a2, las consultas y el JWT. NO envía datos
C:\ewinet\node\node.exe dist\diagnostico.js
REM Estructura de las tablas de a2 (campos y tipos, sin datos), para compararla con documentacion\05
C:\ewinet\node\node.exe dist\esquema.js > C:\ewinet\esquema-a2.md
REM El servicio en primer plano (en producción lo arranca NSSM; se detiene con Ctrl+C)
C:\ewinet\node\node.exe dist\index.js
REM Resultado del último ciclo
type estado\resumen.json
```

En la PC de desarrollo, **todo con Docker** (Node 12.22.12, la misma versión de la VM):

```powershell
docker build -t ewinet-middleware-a2-pruebas .                                                   # compila (falla si algo no es compatible con Node 12)
docker run --rm ewinet-middleware-a2-pruebas                                                     # pruebas automáticas
docker run --rm -v "<copia>\Data:/a2:ro" -e A2_COPIA_DIR=/a2 ewinet-middleware-a2-pruebas             # además, contra una copia de a2 (solo lectura; solo compara cantidades)
docker run --rm -v "${PWD}\paquete:/app/paquete" ewinet-middleware-a2-pruebas npm run paquete    # arma .\paquete para copiar a la VM
```

Para ensayar sin la base de a2: `A2_DB_MOTOR=json` y archivos `datos-json\<consulta>.json` (arreglos de filas con
los nombres de columna del contrato).

## 4. Cómo envía los datos

### 4.1 El ciclo

1. **Prueba la API** (`GET …/middleware/a2/estado`). Si responde 401/403 (JWT vencido o revocado) o no responde, el
   ciclo termina **sin leer a2**.
2. Por cada entidad, en orden: **lee** las tablas de a2 → **normaliza** → calcula la **huella** de cada registro → la
   **compara** con la última entregada (`estado\<entidad>.json`).
3. Lo nuevo o cambiado se agrupa en **lotes** (hasta 1.000 registros o 4 MB) y se envía de a uno.
4. Solo se **confirma en el estado lo que la API aceptó**; un lote fallido se reintenta en el ciclo siguiente.
5. Si una entidad falla de forma definitiva, el ciclo se detiene (las siguientes dependen de ella).
6. Escribe el resumen en `estado\resumen.json`.

**Pasada completa:** en el primer arranque y una vez al día (3:00 a. m. de Caracas) se reenvía todo, sin mirar
las huellas; la API descarta lo que no cambió. Los registros que ya no aparecen en a2 solo se anotan en el
registro: la plataforma no borra nada que venga de a2.

### 4.2 La petición

```
POST https://apicobranza.ewinet.com/api/v1/middleware/a2/{entidad}
Authorization: Bearer <EWINET_JWT>
Content-Type:  application/json
X-Lote-Id:     facturas-mj3k9x2a-1-Qx7bT2aP      ← igual en cada reintento del mismo lote (anti-repetición)

{ "data": [ { "numero": "F-084427", "cliente_codigo": "EW-44148", "fecha_emision": "2026-09-12",
              "fecha_vencimiento": "2026-09-27", "base_imponible_usd": "51.72", "iva_usd": "8.28",
              "total_usd": "60.00", "saldo_usd": "60.00",
              "renglones": [ { "linea": 1, "descripcion": "Internet Hogar", "cantidad": "1.000", "precio_unitario_usd": "51.72" } ] } ] }
```

HTTPS usa el OpenSSL y los certificados raíz que trae Node 12, no los de Windows Server 2008 R2. Comprobado: Node
12.22.12 valida el certificado actual de `apicobranza.ewinet.com` (Let's Encrypt, cadena hasta ISRG Root X1) con
TLS 1.3. Si algún día la API usara una autoridad que Node 12 no conoce, se agrega su certificado raíz con la
variable de entorno `NODE_EXTRA_CA_CERTS`.

### 4.3 Respuestas y reintentos

| Respuesta de la API | Qué hace el middleware |
|---|---|
| `200` | Lote entregado: guarda las huellas |
| `409 LOTE_REPETIDO` | Ya lo tenía: lo da por entregado |
| `409 LOTE_EN_PROCESO` · `409 SYNC_EN_CURSO` · `429` · `5xx` · sin respuesta | Reintenta con espera creciente (2 s, 4 s, 8 s… hasta 5 min), respeta `Retry-After` y repite el mismo `X-Lote-Id`; hasta 6 reintentos |
| `413` | Divide el lote en dos y reintenta |
| `401` / `403` | JWT vencido o revocado: no reintenta; el ciclo termina con error |
| `400` · `404` · `415` · `422` | Error de formato: no reintenta; el ciclo se detiene y queda en el registro |
| `200` con `rechazados > 0` | Lo rechazado queda como incidencia en la API; el resto sí se importó |

## 5. Qué necesita de los demás

| De quién | Qué | Si falta |
|---|---|---|
| **API de E-Winet** | El JWT de ingesta; respuesta `200` en `GET /api/v1/middleware/a2/estado`; respuestas a cada lote | Sin JWT válido no envía nada. Sin API, reintenta y no lee a2 |
| **a2 / la VM** | La ruta de la carpeta de datos y permiso de **lectura** sobre ella para la cuenta del servicio ([01](01-metodo-de-extraccion.md) §5) | La entidad falla («No existe la tabla» o un error de permiso) y se reintenta a los 10 minutos |
| **Windows** | Reloj correcto (los JWT dependen de la hora), salida a `apicobranza.ewinet.com:443`, permiso del servicio sobre `logs\` y `estado\` | Reloj desfasado: la API rechaza el JWT como vencido o aún no válido |
| **a2Softway** | Aviso de cambios en las tablas al actualizar a2 | El lector avisa si falta un campo o cambió el formato; `diagnostico.js` lo muestra |

## 6. Operación

| Qué | Dónde |
|---|---|
| Registro del servicio (JSON por línea, rota a los 20 MB) | `logs\servicio.log` (errores de arranque: `logs\servicio-error.log`) |
| Resultado del último ciclo, próximo ciclo, registros conocidos, vencimiento del JWT | `estado\resumen.json` |
| Memoria de lo entregado | `estado\<entidad>.json`. Si se borra, el siguiente ciclo recarga esa entidad completa (inofensivo, solo más lento) |
| Forzar la recarga de una entidad | Borrar `estado\<entidad>.json` y reiniciar el servicio |
| Mensajes a vigilar | «El ciclo terminó con error», «rechazó el JWT», «vence en menos de 14 días», «no cumplen el contrato» |

**Limitaciones conocidas:**

- El lector y las consultas se probaron contra una **copia** de los datos de a2, que está quieta. Falta verlos con
  a2 en uso: que la verificación de la cabecera detecte cada escritura ([01](01-metodo-de-extraccion.md) §4). La
  prueba real es `diagnostico.js` en la VM.
- Los scripts de PowerShell se revisaron para PowerShell 2.0, pero no se ejecutaron en un Windows Server 2008 R2
  real.
- Una factura que cambia **fuera de la ventana** de 90 días y ya está saldada se corrige en la pasada diaria, no en
  10 minutos.
- Cada consulta se carga completa en memoria (en la copia, 150 MB en el pico; el servicio limita Node a 1,5 GB).
  El lector recorre las tablas completas en cada ciclo: unos 13 segundos en la copia ([01](01-metodo-de-extraccion.md) §6).
