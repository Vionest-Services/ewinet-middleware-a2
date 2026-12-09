# 01 · Método correcto para extraer los datos de la base de datos de a2

> **Alcance de este documento.** Evalúa cómo leer los datos de a2Softway sin tocarlos y dice, paso a
> paso, qué hacer en la máquina virtual para dejar el middleware listo. Lo ejecuta usted en la VM; yo no
> tengo acceso a ella.

> **Actualización 2026-12-08.** Ya se revisó una copia de los archivos de a2: el motor es DBISAM con su
> propio servidor (`a2Server.exe`, puerto 12005, conexión cifrada), y ya se conocen las tablas y los campos.
> Lo verificado está en [05-hallazgos-a2.md](05-hallazgos-a2.md), el esquema completo en
> [06-esquema-tablas-a2.md](06-esquema-tablas-a2.md) y las consultas borrador en `consultas/a2-dbisam/`.
> Donde este documento y el 05 no coincidan, **manda el 05**.

## 0. Lo que sé y lo que NO sé (léalo primero)

Cuando se escribió este documento no se conocía el motor ni el esquema de a2 (hoy sí: ver el 05). La regla
sigue en pie: no se inventan nombres de tablas ni de columnas, porque una consulta con un nombre inventado
falla o, peor, devuelve datos equivocados a una plataforma que cobra. Por eso el middleware se construyó así:

- Las **consultas SQL viven en archivos** (`consultas/<entidad>.sql`) con una plantilla por entidad
  (`consultas/plantillas/`). Cuando usted me entregue el esquema (paso 2), se llenan con los nombres reales.
- El **motor es intercambiable** (`A2_DB_MOTOR`): SQL Server, Firebird, PostgreSQL, MySQL/MariaDB o archivos
  JSON. Todo lo demás (normalización, comparación, envío, seguridad) es igual para cualquiera.

Lo que **sí** está resuelto y probado (pruebas automáticas + prueba contra la API real): normalización de
tipos, detección de cambios, envío en lotes con reintentos, JWT, guardia de solo lectura y operación 24/7.
Lo único que falta, y que solo se puede hacer en la VM, es **conectar el middleware a la base real y escribir
las consultas con las tablas de a2**.

## 0-bis. Su caso: la base de datos de a2 es DBISAM

Lo que usted encontró (DBISAM) cambia el plan. **DBISAM** es un motor de base de datos embebido para Delphi
(Elevate Software) que guarda cada tabla como archivos dentro de una carpeta. Lo siguiente está **verificado en los
manuales oficiales** (se descargaron y leyeron el manual de DBISAM 4 y el del driver ODBC); lo no verificado está marcado.

### Hechos verificados

| Tema | Qué dice el manual |
|---|---|
| Archivos | Cada tabla: datos `.dat`, índices `.idx`, BLOB `.blb`. Una **carpeta = una base de datos** |
| Dos formas de usarlo | **Local** (la aplicación abre la carpeta directamente, sin servidor) o **Remoto** (servidor DBISAM, puerto **12005**; administración **12006**) |
| Varios usuarios | Es lo normal: los candados los hace el sistema operativo sobre el archivo oculto `dbisam.lck` de la carpeta. Leer desde otro proceso **por el motor (driver ODBC)** es un acceso soportado |
| Efecto de leer | Una lectura toma **candados de lectura** que frenan las *escrituras* de a2 mientras dura. Con índices son milisegundos; un `WHERE` sin índice recorre la tabla entera: **es el riesgo real** |
| Solo lectura | El driver ODBC tiene `ReadOnly`. Con archivos marcados de solo lectura en el sistema operativo, DBISAM lee además mucho más rápido |
| Driver ODBC | Existe uno oficial y es **de 32 bits**: se configura con `C:\Windows\SysWOW64\odbcad32.exe`. Modos `ConnectionType=Local` (carpeta) o `Remote` (servidor, `RemoteHostName/RemoteIPAddress/RemotePort`) |
| SQL | Dialecto propio. Fechas: `'AAAA-MM-DD'` (justo lo que genera `:desde`). Soporta `JOIN`, subconsultas en `WHERE`, `CASE`, `CAST`, `COALESCE`, `TRIM`, `SUBSTRING`. **No confíe en `WITH`/CTE** |
| Cifrado | Una tabla puede tener **contraseña** (Blowfish en la v4). Sin esa clave no se puede leer |
| Respaldo nativo | El `Backup` de DBISAM produce un archivo que se restaura con el propio motor; no es una carpeta lista para leer |
| **Verificado en sus archivos (2026-12-08)** | a2 **trae su propio servidor** DBISAM (`a2Softway\Server\a2Server.exe`, 12005/12006) con la **conexión cifrada** (`Encryption Password` en `a2Server.ini`). Las tablas **no** están cifradas (se leyeron en claro). La cabecera corresponde a DBISAM 4; la versión exacta, por confirmar con a2Softway. Detalle en [05](05-hallazgos-a2.md) |

### Cómo lo lee el middleware (ya construido y probado)

`A2_DB_MOTOR=odbc`: el servicio ejecuta un **lector de PowerShell de 32 bits** (`scripts/odbc-leer.ps1`) que usa el
DSN/driver ODBC, corre **un `SELECT`** y devuelve JSON. Se eligió así porque el driver de DBISAM es de 32 bits y no se
puede cargar desde Node.js de 64 bits; el PowerShell de 32 bits ya viene con Windows y no hay módulos nativos que compilar.
Probado de punta a punta con el driver ODBC de texto de Windows (también de 32 bits): acentos, comillas, decimales,
fechas y errores. **No se ha probado contra DBISAM real** (no tengo acceso): esa prueba es `npm run diagnostico` en la VM.

### Árbol de decisión (haga primero el diagnóstico de más abajo)

**Su caso es la rama «SÍ»**: en sus archivos está el servidor de a2 (`a2Server.exe`) configurado en el 12005.
Confírmelo en la VM con el paso 1 del diagnóstico.

```
¿Hay un servidor DBISAM escuchando (puerto 12005)?
 ├─ SÍ  → ConnectionType=Remote, ReadOnly=True, usuario de solo lectura, RemoteEncryption=True con la
 │        Encryption Password de a2Server.ini. Lo mejor: el servidor coordina el acceso.   ← SU CASO
 └─ NO (acceso local a la carpeta)
      ├─ ¿Tablas con contraseña? → pedir la clave/lectura a a2Softway
      ├─ Opción 1 (recomendada): leer una COPIA de la carpeta
      │     robocopy de .dat/.idx/.blb desde una instantánea de Windows (VSS) cada 10 min;
      │     ODBC Local sobre la copia. a2 no se entera.
      └─ Opción 2: ODBC Local sobre la carpeta ORIGINAL con ReadOnly=True y consultas con índices.
            Más fresca, pero compite por candados con a2: úsela solo tras medir.
```

**Por qué la copia en modo local:** el único daño posible a a2 es *retrasar* sus escrituras por candados; una copia lo
evita. Costo: frescura de 10 min (igual que el ciclo) y el tiempo de copiar (mida el tamaño de las tablas grandes).
Tome la copia de una **instantánea VSS** para que sea consistente; si una tabla de la copia da error al abrirla, repita la copia.

**Alternativas** (pregunte a a2Softway): una exportación programada a CSV, o un acceso oficial de lectura (ODBC con usuario propio / API).
**Descartado:** interpretar los `.dat` a mano (formato propietario, índices, BLOB, cifrado) y escribir cualquier cosa en la carpeta de a2.

### Licencia y permisos
- El **driver ODBC de DBISAM tiene licencia** de Elevate Software: confirme con a2Softway si ya cubre este uso.
- Si las tablas están **cifradas**, la clave la tiene a2Softway; no se intenta romper.
- Pida **por escrito** a a2Softway autorización para leer su base desde otro programa y confirmación de la **versión de DBISAM**.

### Diagnóstico específico (ejecútelo en la VM, PowerShell como administrador)

```powershell
# 1) ¿Hay un servidor DBISAM? (12005 = normal, 12006 = administración)
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 12005,12006 } | Select-Object LocalAddress, LocalPort, OwningProcess
```

```powershell
# 2) Carpetas con tablas DBISAM (.dat/.idx/.blb) y su archivo de candados
Get-ChildItem D:\ -Recurse -Force -ErrorAction SilentlyContinue -Include *.dat,*.idx,*.blb,dbisam.lck | Group-Object DirectoryName | Sort-Object Count -Descending | Select-Object -First 10 Count, Name
```

```powershell
# 3) Tablas más grandes de la carpeta de datos (cuánto pesaría una copia)
Get-ChildItem "<CARPETA_DE_DATOS>" -Filter *.dat | Sort-Object Length -Descending | Select-Object -First 15 Name, @{n='MB';e={[int]($_.Length/1MB)}}, LastWriteTime
```

```powershell
# 4) ¿Driver ODBC de DBISAM instalado? ¿DSN que ya usa a2?
Get-OdbcDriver | Where-Object Name -match 'DBISAM' | Format-List Name, Platform
Get-OdbcDsn | Where-Object { $_.DriverName -match 'DBISAM' } | Format-List Name, DsnType, Platform, Attribute
```

Si el paso 4 no muestra nada, el driver ODBC **no está instalado** y hay que obtenerlo (ver «Licencia»).
**Respóndame con:** (a) ¿hay algo en 12005?, (b) carpeta de datos y tamaño de las tablas más grandes, (c) ¿hay driver ODBC y de qué versión?, (d) ¿alguna tabla pide contraseña?

### Crear el origen de datos (DSN) de SOLO LECTURA

1. Abra el administrador **de 32 bits**: `C:\Windows\SysWOW64\odbcad32.exe` (el de 64 bits no ve el driver).
2. **DSN de sistema → Agregar → DBISAM 4 ODBC Driver** (nombre sugerido `a2lectura`).
3. **Remoto (su caso)**: IP `127.0.0.1`, puerto `12005`, el **catálogo** con que el servidor publica `Empre001\Data`,
   un usuario de **solo lectura** del servidor, **conexión cifrada** activada con la `Encryption Password` de
   `a2Server.ini` (si no coincide, el servidor rechaza la conexión) y **solo lectura** (`ReadOnly=True`).
   Local (solo para una copia): carpeta de la **copia** (Opción 1) o de la base original (Opción 2), con `ReadOnly=True`.
4. En `.env`:
   ```ini
   A2_DB_MOTOR=odbc
   A2_ODBC_CONEXION=DSN=a2lectura
   A2_ODBC_SQL_PRUEBA=SELECT COUNT(*) FROM <una_tabla_pequeña_real>
   ```

### Prueba de impacto
Con a2 en uso normal, ejecute `npm run diagnostico` y mire los milisegundos de cada consulta mientras alguien factura.
Si a2 se siente lento, pase a la **Opción 1 (copia)**. Escriba cada consulta con `WHERE` sobre **columnas indexadas**.

---

## 1. Decisión recomendada (caso general)

**Leer con consultas `SELECT` contra la base de datos en vivo, usando un usuario creado solo para eso, con
permiso únicamente de lectura, en una conexión de solo lectura y sin bloquear a los usuarios de a2.**

| # | Método | ¿Cumple "solo lectura"? | Frescura | Riesgo para a2 | Veredicto |
|---|---|---|---|---|---|
| **A** | **`SELECT` en vivo con usuario de solo lectura** | Sí (permisos del motor + guardia en el código) | Minutos (cada 10 min) | Bajo si se usa lectura sin bloqueo y consultas acotadas | **Recomendado** |
| B | Leer de una **copia restaurada del respaldo** en otra instancia | Sí, a2 ni se entera | = antigüedad del respaldo (horas) | Ninguno | **Contingencia y carga inicial** (no cumple "cada 10 min" salvo respaldos muy frecuentes) |
| C | **Réplica de lectura** (secundario legible, réplica en streaming, `nbackup`) | Sí | Segundos–minutos | Ninguno sobre a2, pero hay que montarla | Mejor opción **si el volumen crece** o si A molesta en horas pico |
| D | Triggers, CDC o *Change Tracking* en la base de a2 | **No**: hay que modificar/escribir en la base de a2 | Inmediata | Medio–alto (cambia el esquema del proveedor y puede romper su garantía) | **Descartado** (regla 1) |
| E | Copiar/abrir los archivos de datos (`.mdf`, `.fdb`, `.dbf`…) con el motor encendido | Sí en teoría | Variable | **Alto**: lectura inconsistente, bloqueos, corrupción de la copia | **Descartado** |
| F | Exportaciones/reportes o API propios de a2Softway (si su versión los trae) | Sí | Depende | Bajo | Alternativa **si a2Softway lo permite por contrato**; confirmar con el proveedor |
| G | *Webhooks* nativos de a2 | — | — | — | No tengo evidencia de que a2 los ofrezca. **Preguntar a a2Softway**; si existieran, el middleware ya tiene el endpoint `POST /v1/sincronizar` para recibirlos |

**Sobre "webhooks o captura de eventos":** sin tocar la base de a2 (regla 1) la única forma segura de
"capturar eventos" es **comparar** (método A + huellas). Es exactamente lo que se implementó: cada 10 minutos
se lee, se calcula una huella (SHA-256) por registro, se compara con lo último enviado y **solo viaja lo que
cambió**. Si nada cambió, no se envía ni una petición de datos.

### Por qué A y no B para el día a día
B (restaurar el respaldo) deja los datos con la antigüedad del respaldo; para "cada 10 minutos" haría falta
restaurar cada 10 minutos, que es más pesado para la VM que leer en vivo. B sí es ideal para: (1) **ensayar
las consultas** sin ningún riesgo, y (2) la **carga inicial** si el volumen histórico es muy grande.

## 2. Qué hace el middleware para no afectar a a2

1. **Doble barrera de solo lectura.** (a) El usuario de la base de datos solo tiene `SELECT`.
   (b) El código rechaza, al arrancar, cualquier consulta que no sea un `SELECT`/`WITH…SELECT` de una sola
   sentencia (bloquea `INSERT/UPDATE/DELETE/MERGE/DROP/ALTER/CREATE/TRUNCATE/EXEC/SELECT…INTO/OPENROWSET…`).
2. **Conexión de solo lectura según el motor:** SQL Server `ReadOnly intent` + `READ UNCOMMITTED`; PostgreSQL
   `default_transaction_read_only=on`; MySQL `SET SESSION TRANSACTION READ ONLY`; Firebird transacción
   `READ_COMMITTED_READ_ONLY`.
3. **Sin bloquear a quienes facturan:** lectura sin bloqueos compartidos (SQL Server `READ UNCOMMITTED`,
   Firebird/PostgreSQL leen por versión de registro y no bloquean).
4. **Lecturas acotadas:** clientes, contratos y catálogos se leen completos (son pocos miles); **facturas y
   cobros solo desde `hoy − 90 días` más lo que todavía tenga saldo**. Una pasada completa al día (3:00 a. m.,
   hora de Caracas) corrige cualquier desfase.
5. **Un solo lector a la vez** y un máximo de 3 conexiones al motor (`A2_DB_POOL`).
6. **Si la API de E-Winet no responde, no se toca la base de a2** (primero se prueba la API).

> **Nota sobre `READ UNCOMMITTED` (SQL Server):** puede leer una fila a mitad de una transacción de a2. Eso
> es aceptable aquí porque la API vuelve a validar cada registro y el siguiente ciclo (10 min) corrige
> cualquier lectura intermedia. Si prefiere lecturas 100 % consistentes y SQL Server está en modo
> `READ_COMMITTED_SNAPSHOT`/`SNAPSHOT`, cambie la sentencia en `src/fuentes/controladores.ts` (tampoco bloquea).

## 3. Procedimiento en la máquina virtual

### Paso 1 · Identificar el motor y dónde están los datos

En PowerShell **como administrador**, en la VM:

```powershell
# 1) Servicios de bases de datos instalados
Get-Service | Where-Object { $_.Name -match 'sql|firebird|postgres|mysql|maria|interbase|oracle' -or $_.DisplayName -match 'SQL|Firebird|Postgre|MySQL|Maria' } |
  Select-Object Status, Name, DisplayName

# 2) Puertos en escucha (1433 SQL Server · 3050 Firebird · 5432 PostgreSQL · 3306 MySQL/MariaDB)
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 1433,1434,3050,5432,3306 } |
  Select-Object LocalAddress, LocalPort, OwningProcess

# 3) Archivos de datos y respaldos en la partición de datos (ajuste la letra de la unidad)
Get-ChildItem D:\ -Recurse -ErrorAction SilentlyContinue -Include *.mdf,*.ldf,*.bak,*.fdb,*.gdb,*.fbk,*.dbf,*.backup,*.sql,*.dump |
  Sort-Object Length -Descending | Select-Object -First 30 FullName, @{n='MB';e={[int]($_.Length/1MB)}}, LastWriteTime
```

| Si encuentra… | Motor | `A2_DB_MOTOR` |
|---|---|---|
| Servicio `MSSQL$…` / puerto 1433, archivos `.mdf` `.ldf` `.bak` | SQL Server | `mssql` |
| Servicio `Firebird…` / puerto 3050, archivos `.fdb` `.gdb` `.fbk` | Firebird | `firebird` |
| Servicio `postgresql-x64-…` / puerto 5432 | PostgreSQL | `postgres` |
| Servicio `MySQL`/`MariaDB` / puerto 3306 | MySQL / MariaDB | `mysql` |
| Carpeta con `.dat` / `.idx` / `.blb` y `dbisam.lck` (**su caso: DBISAM**) | DBISAM (motor de archivos de Delphi) | `odbc`: ver la sección **0-bis** |
| Solo archivos `.dbf` / `.mdb` sin servicio | Otro motor de archivos | `odbc` con el driver correspondiente, o exportación |

Además, anote **el nombre de la base de datos** y mire cómo se conecta a2: el cliente de a2 suele guardar la
cadena de conexión en un `.ini`/`.config` de su carpeta de instalación o en un origen ODBC
(`odbcad32.exe` → *DSN de sistema*). **No me copie contraseñas**: solo el motor, el servidor/puerto y el nombre
de la base.

### Paso 2 · Crear el usuario de SOLO LECTURA (lo ejecuta usted en el motor)

Use una contraseña larga y única (≥ 24 caracteres) y guárdela solo en el `.env` del middleware. Sustituya
`<BASE_A2>` y `<CLAVE_LARGA>`.

**SQL Server** (en SSMS o `sqlcmd`, con un usuario administrador):
```sql
CREATE LOGIN mw_ewinet_lectura WITH PASSWORD = '<CLAVE_LARGA>', CHECK_POLICY = ON;
USE [<BASE_A2>];
CREATE USER mw_ewinet_lectura FOR LOGIN mw_ewinet_lectura;
ALTER ROLE db_datareader ADD MEMBER mw_ewinet_lectura;      -- solo SELECT en todas las tablas
DENY INSERT, UPDATE, DELETE, ALTER, EXECUTE TO mw_ewinet_lectura;   -- cinturón y tirantes
```
**PostgreSQL**:
```sql
CREATE ROLE mw_ewinet_lectura LOGIN PASSWORD '<CLAVE_LARGA>';
GRANT CONNECT ON DATABASE <base_a2> TO mw_ewinet_lectura;
GRANT USAGE ON SCHEMA public TO mw_ewinet_lectura;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO mw_ewinet_lectura;
ALTER ROLE mw_ewinet_lectura SET default_transaction_read_only = on;
```
**MySQL / MariaDB**:
```sql
CREATE USER 'mw_ewinet_lectura'@'127.0.0.1' IDENTIFIED BY '<CLAVE_LARGA>';
GRANT SELECT ON <base_a2>.* TO 'mw_ewinet_lectura'@'127.0.0.1';
```
**Firebird** (Firebird no tiene un rol "solo lectura" global: se concede `SELECT` por tabla; genere las
sentencias y ejecútelas con `isql` como `SYSDBA`):
```sql
-- crear el usuario (Firebird 3+)
CREATE USER mw_ewinet_lectura PASSWORD '<CLAVE_LARGA>';
-- generar un GRANT por tabla de usuario:
SELECT 'GRANT SELECT ON "' || TRIM(RDB$RELATION_NAME) || '" TO mw_ewinet_lectura;'
  FROM RDB$RELATIONS WHERE COALESCE(RDB$SYSTEM_FLAG,0) = 0 AND RDB$VIEW_BLR IS NULL;
-- ejecute las sentencias que devuelva
```

**Compruebe que de verdad no puede escribir** (debe fallar con "permiso denegado"): conéctese con ese usuario e
intente `UPDATE <alguna_tabla> SET <col> = <col> WHERE 1=0;`.

### Paso 3 · Descubrir el esquema (para escribir las consultas)

Ejecute esto **con el usuario de solo lectura** y guarde el resultado (CSV o texto) **sin datos personales**:

**SQL Server / PostgreSQL / MySQL:**
```sql
-- tablas con su cantidad aproximada de filas (SQL Server)
SELECT t.name AS tabla, SUM(p.rows) AS filas
  FROM sys.tables t JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0,1)
 GROUP BY t.name ORDER BY filas DESC;
-- columnas de las tablas candidatas (todos los motores con INFORMATION_SCHEMA)
SELECT table_name, column_name, data_type, character_maximum_length, is_nullable
  FROM information_schema.columns
 WHERE table_name LIKE '%client%' OR table_name LIKE '%factur%' OR table_name LIKE '%cobr%' OR table_name LIKE '%recib%'
    OR table_name LIKE '%contrat%' OR table_name LIKE '%plan%' OR table_name LIKE '%zona%' OR table_name LIKE '%tasa%' OR table_name LIKE '%banco%'
 ORDER BY table_name, ordinal_position;
```
**Firebird:**
```sql
SELECT TRIM(r.RDB$RELATION_NAME) AS tabla, TRIM(f.RDB$FIELD_NAME) AS columna, TRIM(t.RDB$TYPE_NAME) AS tipo
  FROM RDB$RELATION_FIELDS f
  JOIN RDB$RELATIONS r ON r.RDB$RELATION_NAME = f.RDB$RELATION_NAME
  JOIN RDB$FIELDS ff ON ff.RDB$FIELD_NAME = f.RDB$FIELD_SOURCE
  JOIN RDB$TYPES t ON t.RDB$FIELD_NAME = 'RDB$FIELD_TYPE' AND t.RDB$TYPE = ff.RDB$FIELD_TYPE
 WHERE COALESCE(r.RDB$SYSTEM_FLAG,0) = 0 AND r.RDB$VIEW_BLR IS NULL
 ORDER BY 1, f.RDB$FIELD_POSITION;
```

Con esa lista (nombres de tablas y columnas, no filas) se escriben las 8 consultas. Para cada entidad
necesito saber **de dónde sale** (ver la columna "Fuente a confirmar" de abajo) y **un ejemplo anonimizado de
2–3 filas** para verificar formatos (cómo guarda la cédula/RIF, el estado, la moneda, la fecha).

| Entidad | Datos clave que hay que ubicar en a2 | Fuente a confirmar |
|---|---|---|
| zonas | código, nombre, ciudad, estado | tabla de zonas/sectores/nodos |
| planes | código, nombre, Mbps de bajada y subida, precio en USD | tabla de planes/servicios/productos |
| clientes | **código de cliente**, **cédula/RIF**, nombre, **celular**, correo, dirección, zona, estado | maestro de clientes |
| contratos | número, cliente, plan, zona, estado, precio pactado, próximo vencimiento | contratos/servicios por cliente |
| facturas | número, control, cliente, **contrato**, fechas, base, IVA, total, **saldo**, anulada | cabecera de facturas |
| facturas_renglones | factura, línea, descripción, cantidad, precio | detalle de facturas |
| cobros | recibo, cliente, factura, fecha, moneda, monto, **referencia bancaria**, banco | cobranza/recibos/pagos |
| tasas | fecha, bolívares por dólar | tabla de tasas de cambio |

Preguntas que cambian el diseño (respóndalas mirando a2 o preguntando a a2Softway):

1. ¿Los montos de las facturas están en **USD o en bolívares**? (la API recibe USD; si están en Bs. hay que
   convertir con la tasa de la fecha de la factura).
2. ¿La tabla de facturas tiene **fecha de modificación** o solo fecha de emisión? (si no, la ventana de 90 días
   + "saldo > 0" cubre los pagos; los cambios sobre facturas ya saldadas y antiguas los corrige la pasada diaria).
3. ¿Una factura queda ligada a un **contrato** (suscripción)? Es *muy recomendado* si el cliente tiene varios planes.
4. ¿El cobro guarda la **referencia bancaria y el banco**? Es la clave de la conciliación automática.
5. ¿Cuántos clientes, facturas por mes y cobros por día hay? (dimensionamiento, sección 5).

### Paso 4 · Conectar y probar sin enviar nada

1. Complete el `.env` (ver `02-documentacion-middleware.md`, sección 3).
2. Copie cada plantilla a `consultas/<entidad>.sql` y reemplace lo que está entre `< >`.
3. Ejecute `npm run diagnostico`: prueba la conexión de solo lectura, ejecuta cada consulta, cuenta filas y
   registros que no cumplen el contrato, y prueba el JWT contra la API. **No envía datos.**
4. Corrija hasta que no haya `✘`. Los registros inválidos que aparezcan son errores reales de datos en a2
   (documento sin formato, estado desconocido…): se reportan, no se envían.

## 4. Primera carga y operación normal

- **Primer arranque:** el estado local está vacío → se lee **todo** (sin ventana de fechas) y se envía en lotes
  de 1.000 en orden de dependencias. Con 15.000 facturas son ~15 lotes. La API importa de a uno, así que
  puede tardar varios minutos: es normal.
- **Régimen normal:** cada 10 minutos, lee, compara y envía **solo los cambios**.
- **Pasada completa diaria** (3:00 a. m. Caracas): reenvía todo para corregir desfases (la API ignora lo que no cambió).
- **Si algo falla:** el lote no se da por entregado; se reintenta con espera creciente y, si el ciclo se corta,
  el siguiente ciclo retoma exactamente lo pendiente.

## 5. Dimensionamiento: los primeros días del mes

Ese pico lo absorben tres decisiones de diseño, y es honesto decir qué cuello de botella queda:

| Pieza | Qué hace ante el pico |
|---|---|
| Lectura de a2 | Un solo lector, con ventana de fechas: el costo es casi constante aunque a2 tenga picos de movimiento |
| Detección de cambios | Una pasada por ciclo; solo viajan los registros distintos (en un día de mucho movimiento, miles; en uno normal, decenas) |
| Envío | Lotes de hasta 1.000 registros / 4 MB; si la API pide 413 se divide solo; 429/409/5xx se reintentan con `Retry-After` |
| Peticiones entrantes al middleware | No tocan la base de datos (responden desde memoria; `sincronizar` responde 202 y encola). Probado: 600 peticiones en oleadas de 100 simultáneas en ~1,4 s |
| **Cuello de botella real** | La **importación en la API** es secuencial por diseño (un lote a la vez) y comparte turno con la lectura programada. Ejemplo: 5.000 cambios = 5 lotes. Eso se mide en el primer cierre de mes y, si hace falta, se ajusta `LOTE_REGISTROS` o la API |

No prometo una cifra de latencia sin medirla con su base real: el primer cierre de mes con
`LOG_LEVEL=info` deja en el registro, por ciclo, cuántos registros se leyeron, cuántos cambiaron y cuánto
tardó cada entidad (`ms`).

## 6. Riesgos y cómo se cubren

| Riesgo | Mitigación |
|---|---|
| Una consulta mal escrita escribe en a2 | Usuario solo `SELECT` + guardia de código + conexión de solo lectura + prueba automática de la guardia |
| Lectura lenta que frena la facturación en a2 | Lectura sin bloqueo, ventana de fechas, 1 lector, horario de pasada completa a las 3:00 a. m. |
| El proveedor actualiza a2 y cambia tablas | `npm run diagnostico` lo detecta; el error aparece en el registro y **no** se envían datos parciales de esa entidad |
| Se corta la luz / se reinicia la VM | El estado se guarda en disco de forma atómica; el servicio arranca solo (NSSM, inicio automático retrasado) |
| Credenciales filtradas | Contraseña de BD solo en `.env` (permisos restringidos), JWT revocable por `jti`, nada de credenciales en los registros |
| Reloj de la VM desfasado | Los JWT dependen de la hora: active la sincronización horaria de Windows (ver documento 03) |
