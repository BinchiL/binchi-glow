import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/pro/portfolio
 * Agrega un trabajo al portafolio etiquetado por categoría.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PROFESSIONAL") {
      return NextResponse.json({ error: "No autorizado." }, { status: 403 });
    }

    const profile = await prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Perfil no encontrado." }, { status: 404 });
    }

    const { categoryId, title, imageUrl, description } = await req.json();
    if (!categoryId || !title?.trim() || !imageUrl?.trim()) {
      return NextResponse.json(
        { error: "Categoría, título y URL de imagen son obligatorios." },
        { status: 400 }
      );
    }

    const item = await prisma.portfolioItem.create({
      data: {
        profileId: profile.id,
        categoryId,
        title: title.trim(),
        imageUrl: imageUrl.trim(),
        description: description?.trim() || null,
      },
      include: { category: true },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/pro/portfolio:", error);
    return NextResponse.json({ error: "Error al agregar foto al portafolio." }, { status: 500 });
  }
}
