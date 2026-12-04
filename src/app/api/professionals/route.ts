import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/professionals
 * Buscador combinable por ciudad/región, categoría, modalidad (STUDIO | HOME),
 * nivel de especialidad y texto libre.
 * Ordena las fotos del portafolio priorizando la categoría buscada.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city")?.trim() || "";
    const categorySlug = searchParams.get("category")?.trim() || "";
    const modality = searchParams.get("modality")?.trim() || "";
    const level = searchParams.get("level")?.trim() || "";
    const q = searchParams.get("q")?.trim().toLowerCase() || "";

    const profiles = await prisma.professionalProfile.findMany({
      where: {
        ...(city
          ? {
              OR: [
                { city: { contains: city } },
                { state: { contains: city } },
              ],
            }
          : {}),
        ...(modality === "HOME" ? { offersHomeService: true } : {}),
        ...(categorySlug || level
          ? {
              specialties: {
                some: {
                  ...(categorySlug ? { category: { slug: categorySlug } } : {}),
                  ...(level ? { level } : {}),
                },
              },
            }
          : {}),
      },
      include: {
        specialties: {
          include: { category: true },
        },
        services: {
          where: { isActive: true },
          select: { id: true, price: true, categoryId: true, name: true },
        },
        portfolioItems: {
          include: { category: true },
          orderBy: { createdAt: "desc" },
        },
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Filtro de texto libre en memoria (SQLite no soporta mode: "insensitive" en todos los casos)
    const filtered = profiles.filter((p) => {
      if (!q) return true;
      const inBrand = p.brandName.toLowerCase().includes(q);
      const inBio = p.bio.toLowerCase().includes(q);
      const inCity = p.city.toLowerCase().includes(q);
      const inServices = p.services.some((s) => s.name.toLowerCase().includes(q));
      const inSpecialties = p.specialties.some((sp) => sp.category.name.toLowerCase().includes(q));
      return inBrand || inBio || inCity || inServices || inSpecialties;
    });

    const formatted = filtered.map((p) => {
      const minPrice =
        p.services.length > 0 ? Math.min(...p.services.map((s) => s.price)) : null;

      const avgRating =
        p.reviews.length > 0
          ? Number(
              (
                p.reviews.reduce((acc, r) => acc + r.rating, 0) / p.reviews.length
              ).toFixed(1)
            )
          : null;

      // Si el usuario filtró por una categoría específica, priorizamos esas fotos primero
      const sortedPortfolio = [...p.portfolioItems].sort((a, b) => {
        if (!categorySlug) return 0;
        const aMatch = a.category.slug === categorySlug ? 1 : 0;
        const bMatch = b.category.slug === categorySlug ? 1 : 0;
        return bMatch - aMatch;
      });

      return {
        id: p.id,
        slug: p.slug,
        brandName: p.brandName,
        accountType: p.accountType,
        bio: p.bio,
        city: p.city,
        state: p.state,
        country: p.country,
        offersHomeService: p.offersHomeService,
        avatarUrl: p.avatarUrl,
        coverUrl: p.coverUrl,
        minPrice,
        avgRating,
        reviewCount: p.reviews.length,
        specialties: p.specialties.map((sp) => ({
          id: sp.id,
          level: sp.level,
          yearsExp: sp.yearsExp,
          category: sp.category,
        })),
        portfolioPreview: sortedPortfolio.slice(0, 3),
      };
    });

    return NextResponse.json({ professionals: formatted });
  } catch (error) {
    console.error("Error en GET /api/professionals:", error);
    return NextResponse.json(
      { error: "Error al buscar profesionales." },
      { status: 500 }
    );
  }
}
