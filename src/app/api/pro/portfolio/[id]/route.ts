import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * DELETE /api/pro/portfolio/[id]
 * Elimina un elemento del portafolio del profesional autenticado.
 */
export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PROFESSIONAL") {
      return NextResponse.json({ error: "No autorizado." }, { status: 403 });
    }

    const { id } = await context.params;
    const item = await prisma.portfolioItem.findUnique({
      where: { id },
      include: { profile: { select: { userId: true } } },
    });

    if (!item || item.profile.userId !== session.user.id) {
      return NextResponse.json({ error: "Elemento no encontrado." }, { status: 404 });
    }

    await prisma.portfolioItem.delete({ where: { id } });
    return NextResponse.json({ message: "Elemento eliminado." });
  } catch (error) {
    console.error("Error en DELETE /api/pro/portfolio/[id]:", error);
    return NextResponse.json({ error: "Error al eliminar elemento." }, { status: 500 });
  }
}
