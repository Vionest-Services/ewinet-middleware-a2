# 05 · Hallazgos en los archivos de a2 (análisis del 2026-12-08)

Resultado de revisar la copia de a2 entregada el 2026-12-08 (`a2-data`, `a2Softway` y un `.7z`). Cambia y
completa lo que decía [01-metodo-de-extraccion.md](01-metodo-de-extraccion.md): ya no son supuestos, son
hechos verificados sobre los archivos reales. El esquema completo de las 112 tablas está en
[06-esquema-tablas-a2.md](06-esquema-tablas-a2.md) y las consultas borrador en `consultas/a2-dbisam/`.

## Resumen

1. **a2 corre su propio servidor DBISAM** (`a2Server.exe`, puerto **12005**, administración **12006**), con
   contraseña de configuración y **contraseña de cifrado de la conexión**. La forma correcta de leer es
   **ODBC en modo remoto contra `127.0.0.1:12005`, cifrado y con un usuario de solo lectura**.
2. Los datos de la empresa están en `a2Softway\Empre001\Data` (≈1,2 GB). Los ejercicios cerrados, en
   `Empre001\HISTORIA\PERIODO_1` a `PERIODO_20`.
3. Ya tenemos **el esquema completo** (tablas, campos, tipos, nombres de índices), leído de las cabeceras de los
   archivos sin ejecutar ningún programa de a2.
4. Se identificó de dónde sale cada entidad del contrato. **Zonas, clientes, facturas, renglones y cobros se
   pueden extraer**; **planes y contratos no**, porque a2 no guarda campos que el contrato v1.0 exige (§5).
5. a2 guarda los montos **en bolívares** y la tasa de cada factura; los USD se calculan con esa tasa.
6. a2 guarda la **fecha vacía como 1899-12-30**. El middleware ya la trata como ausente (corregido hoy).

---

## 1. Qué se recibió y cómo se analizó

| Archivo | Qué es | ¿Se usó? |
|---|---|---|
| `a2-data\a2Softway\` | Programa a2 + **carpeta de datos** `Empre001` + servidor `Server\a2Server.exe` | Sí |
| `a2-data\Database System Utility.exe` | Utilidad de Elevate Software para abrir tablas DBISAM, ver su estructura, ejecutar SQL y administrar el servidor | No se ejecutó |
| `a2Softway\` | Copia del programa (ejecutables, DLL, ayuda) | Solo para identificar la versión |
| `a2DiarioHM 2026-04-08 ….7z` | Respaldo de **a2 Contabilidad** (tablas `a2C…`: diario, activos, auxiliares) | No: no tiene datos de cobranza |
| `a2-data.zip`, `a2Softway.zip` | Los mismos datos comprimidos | No (se usó la versión descomprimida) |

**Método (100 % lectura y sin programas de a2):**
- Se leyeron las **cabeceras** de cada archivo `.dat` (definición de campos) y `.idx` (nombres de índices).
- Para entender los códigos internos (tipo de documento, estado…) se **contaron valores** sobre la copia.
- **Ningún dato personal** (nombres, RIF, correos, teléfonos, cuentas, referencias) se copió a esta
  documentación ni al repositorio: solo totales, códigos y nombres de campos.

**Formato de DBISAM deducido** (comprobado con la tabla de monedas, cuyo contenido es público: dólar a
889,58 Bs actualizado el 2026-11-19):
- Cabecera de 512 bytes, luego 768 bytes por campo (nombre, tipo, largo, posición) y registros de largo fijo.
- Antes de cada valor hay 1 byte que indica si es nulo.
- Fecha = días desde el 01-01-0001; fecha y hora = milisegundos desde esa fecha; texto en Windows-1252.

## 2. Infraestructura encontrada

| Elemento | Hallazgo |
|---|---|
| Programa | **a2 Herramienta Administrativa 13.01.0** (según `Leeme.txt` y los boletines) |
| Motor | **DBISAM**: archivos `.dat` / `.idx` / `.blb`, candados `dbisam.lck`. La estructura de la cabecera corresponde a DBISAM 4 (versión exacta por confirmar con a2Softway) |
| Servidor | `a2Softway\Server\a2Server.exe` + `a2Server.ini`: puerto **12005**, administración **12006**, escucha en **todas las direcciones** (`Server Address` vacío), `Configuration Password` y **`Encryption Password`** definidas, `Large File Support=1` |
| Usuarios del servidor | En `a2Server.scf` (cifrado con la contraseña de configuración). No se pudo leer, y no se intentó |
| Empresas | Una sola carpeta, `Empre001` (la lista de empresas está en `a2Softway\sempresas.dat`) |
| Datos actuales | `Empre001\Data`: 112 tablas con estructura legible. Las grandes: `Scuentasxcobrar` 154 MB, `SOperacionInv` 63 MB, `STransCuentas` 34 MB, `SDetalleVenta` 21 MB, `Sclientes` 9,5 MB |
| Histórico | `Empre001\HISTORIA\PERIODO_1…20` (cierres de ejercicio, 2–320 MB cada uno) y `CONCILIACIONES` |
| Licencia | `logger.log` muestra que a2 verifica su licencia en `http://app.a2softway.com.ve` (salida por el puerto 80). **No lo bloquee** al configurar el firewall |

> **Seguridad:** el servidor de a2 escucha en todas las direcciones. Si otros equipos de la oficina usan a2 contra
> esta VM, el 12005 puede estar abierto, pero **solo para la red local**. Nunca debe verse desde internet.
> `deploy/firewall.ps1` ahora lo revisa.

## 3. Tablas que interesan (resumen)

Esquema completo en [06-esquema-tablas-a2.md](06-esquema-tablas-a2.md). Filas contadas en la copia:

| Tabla | Filas | Qué guarda | Campos clave |
|---|---|---|---|
| `Szonas` | 18 | Zonas | `FZ_CODIGO`, `FZ_DESCRIPCION`, `FZ_STATUS` |
| `Sclientes` | 2.598 | Clientes | `FC_CODIGO`, `FC_RIF`, `FC_DESCRIPCION`, `FC_EMAIL`, `FC_TELEFONO`, `FC_DIRECCION1` (Memo), `FC_ZONA`, `FC_STATUS`, `FC_FECHAINICIO`, `FC_DIACORTE` |
| `Sinventario` | 884 | Artículos y servicios; los planes están en la categoría `COT` | `FI_CODIGO`, `FI_DESCRIPCION`, `FI_CATEGORIA`, `FI_STATUS` |
| `a2InvCostosPrecios` | 944 | 6 niveles de precio por artículo (Bs y moneda extranjera) | `FIC_CODEITEM`, `FIC_P01…P06PRECIOTOTALEXT` |
| `Scargosfijos` | 5.057 | Lo que se le factura cada mes a cada cliente (cliente + producto) | `FCF_CLIENTE`, `FCF_CODIGOPRODUCTO`, `FCF_PRECIO` (nivel 0–5), `BASE_AUTOINCREMENT` |
| `Scuentasxcobrar` | 99.022 | **Cuentas por cobrar**: facturas, deudas, pagos, notas (ago-2000 a 20-nov-2026) | `FCC_TIPOTRANSACCION`, `FCC_CODIGO` (cliente), `FCC_NUMERO`, `FCC_CODIGOUNICO`, `FCC_CODIGOUNICO2`, montos, `FCC_FACTORREFERENCIA` (tasa; en las facturas tipo 1 suele venir vacía) |
| `SOperacionInv` | 21.894 | Operaciones de venta (facturas = `FTI_TIPO` 11) | `FTI_DOCUMENTO`, `FTI_NUMEROCONTROL`, `FTI_FACTORREFERENCIA` |
| `SDetalleVenta` | 22.903 | Renglones de las facturas (`FDI_TIPOOPERACION` 11) | `FDI_DOCUMENTO`, `FDI_LINEA`, `FDI_CODIGO`, `FDI_CANTIDAD`, `FDI_PRECIOCONDESCUENTO` |
| `STransCuentas` | 65.567 | Movimientos de caja y banco de cada operación | `FE_DOCUMENTO` (referencia), `FE_CODECUENTA`, `FE_BANCOORIGEN`, `FE_MONTO`, `FE_FECHA` |
| `Sbancos` | 11 | Cuentas bancarias y cajas de la empresa | `FB_DESCRIPCION`, `FB_CUENTABANCO` |
| `Smoneda` | 3 | Monedas; la del dólar tiene la tasa vigente | `FM_SIMBOLO`, `FM_FACTOR`, `FM_LASTUPDATE` |

### Códigos de `Scuentasxcobrar.FCC_TIPOTRANSACCION`

| Código | Filas | Significado (deducido) | Evidencia |
|---|---|---|---|
| **1** | 27.741 | **Factura fiscal** (módulo de Ventas) | Todas van al libro de ventas; origen «Facturas en lote» en el 93 % (el resto, vacío o con un número); base + IVA 16 % = total en el 99,9 %; número único; las recientes existen todas en `SOperacionInv` tipo 11 |
| **54** | 34.159 | **Deuda del cliente** en cuentas por cobrar (origen «Factura» o «Notas de Débito») | Aquí está el saldo pendiente (3.418 con saldo). Su `FCC_CODIGOUNICO2` apunta a la factura tipo 1 (4.997 de 5.000: mismo cliente; 4.996, misma fecha) |
| **4** | 29.200 | **Pago / abono** | 26.951 (92 %) llevan el mismo cliente y número que una deuda tipo 54; 2.093 no tienen número |
| 2, 5, 6, 7, 9, 55 | 7.922 en total | Notas, retenciones, adelantos u otros | **Sin confirmar**; no se usan en los borradores |

## 4. De dónde sale cada entidad del contrato

Borradores listos para probar en `consultas/a2-dbisam/` (DBISAM SQL). **No se cargan solos**: se copian a
`consultas/<entidad>.sql` después de revisarlos y de pasar `npm run diagnostico` en la VM.

| Entidad | Origen en a2 | Confianza | Estado del borrador |
|---|---|---|---|
| ZONAS | `Szonas` | Alta | Listo para probar |
| PLANES | `Sinventario` (categoría `COT`) + `a2InvCostosPrecios` | Baja | **Bloqueado**: faltan velocidades (§5) |
| CLIENTES | `Sclientes` | Alta | Listo para probar |
| CONTRATOS | `Scargosfijos` + `Sclientes` | Baja | **Bloqueado**: faltan fecha de inicio y precio (§5) |
| FACTURAS | `Scuentasxcobrar` tipo 1 + `SOperacionInv` tipo 11 + deuda tipo 54 | Media | Listo para probar |
| RENGLONES | `SDetalleVenta` tipo 11 | Alta | Listo para probar |
| COBROS | `Scuentasxcobrar` tipo 4 → deuda 54 → factura 1 | Media | Listo para probar, **sin referencia ni banco** (§5) |
| TASAS | `Smoneda` (dólar) | Alta en el dato | **Decidir antes** (§5) |

### 4.1 Zonas
`FZ_CODIGO` (máx. 2 caracteres), `FZ_DESCRIPCION`, activa si `FZ_STATUS = 1` (5 de 18). El `FC_ZONA` de los
2.598 clientes coincide siempre con un `FZ_CODIGO`.

### 4.2 Planes
Los planes son artículos de `Sinventario` de la categoría `COT` (los más usados en cargos fijos: META50,
MILL8, MILL4, RES1MB, RES20…). La velocidad **solo está escrita en el nombre** («Plan Meta 50Mbps»,
«Plan Internet Residencial 1024kbps») y no existe velocidad de subida. `COT` incluye también cargos que no
son planes (p. ej. alquiler de equipo).

### 4.3 Clientes
`FC_STATUS = 1` es **ACTIVO**: de los 773 clientes con 1, 746 tuvieron factura en oct–nov 2026; de los 1.825
con 0, solo 46. a2 no tiene «suspendido». Hay RIF en 2.594 clientes, correo en 2.164 y teléfono en 2.521.
`FC_TELEFONO` admite 40 caracteres (21 clientes superan los 30 del contrato: se recortan) y
`FC_FECHAINICIO` está vacía en el 94 %.

### 4.4 Contratos
a2 no tiene contratos: tiene **cargos fijos** (`Scargosfijos`), un renglón por cliente y producto que se
factura cada mes (2.533 clientes, hasta 20 cargos por cliente). El borrador usa el autoincremento del cargo
como número (`CF-<n>`, único) y el estado del cliente. `FCF_STATUS` vale 1 en todas las filas y `FCF_VISIBLE`
no indica vigencia, así que no sirven como estado.

### 4.5 Facturas y renglones
- **Factura** = fila tipo 1 de `Scuentasxcobrar`: número (`FCC_NUMERO`, único), cliente, fecha, base
  (`FCC_BASEIMPONIBLE`), IVA (`FCC_MTOIMPUESTO1`, 16 %) y total (`FCC_MONTODOCUMENTO`), todo en bolívares.
- **Tasa** = `SOperacionInv.FTI_FACTORREFERENCIA` de la misma factura (tipo 11): está en el 100 % de las
  recientes. Montos en USD = bolívares ÷ tasa (ej.: 52.056,74 Bs ÷ 914,02 = 56,95 USD). **No** sirve la tasa
  de la factura fiscal (`FCC_FACTORREFERENCIA`): viene vacía en el 93 % de las recientes.
- **Saldo** = suma de `FCC_SALDODOCUMENTO` de las deudas tipo 54 (del mismo cliente) que apuntan a la factura.
  En 332 facturas desde junio-2026 hay más de una deuda por factura; por eso el borrador las suma. El 13 % de
  las recientes (213 de 1.612) no tiene deuda: para esas se usa el saldo de la propia factura, que en la copia
  es igual al total. Una factura reciente tiene saldo mayor que el total: el middleware la rechaza y la
  reporta en `npm run diagnostico`.
- El borrador agrupa por los **alias** de las columnas: DBISAM exige que todo lo del `GROUP BY` esté en el
  `SELECT`. Simulado sobre la copia: 1.612 facturas recientes, una fila por número, ninguna sin saldo.
- **Número de control** = `SOperacionInv.FTI_NUMEROCONTROL`.
- **Renglones** = `SDetalleVenta` tipo 11 (`FDI_DOCUMENTO` = número de factura en el 100 % de la muestra).
  `FDI_PRECIOCONDESCUENTO` es el precio unitario sin IVA (base = Σ precio × cantidad en 407 de 408 casos).

### 4.6 Cobros
Pago = fila tipo 4. Se une a su deuda tipo 54 por cliente + número y de ahí a la factura tipo 1 (solo si es del
mismo cliente: la API rechaza un cobro ligado a la factura de otro). El monto está en bolívares y se envía con
moneda `VES` (el contrato lo permite). El número del cobro es `A2-<FCC_CODIGOUNICO>` (único en toda la tabla).
De los 1.795 pagos recientes, 1.764 quedan con factura y 31 sin ella (no tienen número). En 16 el mismo cliente
tiene 2 o 3 deudas con ese número, de facturas distintas: el borrador agrupa por pago (una fila por cobro) y toma
la factura de número menor. `FCC_VIENEDE` parece una llave pero no lo es: solo tiene 2 valores.

**Referencia y banco**: están en `STransCuentas` (`FE_DOCUMENTO` = referencia del pago, `FE_BANCOORIGEN` = cuenta
del pagador, cuyos 4 primeros dígitos son el código del banco). El 74 % de los pagos recientes tiene ahí un
movimiento de **igual fecha y monto**, pero la llave exacta (`FE_OPERACIONAUTOINC`) es un contador que no
coincide con ninguna tabla revisada. Sin esa llave no se envía la referencia, para no asociar un pago a la
transferencia equivocada.

### 4.7 Tasas
`Smoneda`, fila del dólar: `FM_FACTOR` (tasa vigente) y `FM_LASTUPDATE` (cuándo se cambió). a2 **no guarda
historial**: solo la tasa actual.

## 5. Brechas con el contrato v1.0 (requieren una decisión)

| # | Brecha | Efecto | Opciones |
|---|---|---|---|
| 1 | **Planes sin velocidad** (bajada y subida son obligatorias) | Todos los planes se rechazan | a) Hacerlas opcionales en el contrato. b) Que el middleware las lea del nombre (`50Mbps`, `1024kbps`) y deje la subida igual a la bajada. c) Mantenerlas en la API, no en a2 |
| 2 | **Contratos sin fecha de inicio** (obligatoria) | Todos los contratos se rechazan | a) Hacerla opcional. b) Usar la fecha de la primera factura del cliente |
| 3 | **Precio del plan/contrato** | Sin precio no hay contrato | Confirmar con quien opera a2 qué nivel de precio (`FCF_PRECIO` 0–5) se cobra y si `P0nPRECIOTOTALEXT` está en USD |
| 4 | **Cobros sin referencia ni banco** | La conciliación automática pierde su mejor criterio | Que a2Softway confirme cómo se une un pago con su movimiento en `STransCuentas` |
| 5 | **Tasa de a2 contra la del BCV** | En la API (rama dev) la tasa de a2 reemplaza a la del BCV de esa fecha | Decidir si se envía. La de a2 la carga una persona y no siempre es la del BCV (889,58 en `Smoneda` y 914,02 en las facturas del 17-nov) |
| 6 | **Facturas sin tasa** | Las que no la tengan se omiten (`FTI_FACTORREFERENCIA > 1`) | En la muestra reciente no falta ninguna |
| 7 | **Anuladas** | El campo `anulada` no se envía | Las anulaciones están en `Data\Anulaciones` (tablas aparte); revisar si hace falta |

## 6. Cómo conectarse (actualiza la sección 0-bis de 01)

1. **Modo remoto** contra el servidor de a2 en la misma VM: `ConnectionType=Remote`, `RemoteIPAddress=127.0.0.1`,
   `RemotePort=12005`.
2. **Cifrado**: `RemoteEncryption=True` y `RemoteEncryptionPassword` = la `Encryption Password` de
   `a2Server.ini`. Si no coincide, el servidor rechaza la conexión.
3. **Usuario de solo lectura** en el servidor DBISAM: lo crea quien administra a2, desde su herramienta o con la
   utilidad de administración, usando la contraseña de configuración. **No use el usuario administrador.**
4. **Catálogo** (base de datos): el nombre con que el servidor publica la carpeta `Empre001\Data`. Se ve en la
   utilidad de administración del servidor; pregúntelo a a2Softway si no lo encuentra.
5. Pruebe con `scripts/extraer-esquema.ps1` (solo estructura) y luego con `npm run diagnostico`.

> **Para pruebas sin tocar el servidor**: la utilidad `Database System Utility.exe` abre una **copia** de
> `Empre001\Data` en modo local. Úsela sobre la copia, nunca sobre la carpeta en producción.

## 7. Qué falta confirmar (con a2Softway o con quien opera a2)

1. Nombre del **catálogo** del servidor, y creación de un **usuario de solo lectura**.
2. Si hay **licencia del driver ODBC de DBISAM** para este uso.
3. Significado de los tipos de transacción 2, 5, 6, 7, 9 y 55.
4. Cómo se une un pago (tipo 4) con su movimiento bancario en `STransCuentas`.
5. Qué **nivel de precio** se cobra a cada cliente y en qué moneda está.
6. Las decisiones de la sección 5 (las toma E-Winet, no a2).
