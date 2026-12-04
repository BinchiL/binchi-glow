import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/pro/services
 * Crea un nuevo servicio asociado a una categoría del catálogo.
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

    const { categoryId, name, description, price, durationMinutes, prerequisites } = await req.json();

    if (!categoryId || !name?.trim() || !price || !durationMinutes) {
      return NextResponse.json(
        { error: "Categoría, nombre, precio y duración son obligatorios." },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        profileId: profile.id,
        categoryId,
        name: name.trim(),
        description: description?.trim() || "",
        price: Number(price),
        durationMinutes: Number(durationMinutes),
        prerequisites: prerequisites?.trim() || null,
      },
      include: { category: true },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/pro/services:", error);
    return NextResponse.json({ error: "Error al crear servicio." }, { status: 500 });
  }
}
