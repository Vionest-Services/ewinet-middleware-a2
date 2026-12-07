# Guía: extraer el esquema de a2 (solo estructura, sin datos)

Esta guía explica cómo usar `scripts/extraer-esquema.ps1` en la **máquina virtual de a2**. El script genera un
archivo de texto con las **tablas, columnas, tipos e índices** de la base de datos de a2 (DBISAM).

**Qué NO hace:** no lee filas de ninguna tabla, no escribe en la base de datos de a2 y no envía nada a internet.
El archivo resultante solo trae nombres y tipos: se puede compartir sin exponer información de clientes.

**Para qué sirve:** con ese archivo se escriben las 8 consultas del middleware (zonas, planes, clientes, contratos,
facturas, renglones, cobros y tasas) sin tener que dar acceso a la máquina virtual.

---

## Requisitos
- Estar en la máquina virtual de a2, con una sesión de Windows de un usuario que pueda leer la carpeta de datos.
- El **driver ODBC de DBISAM** (es de **32 bits**). Se verifica en el paso 2.
- PowerShell de **32 bits**: ya viene con Windows en `C:\Windows\SysWOW64\WindowsPowerShell\v1.0\powershell.exe`.

---

## Paso 1. Llevar el script a la VM

Opción A: descargar el repositorio (si la VM tiene Git):
```powershell
git clone https://github.com/Vionest-Services/ewinet-middleware-a2.git C:\ewinet-middleware-a2
```

Opción B: en GitHub, abrir `scripts/extraer-esquema.ps1`, pulsar **Raw** y guardar el archivo como
`C:\herramientas-ewinet\extraer-esquema.ps1` (crear la carpeta si no existe).

Las rutas de esta guía suponen la opción B. Si usó la A, el script queda en
`C:\ewinet-middleware-a2\scripts\extraer-esquema.ps1`.

---

## Paso 2. Verificar que existe el driver ODBC de DBISAM

Abra PowerShell **como administrador** y ejecute:
```powershell
Get-OdbcDriver | Where-Object Name -match 'DBISAM' | Format-List Name, Platform
```

- Sale un driver con `Platform : 32-bit` → siga al paso 3.
- No sale nada → el driver no está instalado. Vaya a la sección [Si no hay driver ODBC](#si-no-hay-driver-odbc).

---

## Paso 3. Crear el origen de datos (DSN) de solo lectura

1. Abra el administrador de orígenes de datos **de 32 bits** (el de 64 bits no ve el driver de DBISAM):
   ```powershell
   C:\Windows\SysWOW64\odbcad32.exe
   ```
2. Pestaña **DSN de sistema** → **Agregar**.
3. Elija **DBISAM 4 ODBC Driver** y póngale de nombre `a2lectura`.
4. Configure la conexión:
   - **Local**: indique la **carpeta de datos** de a2 (la que contiene los archivos `.dat`).
   - **Remoto** (solo si a2 usa un servidor DBISAM): host `127.0.0.1` y puerto `12005`.
   - Marque **solo lectura** (`ReadOnly`).
5. Acepte. Los nombres exactos de las casillas dependen de la versión del driver.

> No necesita crear el DSN si prefiere pasar la cadena de conexión completa en el paso 4 (ver alternativa).

---

## Paso 4. Ejecutar el script

Use siempre el PowerShell **de 32 bits**:

```powershell
C:\Windows\SysWOW64\WindowsPowerShell\v1.0\powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\herramientas-ewinet\extraer-esquema.ps1 -Conexion "DSN=a2lectura" -Salida C:\herramientas-ewinet\esquema-a2.md
```

Al terminar debe verse:
```
Listo: C:\herramientas-ewinet\esquema-a2.md (N tablas). Contiene solo nombres y tipos, ningún dato.
```

**Alternativa sin DSN** (cadena de conexión directa; el nombre del driver debe ser el que mostró el paso 2):
```powershell
C:\Windows\SysWOW64\WindowsPowerShell\v1.0\powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\herramientas-ewinet\extraer-esquema.ps1 -Conexion "Driver={DBISAM 4 ODBC Driver};ConnectionType=Local;CatalogName=C:\RUTA\DATOS;ReadOnly=True;" -Salida C:\herramientas-ewinet\esquema-a2.md
```

### Parámetros

| Parámetro | Obligatorio | Descripción |
|---|---|---|
| `-Conexion` | Sí | `DSN=a2lectura` o una cadena de conexión ODBC completa |
| `-Salida` | No | Ruta del archivo `.md` de salida. Por defecto `esquema-a2.md` en la carpeta actual |
| `-ConConteos` | No | Agrega cuántas filas tiene cada tabla (ver abajo) |

### Opcional: contar filas
Agregue `-ConConteos` al comando. Sirve para dimensionar (qué tablas son grandes). Hace un `COUNT(*)` por tabla y en
DBISAM toma **candados de lectura breves**, así que ejecútelo **fuera del horario de facturación**.

---

## Paso 5. Revisar y entregar el resultado

1. Abra `esquema-a2.md` con el Bloc de notas. Debe ver una lista de tablas y, por cada una, sus columnas con tipo,
   tamaño y si admite nulos, más sus índices.
2. Entregue el archivo (pegado en el chat o como archivo adjunto).
3. Cuando ya no lo necesite, puede borrar el archivo y la carpeta `C:\herramientas-ewinet`.

Ejemplo de lo que contiene:

```markdown
### clientes
| # | Columna | Tipo | Tamaño | Admite nulo |
|---|---|---|---|---|
| 1 | codigo | CHAR | 20 | NO |
| 2 | nombre | CHAR | 80 | YES |
Índices:
- PK_clientes: codigo (único)
```

---

## Si no hay driver ODBC

Sin el driver no se pueden sacar las columnas, pero sí los **nombres de las tablas**, que ya orientan mucho.
Ejecute esto (solo lista archivos, no lee datos) y entregue el resultado:

```powershell
Get-ChildItem "C:\RUTA\DATOS" -File | Sort-Object Name | Select-Object Name, Length | Format-Table -AutoSize | Out-String -Width 200
```

Los archivos `.dat` son las tablas, los `.idx` sus índices y los `.blb` los campos de texto largo o binarios.
Además:
- Consulte a a2Softway cómo obtener el **driver ODBC de DBISAM** (es un producto con licencia).
- Pídales por escrito **autorización para leer su base de datos** y confirmación de la **versión de DBISAM**.

---

## Problemas frecuentes

| Mensaje o síntoma | Causa y solución |
|---|---|
| `Data source name not found` | El DSN se creó en el administrador de 64 bits. Créelo de nuevo con `C:\Windows\SysWOW64\odbcad32.exe` |
| `Este PowerShell es de 64 bits: el driver de DBISAM (32 bits) no aparecerá` | Abrió el PowerShell equivocado. Use la ruta `SysWOW64\WindowsPowerShell\...` del paso 4 |
| Error de contraseña o «tabla cifrada» | Las tablas tienen contraseña. La clave la tiene a2Softway; no se debe intentar romperla |
| `0 tablas` | Carpeta de datos incorrecta o sin permiso de lectura. Revise el `CatalogName` del DSN |
| El script «no está firmado» o se bloquea | Debe ejecutarlo con `-ExecutionPolicy Bypass`, como en el paso 4 |
| Caracteres raros en el archivo | Ábralo con el Bloc de notas (UTF-8), no con un programa que asuma otra codificación |

Si algo no coincide con esta guía, entregue el mensaje de error tal cual aparece en pantalla.

---

## Seguridad: resumen

- El script solo pide al driver el **catálogo** (nombres, tipos, índices).
- Sin `-ConConteos` **no ejecuta ningún `SELECT` sobre las tablas**.
- El DSN debe estar en **solo lectura** (`ReadOnly`).
- No necesita internet ni envía nada a ningún servicio.
