# Middleware de a2 · E-Winet

Servicio de **solo lectura** que corre en la VM de a2 (**Windows Server 2008 R2, Node.js 12.22.12**): lee los
archivos de la base de datos de a2Softway (DBISAM 4) con un **lector propio**, sin driver ODBC ni licencias,
detecta cada 10 minutos qué cambió y envía solo eso, como JSON, a `https://apicobranza.ewinet.com`, autenticado
con el JWT que emite la API. Solo hace conexiones de salida: no abre puertos en la VM. No tiene dependencias de
ejecución: en la VM solo hacen falta `node.exe` y el paquete compilado.

| Documento | Contenido |
|---|---|
| [00 · Guía paso a paso en la VM](documentacion/00-guia-paso-a-paso-vm.md) | **Empiece aquí.** Qué instalar, a qué ruta apunta cada cosa y cómo probar que lee los datos de a2, de principio a fin |
| [01 · Cómo se leen los datos de a2](documentacion/01-metodo-de-extraccion.md) | Dónde están los datos, el lector propio de DBISAM y las medidas de solo lectura |
| [02 · Middleware](documentacion/02-documentacion-middleware.md) | Qué lee, cómo lo transforma y lo envía, configuración, comandos y operación |
| [03 · Instalación en Windows Server 2008 R2](documentacion/03-instalacion-windows-2008r2.md) | Paso a paso en la VM, mantenimiento y solución de problemas |
| [04 · Hallazgos en los archivos de a2](documentacion/04-hallazgos-a2.md) | Infraestructura, formato de los archivos, tablas clave, de dónde sale cada entidad y brechas con el contrato |
| [05 · Esquema de las tablas de a2](documentacion/05-esquema-tablas-a2.md) | Referencia: las 112 tablas de `Empre001\Data` con sus campos (solo estructura) |

| Carpeta | Qué tiene |
|---|---|
| `src\` | Código (TypeScript, compilado para Node 12). `src\fuentes\dbisam.ts` es el lector de DBISAM; `src\fuentes\consultasA2.ts`, las consultas |
| `deploy\` | `revisar-vm.ps1` (revisión previa, solo lee) e `instalar-servicio.ps1` (servicio con NSSM), para PowerShell 2.0 |
| `tests\` | Pruebas automáticas (mocha). No requieren la base de a2; con una copia montada, también la prueban |
| `scripts\` | `empaquetar.js`, que arma el paquete para la VM |

En la PC de desarrollo todo se prueba con Docker, con la misma versión de Node de la VM:

```powershell
docker build -t ewinet-middleware-a2-pruebas .
docker run --rm ewinet-middleware-a2-pruebas
docker run --rm -v "<copia de a2>\Empre001\Data:/a2:ro" -e A2_COPIA_DIR=/a2 ewinet-middleware-a2-pruebas
docker run --rm -v "${PWD}\paquete:/app/paquete" ewinet-middleware-a2-pruebas npm run paquete
```

El primero compila (falla si algo no es compatible con Node 12), el segundo corre las pruebas, el tercero las
corre también contra una copia de los datos de a2 (montada de solo lectura; solo compara cantidades) y el cuarto
deja en `paquete\` lo que se copia a la VM. Si la ruta de la copia está mal escrita, Docker no avisa: crea una
carpeta vacía con ese nombre y monta esa. Compruébela antes con `Test-Path "<copia de a2>\Empre001\Data\Scuentasxcobrar.dat"`.
