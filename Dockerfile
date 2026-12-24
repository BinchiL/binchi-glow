FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Instalar dependencias primero para aprovechar caché de Docker
COPY package.json package-lock.json ./
RUN npm ci

# Copiar código fuente y esquema de Prisma
COPY . .

# Generar cliente Prisma y compilar aplicación Next.js
ENV DATABASE_URL="file:/app/data/dev.db"
RUN npx prisma generate && npm run build

# Normalizar saltos de línea del entrypoint (por si se edita en Windows)
RUN sed -i 's/\r$//' /app/docker-entrypoint.sh && chmod +x /app/docker-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
