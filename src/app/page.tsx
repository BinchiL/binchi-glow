import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ExploreMarketplace, ProfessionalCardDTO } from "@/components/ExploreMarketplace";
import { Sparkles, ShieldCheck, CalendarCheck } from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * Página principal (Home / Explore).
 * Carga categorías y profesionales iniciales desde SQLite vía Prisma en el servidor.
 */
export default async function HomePage() {
  const [categories, profiles] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.professionalProfile.findMany({
      include: {
        specialties: { include: { category: true } },
        services: { where: { isActive: true }, select: { price: true } },
        portfolioItems: {
          include: { category: true },
          orderBy: { createdAt: "desc" },
        },
        reviews: { select: { rating: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const initialProfessionals: ProfessionalCardDTO[] = profiles.map((p) => ({
    id: p.id,
    slug: p.slug,
    brandName: p.brandName,
    accountType: p.accountType,
    bio: p.bio,
    city: p.city,
    state: p.state,
    offersHomeService: p.offersHomeService,
    avatarUrl: p.avatarUrl,
    coverUrl: p.coverUrl,
    minPrice: p.services.length > 0 ? Math.min(...p.services.map((s) => s.price)) : null,
    avgRating:
      p.reviews.length > 0
        ? Number(
            (p.reviews.reduce((acc, r) => acc + r.rating, 0) / p.reviews.length).toFixed(1)
          )
        : null,
    reviewCount: p.reviews.length,
    specialties: p.specialties.map((sp) => ({
      id: sp.id,
      level: sp.level,
      yearsExp: sp.yearsExp,
      category: sp.category,
    })),
    portfolioPreview: p.portfolioItems.slice(0, 3),
  }));

  const availableCities = Array.from(new Set(profiles.map((p) => p.city))).sort();

  return (
    <div>
      {/* Hero editorial oscuro con acentos dorados */}
      <section className="relative overflow-hidden border-b border-line-subtle bg-gradient-to-b from-bg-secondary via-bg-primary to-bg-primary">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold-light">
              <Sparkles className="h-3.5 w-3.5" />
              Marketplace de Belleza & Marca Personal
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-ink-primary sm:text-5xl">
              Reserva con los mejores especialistas de{" "}
              <span className="text-gold">estética y cuidado personal</span> en tu ciudad.
            </h1>
            <p className="mt-4 text-base text-ink-secondary sm:text-lg">
              Descubre profesionales independientes multidisciplinarios y salones boutique.
              Explora portafolios reales por categoría, combina servicios y agenda en tiempo real.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#explorar"
                className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-bg-primary transition hover:bg-gold-light"
              >
                Explorar especialistas
              </a>
              <Link
                href="/register"
                className="rounded-xl border border-line-strong bg-bg-elevated px-5 py-3 text-sm font-medium text-ink-primary transition hover:border-gold/50 hover:text-gold-light"
              >
                Crear mi perfil profesional
              </Link>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-3 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-gold" />
                Agenda sin solapamientos en segundos
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold" />
                Reseñas verificadas tras cada cita
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" />
                Portafolio etiquetado por especialidad
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Buscador y tarjetas */}
      <ExploreMarketplace
        initialCategories={categories}
        initialProfessionals={initialProfessionals}
        availableCities={availableCities}
      />
    </div>
  );
}
