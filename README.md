# Middleware de a2 · E-Winet

Servicio Node.js + TypeScript + Express, **solo lectura**: lee la base de datos de a2Softway, detecta
cambios cada 10 minutos y envía solo lo que cambió, como JSON, a `https://apicobranza.ewinet.com`,
autenticado con un JWT (Ed25519) que emite la propia API. Sin JWT, todo responde 401.

| Documento | Contenido |
|---|---|
| [01-metodo-de-extraccion.md](documentacion/01-metodo-de-extraccion.md) | Cómo leer a2 sin tocarlo, evaluación de métodos y preparación de la VM |
| [02-documentacion-middleware.md](documentacion/02-documentacion-middleware.md) | Qué soluciona, qué datos recibe, configuración, envío y qué espera de otros servicios |
| [03-despliegue-nginx.md](documentacion/03-despliegue-nginx.md) | Instalación en Windows (servicio 24/7), nginx, certificado y puertos |
| [04-extraer-esquema.md](documentacion/04-extraer-esquema.md) | Cómo sacar el esquema de a2 (solo estructura, sin datos) con `scripts/extraer-esquema.ps1` |
| [05-hallazgos-a2.md](documentacion/05-hallazgos-a2.md) | Lo que se encontró en los archivos de a2: servidor, tablas clave, mapeo a cada entidad, brechas y cómo conectarse |
| [06-esquema-tablas-a2.md](documentacion/06-esquema-tablas-a2.md) | Referencia: las 112 tablas de `Empre001\Data` con sus campos y tipos (solo estructura) |

Las consultas de lectura para el a2 de E-Winet (DBISAM) están en borrador en
[`consultas/a2-dbisam/`](consultas/a2-dbisam/); se copian a `consultas/` cuando se validan con `npm run diagnostico`.

```bash
npm ci && npm run build
npm run diagnostico   # prueba conexión de solo lectura, consultas y JWT; no envía datos
npm test              # pruebas automáticas, no requieren la base de a2
```
