# Solo para la PC de desarrollo: compila y prueba el middleware con la MISMA versión de Node que corre en
# la VM (Windows Server 2008 R2 → Node 12.22.12) y arma el paquete para copiar. El servicio NO corre en Docker.
# En PowerShell, desde la carpeta del repositorio:
#   docker build -t ewinet-middleware-a2-pruebas .
#   docker run --rm ewinet-middleware-a2-pruebas                                                   (pruebas)
#   docker run --rm -v "${PWD}\paquete:/app/paquete" ewinet-middleware-a2-pruebas npm run paquete   (paquete)
FROM node:12.22.12-bullseye-slim

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
COPY tests ./tests
COPY scripts ./scripts
COPY consultas ./consultas
COPY deploy ./deploy
COPY .env.example ./

# Falla la imagen si el código no compila para Node 12.
RUN npm run build && npm run typecheck

CMD ["npm", "test"]
