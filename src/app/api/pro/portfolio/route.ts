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

    const { categoryId, title, imageUrl, images, description } = await req.json();

    const rawImages: string[] = Array.isArray(images)
      ? images.map((u: unknown) => (typeof u === "string" ? u.trim() : "")).filter(Boolean)
      : [];

    if (rawImages.length === 0 && typeof imageUrl === "string" && imageUrl.trim()) {
      rawImages.push(imageUrl.trim());
    }

    const limitedImages = rawImages.slice(0, 5);

    if (!categoryId || !title?.trim() || limitedImages.length === 0) {
      return NextResponse.json(
        { error: "Categoría, título y al menos una imagen son obligatorios." },
        { status: 400 }
      );
    }

    const item = await prisma.portfolioItem.create({
      data: {
        profileId: profile.id,
        categoryId,
        title: title.trim(),
        imageUrl: limitedImages[0],
        imagesJson: JSON.stringify(limitedImages),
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
