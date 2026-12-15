# 04 · Hallazgos en los archivos de a2 (análisis del 2026-12-08 y 2026-12-09)

Resultado de revisar la copia de a2 entregada (`a2-data`, `a2Softway` y un `.7z`): hechos verificados sobre los
archivos reales. Dónde están los datos y cómo conectarse está en [01](01-metodo-de-extraccion.md); el esquema de las
112 tablas, en [05-esquema-tablas-a2.md](05-esquema-tablas-a2.md); las consultas, en `src\fuentes\consultasA2.ts`.

## Resumen

1. a2 usa **DBISAM 4** y trae su propio servidor (`a2Server.exe`, puerto **12005**, administración **12006**,
   conexión cifrada). Según su configuración, las PCs abren las tablas directo en la carpeta compartida `S:`; si
   a2Server está en uso o no se confirma en la VM con `deploy\revisar-vm.ps1` ([01](01-metodo-de-extraccion.md) §3).
2. Los datos de la empresa están en `Empre001\Data` (≈1,2 GB); en producción, en
   `\\172.16.0.252\A2\A2SOFTWAY\EMPRE001\DATA`. Los ejercicios cerrados, en `Empre001\HISTORIA\PERIODO_1` a `PERIODO_20`.
3. Ya tenemos **el esquema completo** (tablas, campos, tipos, nombres de índices), leído de las cabeceras de los
   archivos sin ejecutar ningún programa de a2.
4. Se identificó de dónde sale cada entidad del contrato. **Zonas, clientes, facturas, renglones y cobros se
   pueden extraer**; **planes y contratos no**, porque a2 no guarda campos que el contrato v1.0 exige (§5).
5. a2 guarda los montos **en bolívares** y la tasa de cada factura; los USD se calculan con esa tasa.
6. a2 guarda la **fecha vacía como 1899-12-30**. El middleware la trata como ausente.
7. El **formato de los archivos se descifró por completo** (§2.1), memos incluidos: el middleware los lee con su
   propio lector, sin el driver ODBC de pago ([01](01-metodo-de-extraccion.md) §4).

---

## 1. Cómo se analizó

Qué hay en cada carpeta recibida: [01](01-metodo-de-extraccion.md) §1. Se usó `a2-data\a2Softway\` (a2 instalado
con los datos de `Empre001`); de `a2Softway\a2Softway\`, solo su configuración de empresas y la versión. El `.7z`
(a2 Contabilidad) no tiene datos de cobranza.

**Método (100 % lectura y sin programas de a2):**
- Se leyeron las **cabeceras** de cada archivo `.dat` (definición de campos) y `.idx` (nombres de índices).
- Para entender los códigos internos (tipo de documento, estado…) se **contaron valores** sobre la copia.
- **Ningún dato personal** (nombres, RIF, correos, teléfonos, cuentas, referencias) se copió a esta
  documentación ni al repositorio: solo totales, códigos y nombres de campos.

**Formato de DBISAM:** se dedujo de los bytes de las tablas y se comprobó primero con la tabla de monedas, cuyo
contenido es público (dólar a 889,58 Bs actualizado el 2026-11-19). El detalle está en §2.1.

## 2. Infraestructura encontrada

| Elemento | Hallazgo |
|---|---|
| Programa | **a2 Herramienta Administrativa 13.01.0** (según `Leeme.txt` y los boletines) |
| Motor | **DBISAM 4** (por la estructura de la cabecera; versión exacta por confirmar con a2Softway): archivos `.dat` / `.idx` / `.blb`. Tablas sin cifrar y con la firma estándar de DBISAM (`DBISAM_SIG`) |
| Candados | a2 (`A2Admin.exe`, sus DLL y `a2Server.exe`) usa el archivo **`a2Server.lck`**, no el `dbisam.lck` predeterminado. En la carpeta de datos de la copia están los dos. El lector del middleware no usa ninguno ([01](01-metodo-de-extraccion.md) §6) |
| Servidor | `a2Softway\Server\a2Server.exe` + `a2Server.ini`: puerto **12005**, administración **12006**, escucha en **todas las direcciones** (`Server Address` vacío), `Configuration Password` y **`Encryption Password`** definidas, `Large File Support=1`. Su registro muestra que se ha usado |
| Usuarios del servidor | En `a2Server.scf` (cifrado con la contraseña de configuración). No se pudo leer, y no se intentó |
| Empresas | Una sola, `Empre001`. El registro `sempresas.dat` (carpeta del programa) guarda la carpeta de datos (`FE_DIRDATOS`), el tipo de conexión (`FE_TIPOCONEXION` = 0) y la dirección de a2Server (`127.0.0.1:12005`). En producción: `\\172.16.0.252\A2\A2SOFTWAY\EMPRE001\DATA\`, la carpeta que las PCs ven como `S:` |
| Lectura desde fuera de a2 | No hay driver ODBC de DBISAM en las carpetas recibidas, y el de Elevate Software es de pago. El middleware usa su propio lector (§2.1). La única alternativa de código abierto, *pydbisam*, no lee memos ([01](01-metodo-de-extraccion.md) §4) |
| Datos actuales | `Empre001\Data`: 112 tablas con estructura legible. Las grandes: `Scuentasxcobrar` 154 MB, `SOperacionInv` 63 MB, `STransCuentas` 34 MB, `SDetalleVenta` 21 MB, `Sclientes` 9,5 MB |
| Histórico | `Empre001\HISTORIA\PERIODO_1…20` (cierres de ejercicio, 2–320 MB cada uno) y `CONCILIACIONES` |
| Licencia | `logger.log` muestra que a2 verifica su licencia en `http://app.a2softway.com.ve` (salida por el puerto 80). **No lo bloquee** al configurar el firewall |

> **Seguridad:** el servidor de a2 escucha en todas las direcciones. Si otros equipos de la oficina usan a2 contra
> esta VM, el 12005 puede estar abierto, pero **solo para la red local**. Nunca debe verse desde internet.
> `deploy\revisar-vm.ps1` lo revisa.

### 2.1 Formato de los archivos (lo que usa el lector del middleware)

Descifrado sobre la copia, leyendo los bytes de las tablas, sin programas de a2 ni de Elevate Software. Lo
implementa `src\fuentes\dbisam.ts`; `tests\tablaDbisam.ts` escribe tablas de prueba con este mismo formato.

**`<tabla>.dat`** (números en hexadecimal, enteros en little-endian):

| Posición | Bytes | Qué es |
|---|---|---|
| `0x09` | 16 | Firma de DBISAM 4: `8abe8e592364cb403d71d2e3bc64d001`. Igual en las 112 tablas (no están cifradas) |
| `0x29` | 4 | Registros vigentes. Coincide con los leídos en las 7 tablas que usa el middleware |
| `0x2D` | 2 | Bytes por registro |
| `0x2F` | 2 | Cantidad de campos |
| `0x3F` | 8 | Marca de la última modificación. El lector la compara antes y después de leer |
| `0x200` | 768 por campo | Descriptor: `+0x02` largo del nombre, `+0x03` nombre (Windows-1252; hay nombres con tilde), `+0xA4` tipo, `+0xA5` subtipo, `+0xA6` largo declarado, `+0xA9` bytes del valor, `+0xAC` posición en el registro |

Después vienen los registros, de largo fijo. Si el byte 0 de un registro no es 0, el registro está borrado (en la
copia no hay ninguno). En la posición de cada campo hay 1 byte de nulo (0 = nulo) y después el valor.

| Tipo | Qué es | Cómo se guarda |
|---|---|---|
| 1 | Texto | largo + 1 bytes, termina en 0, Windows-1252 |
| 2 | Fecha | entero de 4 bytes: días, con el 01-01-0001 como día 1 (el 01-01-1970 es el día 719.163) |
| 3 | Memo | 4 bytes con el primer bloque en el `.blb` y 4 con el id del memo. Subtipo 22 = texto; 0 y 26 = binario |
| 4 | Lógico | 2 bytes; distinto de 0 = verdadero (en toda la copia, estos campos solo tienen 0 o 1). `FZ_STATUS`, `FC_STATUS` y `FI_STATUS` son de este tipo |
| 5 | Entero corto | 2 bytes con signo (llegan a 6.949 en la copia) |
| 6 | Entero | 4 bytes con signo (subtipo 29 = autoincremento) |
| 7 | Real | número IEEE de 8 bytes (subtipo 21 = moneda) |
| 8 | BCD | No se usa en las consultas; el lector no lo lee |
| 10 | Hora | entero de 4 bytes: milisegundos desde la medianoche |
| 11 | Fecha y hora | número IEEE de 8 bytes: milisegundos desde el 31-12-0000 |

**`<tabla>.blb`** (memos): bloques de 512 bytes. Cada bloque empieza con el bloque anterior (`0x00`), el siguiente
(`0x04`, 0 = último) y los bytes de datos que lleva (`0x08`); el primero, además, con el id del memo (`0x0A`) y el
largo total (`0x0E`). Los datos van desde el byte 18 (494 por bloque). Comprobado con un memo de 590 bytes (dos
bloques) y con las direcciones de los clientes (2.593 de 2.598 tienen).

**`<tabla>.idx`** (índices): el lector no los usa.

## 3. Tablas que interesan (resumen)

Esquema completo en [05-esquema-tablas-a2.md](05-esquema-tablas-a2.md). Filas contadas en la copia:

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

Consultas en `src\fuentes\consultasA2.ts` (TypeScript sobre el lector propio), validadas sobre la copia. Las
activas están en `ENTIDADES` por defecto; las pendientes no, hasta resolver lo que indica la tabla. La prueba con
la base real es `dist\diagnostico.js` en la VM.

| Entidad | Origen en a2 | Confianza | Consulta |
|---|---|---|---|
| ZONAS | `Szonas` | Alta | `zonas` |
| PLANES | `Sinventario` (categoría `COT`) + `a2InvCostosPrecios` | Baja | `planes` (pendiente): faltan velocidades (§5) |
| CLIENTES | `Sclientes` | Alta | `clientes` |
| CONTRATOS | `Scargosfijos` + `Sclientes` | Baja | `contratos` (pendiente): faltan fecha de inicio y precio (§5) |
| FACTURAS | `Scuentasxcobrar` tipo 1 + `SOperacionInv` tipo 11 + deuda tipo 54 | Media | `facturas` |
| RENGLONES | `SDetalleVenta` tipo 11 | Alta | `facturas_renglones` |
| COBROS | `Scuentasxcobrar` tipo 4 → deuda 54 → factura 1 | Media | `cobros`, **sin referencia ni banco** (§5) |
| TASAS | `Smoneda` (dólar) | Alta en el dato | `tasas` (pendiente): decidir antes (§5) |

### 4.1 Zonas
`FZ_CODIGO` (máx. 2 caracteres), `FZ_DESCRIPCION`, activa si `FZ_STATUS` (lógico) es verdadero (5 de 18). El `FC_ZONA` de los
2.598 clientes coincide siempre con un `FZ_CODIGO`.

### 4.2 Planes
Los planes son artículos de `Sinventario` de la categoría `COT` (los más usados en cargos fijos: META50,
MILL8, MILL4, RES1MB, RES20…). La velocidad **solo está escrita en el nombre** («Plan Meta 50Mbps»,
«Plan Internet Residencial 1024kbps») y no existe velocidad de subida. `COT` incluye también cargos que no
son planes (p. ej. alquiler de equipo).

### 4.3 Clientes
`FC_STATUS` (lógico) verdadero es **ACTIVO**: de los 773 clientes activos, 746 tuvieron factura en oct–nov 2026;
de los 1.825 inactivos, solo 46. a2 no tiene «suspendido». Hay RIF en 2.594 clientes, correo en 2.164 y teléfono en 2.521.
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
  es igual al total. 21 facturas de toda la historia (12 de 2025 y 9 de 2026, una de ellas reciente) tienen saldo
  mayor que el total: el middleware las rechaza y las reporta en el registro y en `dist\diagnostico.js`.
- La consulta agrupa por factura y suma las deudas: una fila por número. Sobre la copia salen 19.945 facturas
  en toda la historia, con 19.945 números distintos, y ninguna reciente queda sin saldo.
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

## 6. Qué falta confirmar (con a2Softway o con quien opera a2)

1. Que a2 cambia la **marca de la cabecera** cada vez que guarda (la copia está quieta; se comprueba en la VM,
   [03](03-instalacion-windows-2008r2.md) paso 9).
2. Si a2Softway piensa cambiar la versión de DBISAM o cifrar las tablas: el lector dejaría de leerlas (lo avisa en
   vez de leer mal).
3. Significado de los tipos de transacción 2, 5, 6, 7, 9 y 55.
4. Cómo se une un pago (tipo 4) con su movimiento bancario en `STransCuentas`.
5. Qué **nivel de precio** se cobra a cada cliente y en qué moneda está.
6. Las decisiones de la sección 5 (las toma E-Winet, no a2).
