# Binchi Glow — Marketplace de Belleza, Estética y Marca Personal (MVP)

Plataforma web integral estilo Treatwell construida con **Next.js (App Router)**, **Tailwind CSS**, **Prisma ORM (SQLite)** y **NextAuth.js**. Diseñada para potenciar tanto a **profesionales independientes multidisciplinarios** como a **salones/estudios boutique**, permitiendo explorar por ciudad y rubro, visualizar portafolios etiquetados por categoría y reservar citas sin solapamientos.

## Estructura de Carpetas

```text
binchi-glow/
├── prisma/
│   ├── schema.prisma          # Esquema relacional (User, ProfessionalProfile, Category, ProfessionalSpecialty, Service, PortfolioItem, Availability, Appointment, AppointmentService, Review)
│   └── seed.ts                # Datos semilla: 8 categorías, 4 perfiles en Barquisimeto, Carúpano, Acarigua y Caracas, citas y reseñas
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── appointments/
│   │   │   │   ├── route.ts               # GET/POST citas con validación anti-solapamiento
│   │   │   │   └── [id]/route.ts          # PATCH estado de cita según rol
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts # Handler NextAuth
│   │   │   │   └── register/route.ts      # Registro CLIENT / PROFESSIONAL
│   │   │   ├── categories/route.ts        # Catálogo de rubros
│   │   │   ├── pro/
│   │   │   │   ├── portfolio/             # POST/DELETE portafolio etiquetado
│   │   │   │   ├── profile/route.ts       # GET/PUT marca, especialidades y horario
│   │   │   │   └── services/              # CRUD completo de servicios
│   │   │   ├── professionals/
│   │   │   │   ├── route.ts               # Buscador combinable por ciudad, categoría, modalidad y nivel
│   │   │   │   └── [slug]/
│   │   │   │       ├── route.ts           # Perfil público completo
│   │   │   │       └── availability/route.ts # Cálculo de bloques horarios disponibles
│   │   │   └── reviews/route.ts           # Reseñas verificadas en citas COMPLETED
│   │   ├── dashboard/
│   │   │   ├── client/page.tsx            # Panel Cliente: próximas citas, historial y reseñas
│   │   │   └── pro/page.tsx               # Panel Profesional: citas, marca, servicios, portafolio y horario
│   │   ├── login/page.tsx                 # Inicio de sesión (incluye accesos demo)
│   │   ├── register/page.tsx              # Registro diferenciado Cliente / Profesional
│   │   ├── pro/[slug]/page.tsx            # Perfil público con pestañas por especialidad y motor de reservas
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                       # Home / Exploración multirubro
│   ├── components/
│   │   ├── AuthProvider.tsx
│   │   ├── ExploreMarketplace.tsx
│   │   ├── Navbar.tsx
│   │   └── ProfessionalBookingView.tsx
│   ├── lib/
│   │   ├── auth.ts                        # Configuración NextAuth + JWT con roles
│   │   ├── availability.ts                # Algoritmo de cálculo de slots sin solapamiento
│   │   ├── constants.ts                   # Niveles, estados, días de la semana y slugify
│   │   └── prisma.ts                      # Singleton PrismaClient
│   └── types/
│       └── next-auth.d.ts                 # Tipado de sesión con role y profileSlug
├── .env.example
├── next.config.ts
├── package.json
└── tailwind.config.ts
```

## Puesta en Marcha con Docker (Recomendado para probar desde GitHub)

> **Requisito:** Tener instalado **Docker Desktop** (o Docker Engine + Docker Compose).

1. Clonar el repositorio y entrar a la carpeta:
   ```bash
   git clone <url-del-repositorio>
   cd binchi-glow
   ```
2. Levantar el proyecto con un solo comando:
   ```bash
   docker compose up --build
   ```
   Docker instalará todo, creará la base de datos SQLite, cargará los datos semilla automáticamente y abrirá la app en [http://localhost:3000](http://localhost:3000).

## Puesta en Marcha Local (Sin Docker)

> **Requisito:** Tener instalado **Node.js 18+** (`node -v` y `npm -v`).

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Crear la base de datos SQLite y generar el cliente de Prisma:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
3. Cargar las categorías, perfiles de prueba, citas y reseñas:
   ```bash
   npm run db:seed
   ```
4. Iniciar el servidor de desarrollo:

   ```bash
   #Ejecutar en la terminal
   Url; cd C:\Users\billc\OneDrive\Documentos\GitHub\binchi-glow
   npm run dev
   ```
5. Abrir [http://localhost:3000](http://localhost:3000).

## Cuentas Demo (Contraseña: `Binchi123!`)

- **Cliente:** `cliente@binchiglow.com`
- **Profesional (Barquisimeto - Uñas/Pestañas/Maquillaje):** `valeria@binchiglow.com`
- **Profesional (Carúpano - Barbería):** `alejandro@binchiglow.com`
- **Profesional (Acarigua - Depilación Láser/Skincare):** `mariana@binchiglow.com`
- **Salón (Caracas - Maquillaje/Peluquería/Masajes):** `atelier@binchiglow.com`

## Migración futura a PostgreSQL

En `prisma/schema.prisma`, cambia `provider = "sqlite"` por `provider = "postgresql"` y actualiza `DATABASE_URL` en `.env` con tu cadena de conexión de PostgreSQL. Luego ejecuta `npx prisma migrate dev`.
