import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/reviews
 * Crea una reseña verificada exclusivamente para una cita COMPLETED del cliente.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    const { appointmentId, rating, comment } = await req.json();

    if (!appointmentId || !rating || !comment?.trim()) {
      return NextResponse.json(
        { error: "Calificación y comentario son obligatorios." },
        { status: 400 }
      );
    }

    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      return NextResponse.json({ error: "Calificación debe ser entre 1 y 5." }, { status: 400 });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { review: true },
    });

    if (!appointment) {
      return NextResponse.json({ error: "Cita no encontrada." }, { status: 404 });
    }

    if (appointment.clientId !== session.user.id) {
      return NextResponse.json({ error: "No autorizado." }, { status: 403 });
    }

    if (appointment.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Solo puedes reseñar citas que ya han sido completadas." },
        { status: 400 }
      );
    }

    if (appointment.review) {
      return NextResponse.json(
        { error: "Esta cita ya cuenta con una reseña." },
        { status: 409 }
      );
    }

    const review = await prisma.review.create({
      data: {
        appointmentId: appointment.id,
        clientId: session.user.id,
        profileId: appointment.profileId,
        rating: numericRating,
        comment: comment.trim(),
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/reviews:", error);
    return NextResponse.json({ error: "Error al guardar la reseña." }, { status: 500 });
  }
}
