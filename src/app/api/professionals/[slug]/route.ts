import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/professionals/[slug]
 * Obtiene el perfil público completo de un profesional por su slug.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;

    const profile = await prisma.professionalProfile.findUnique({
      where: { slug },
      include: {
        user: { select: { name: true, phone: true } },
        specialties: {
          include: { category: true },
        },
        services: {
          where: { isActive: true },
          include: { category: true },
          orderBy: { price: "asc" },
        },
        portfolioItems: {
          include: { category: true },
          orderBy: { createdAt: "desc" },
        },
        availabilities: {
          where: { isActive: true },
          orderBy: { dayOfWeek: "asc" },
        },
        reviews: {
          include: {
            client: { select: { name: true, avatarUrl: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profesional no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ professional: profile });
  } catch (error) {
    console.error("Error en GET /api/professionals/[slug]:", error);
    return NextResponse.json(
      { error: "Error al cargar el perfil del profesional." },
      { status: 500 }
    );
  }
}
