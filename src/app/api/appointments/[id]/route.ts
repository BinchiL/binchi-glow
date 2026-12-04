import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * PATCH /api/appointments/[id]
 * Permite actualizar el estado de una cita según el rol:
 * - PROFESIONAL dueño: puede pasar a CONFIRMED, COMPLETED o CANCELLED.
 * - CLIENTE dueño: puede pasar a CANCELLED (si no está COMPLETED).
 */
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    const { id } = await context.params;
    const { status } = await req.json();

    const validStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        profile: { select: { userId: true } },
      },
    });

    if (!appointment) {
      return NextResponse.json({ error: "Cita no encontrada." }, { status: 404 });
    }

    const isProfessionalOwner = appointment.profile.userId === session.user.id;
    const isClientOwner = appointment.clientId === session.user.id;

    if (!isProfessionalOwner && !isClientOwner) {
      return NextResponse.json({ error: "No autorizado." }, { status: 403 });
    }

    if (isClientOwner && !isProfessionalOwner && status !== "CANCELLED") {
      return NextResponse.json(
        { error: "Como cliente solo puedes cancelar tu cita." },
        { status: 403 }
      );
    }

    if (appointment.status === "COMPLETED" && status === "CANCELLED") {
      return NextResponse.json(
        { error: "No se puede cancelar una cita ya completada." },
        { status: 400 }
      );
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ appointment: updated });
  } catch (error) {
    console.error("Error en PATCH /api/appointments/[id]:", error);
    return NextResponse.json({ error: "Error al actualizar la cita." }, { status: 500 });
  }
}
