#!/bin/sh
set -e

mkdir -p /app/data /app/uploads

echo "Sincronizando esquema de base de datos..."
npx prisma db push --skip-generate

echo "Verificando datos semilla..."
node -e '
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
prisma.category.count()
  .then((c) => {
    if (c === 0) {
      console.log("Base de datos vacía, ejecutando seed...");
      process.exit(42);
    }
    console.log("Base de datos ya contiene datos (" + c + " categorías).");
    process.exit(0);
  })
  .catch(() => process.exit(42))
  .finally(() => prisma.$disconnect());
' || {
  if [ "$?" -eq 42 ]; then
    npm run db:seed
  fi
}

echo "Iniciando servidor Next.js en puerto 3000..."
exec npm run start
