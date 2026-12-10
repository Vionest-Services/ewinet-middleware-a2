# Middleware de a2 · E-Winet

Servicio de **solo lectura** que corre en la VM de a2 (**Windows Server 2008 R2, Node.js 12.22.12**): lee la
base de datos de a2Softway (DBISAM) por ODBC, detecta cada 10 minutos qué cambió y envía solo eso, como JSON, a
`https://apicobranza.ewinet.com`, autenticado con el JWT que emite la API. Solo hace conexiones de salida: no abre
puertos en la VM. No tiene dependencias de ejecución: en la VM solo hacen falta `node.exe` y el paquete compilado.

| Documento | Contenido |
|---|---|
| [01 · Cómo se leen los datos de a2](documentacion/01-metodo-de-extraccion.md) | Dónde están los datos, modo Local o Remoto, driver ODBC de DBISAM y medidas de solo lectura |
| [02 · Middleware](documentacion/02-documentacion-middleware.md) | Qué lee, cómo lo transforma y lo envía, configuración, comandos y operación |
| [03 · Instalación en Windows Server 2008 R2](documentacion/03-instalacion-windows-2008r2.md) | Paso a paso en la VM, mantenimiento y solución de problemas |
| [04 · Hallazgos en los archivos de a2](documentacion/04-hallazgos-a2.md) | Infraestructura, tablas clave, de dónde sale cada entidad y brechas con el contrato |
| [05 · Esquema de las tablas de a2](documentacion/05-esquema-tablas-a2.md) | Referencia: las 112 tablas de `Empre001\Data` con sus campos (solo estructura) |

| Carpeta | Qué tiene |
|---|---|
| `src\` | Código (TypeScript, compilado para Node 12) |
| `consultas\` | Las consultas `SELECT` que se cargan; `consultas\pendientes\` no se carga |
| `scripts\` | Lector ODBC y extractor del esquema (PowerShell 2.0, 32 bits) |
| `deploy\` | `revisar-vm.ps1` (revisión previa, solo lee) e `instalar-servicio.ps1` (servicio con NSSM) |
| `tests\` | Pruebas automáticas (mocha), no requieren la base de a2 |

En la PC de desarrollo todo se prueba con Docker, con la misma versión de Node de la VM:

```powershell
docker build -t ewinet-middleware-a2-pruebas .
docker run --rm ewinet-middleware-a2-pruebas
docker run --rm -v "${PWD}\paquete:/app/paquete" ewinet-middleware-a2-pruebas npm run paquete
```

El primero compila (falla si algo no es compatible con Node 12), el segundo corre las pruebas y el tercero deja en
`paquete\` lo que se copia a la VM.
