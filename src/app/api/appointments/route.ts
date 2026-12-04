import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/appointments
 * Lista las citas del usuario autenticado (como cliente o como profesional).
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autenticado." }, { status: 401 });
    }

    if (session.user.role === "PROFESSIONAL") {
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      if (!profile) {
        return NextResponse.json({ appointments: [] });
      }

      const appointments = await prisma.appointment.findMany({
        where: { profileId: profile.id },
        include: {
          client: { select: { id: true, name: true, email: true, phone: true } },
          services: true,
          review: true,
        },
        orderBy: { startAt: "desc" },
      });

      return NextResponse.json({ appointments });
    }

    const appointments = await prisma.appointment.findMany({
      where: { clientId: session.user.id },
      include: {
        profile: {
          select: {
            id: true,
            slug: true,
            brandName: true,
            city: true,
            state: true,
            address: true,
            avatarUrl: true,
          },
        },
        services: true,
        review: true,
      },
      orderBy: { startAt: "desc" },
    });

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error("Error en GET /api/appointments:", error);
    return NextResponse.json({ error: "Error al obtener citas." }, { status: 500 });
  }
}

/**
 * POST /api/appointments
 * Crea una reserva multiservicio validando disponibilidad y evitando solapamientos.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para confirmar tu reserva." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { profileId, serviceIds, startAt, modality = "STUDIO", notes } = body;

    if (!profileId || !Array.isArray(serviceIds) || serviceIds.length === 0 || !startAt) {
      return NextResponse.json(
        { error: "Datos de reserva incompletos." },
        { status: 400 }
      );
    }

    const profile = await prisma.professionalProfile.findUnique({
      where: { id: profileId },
      select: { id: true, userId: true, offersHomeService: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profesional no encontrado." }, { status: 404 });
    }

    if (profile.userId === session.user.id) {
      return NextResponse.json(
        { error: "No puedes agendar una cita contigo mismo." },
        { status: 400 }
      );
    }

    if (modality === "HOME" && !profile.offersHomeService) {
      return NextResponse.json(
        { error: "Este profesional no ofrece servicio a domicilio." },
        { status: 400 }
      );
    }

    // Obtener servicios reales desde la base de datos para evitar manipulación de precios/duraciones
    const services = await prisma.service.findMany({
      where: {
        id: { in: serviceIds },
        profileId: profile.id,
        isActive: true,
      },
    });

    if (services.length !== serviceIds.length) {
      return NextResponse.json(
        { error: "Uno o más servicios seleccionados no están disponibles." },
        { status: 400 }
      );
    }

    const totalPrice = services.reduce((acc, s) => acc + s.price, 0);
    const totalDuration = services.reduce((acc, s) => acc + s.durationMinutes, 0);

    const parsedStart = new Date(startAt);
    if (Number.isNaN(parsedStart.getTime()) || parsedStart <= new Date()) {
      return NextResponse.json({ error: "Fecha u hora de reserva inválida." }, { status: 400 });
    }

    const parsedEnd = new Date(parsedStart.getTime() + totalDuration * 60000);

    // Verificar solapamiento en el rango solicitado
    const conflict = await prisma.appointment.findFirst({
      where: {
        profileId: profile.id,
        status: { in: ["PENDING", "CONFIRMED"] },
        AND: [{ startAt: { lt: parsedEnd } }, { endAt: { gt: parsedStart } }],
      },
    });

    if (conflict) {
      return NextResponse.json(
        { error: "Ese bloque horario ya fue reservado. Elige otra hora disponible." },
        { status: 409 }
      );
    }

    const appointment = await prisma.appointment.create({
      data: {
        clientId: session.user.id,
        profileId: profile.id,
        startAt: parsedStart,
        endAt: parsedEnd,
        totalPrice,
        totalDuration,
        status: "PENDING",
        modality: modality === "HOME" ? "HOME" : "STUDIO",
        notes: notes?.trim() || null,
        services: {
          create: services.map((s) => ({
            serviceId: s.id,
            serviceName: s.name,
            priceAtBook: s.price,
            durationAtBook: s.durationMinutes,
          })),
        },
      },
      include: {
        services: true,
        profile: { select: { brandName: true, slug: true } },
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/appointments:", error);
    return NextResponse.json({ error: "Error al crear la reserva." }, { status: 500 });
  }
}
