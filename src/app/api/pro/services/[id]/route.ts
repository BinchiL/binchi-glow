import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * PUT /api/pro/services/[id] - Edita un servicio propio.
 */
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PROFESSIONAL") {
      return NextResponse.json({ error: "No autorizado." }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await prisma.service.findUnique({
      where: { id },
      include: { profile: { select: { userId: true } } },
    });

    if (!existing || existing.profile.userId !== session.user.id) {
      return NextResponse.json({ error: "Servicio no encontrado o no autorizado." }, { status: 404 });
    }

    const { categoryId, name, description, price, durationMinutes, prerequisites, isActive } =
      await req.json();

    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...(categoryId ? { categoryId } : {}),
        ...(name ? { name: name.trim() } : {}),
        ...(description !== undefined ? { description: description.trim() } : {}),
        ...(price !== undefined ? { price: Number(price) } : {}),
        ...(durationMinutes !== undefined ? { durationMinutes: Number(durationMinutes) } : {}),
        ...(prerequisites !== undefined ? { prerequisites: prerequisites?.trim() || null } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
      include: { category: true },
    });

    return NextResponse.json({ service: updated });
  } catch (error) {
    console.error("Error en PUT /api/pro/services/[id]:", error);
    return NextResponse.json({ error: "Error al actualizar servicio." }, { status: 500 });
  }
}

/**
 * DELETE /api/pro/services/[id] - Elimina (o desactiva si tiene citas) un servicio propio.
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
    const existing = await prisma.service.findUnique({
      where: { id },
      include: {
        profile: { select: { userId: true } },
        _count: { select: { appointmentItems: true } },
      },
    });

    if (!existing || existing.profile.userId !== session.user.id) {
      return NextResponse.json({ error: "Servicio no encontrado." }, { status: 404 });
    }

    if (existing._count.appointmentItems > 0) {
      // Soft-delete para preservar el historial de citas existentes
      await prisma.service.update({
        where: { id },
        data: { isActive: false },
      });
    } else {
      await prisma.service.delete({ where: { id } });
    }

    return NextResponse.json({ message: "Servicio eliminado." });
  } catch (error) {
    console.error("Error en DELETE /api/pro/services/[id]:", error);
    return NextResponse.json({ error: "Error al eliminar servicio." }, { status: 500 });
  }
}
