import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeAvailableSlots, parseBlockedRanges } from "@/lib/availability";

/**
 * GET /api/professionals/[slug]/availability?date=YYYY-MM-DD&duration=90
 * Calcula bloques horarios disponibles para una fecha y duración total dada,
 * evitando solapamientos con citas existentes (PENDING o CONFIRMED).
 */
export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get("date");
    const duration = Number(searchParams.get("duration") || "60");

    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return NextResponse.json(
        { error: "Parámetro 'date' inválido. Usa formato YYYY-MM-DD." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(duration) || duration <= 0) {
      return NextResponse.json(
        { error: "Duración inválida." },
        { status: 400 }
      );
    }

    const profile = await prisma.professionalProfile.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profesional no encontrado." }, { status: 404 });
    }

    const [year, month, day] = dateStr.split("-").map(Number);
    const targetDate = new Date(year, month - 1, day);
    const dayOfWeek = targetDate.getDay(); // 0=Dom ... 6=Sáb

    const availability = await prisma.availability.findUnique({
      where: {
        profileId_dayOfWeek: {
          profileId: profile.id,
          dayOfWeek,
        },
      },
    });

    if (!availability || !availability.isActive) {
      return NextResponse.json({ slots: [], message: "El profesional no atiende este día." });
    }

    const dayStart = new Date(year, month - 1, day, 0, 0, 0, 0);
    const dayEnd = new Date(year, month - 1, day, 23, 59, 59, 999);

    const existingAppointments = await prisma.appointment.findMany({
      where: {
        profileId: profile.id,
        status: { in: ["PENDING", "CONFIRMED"] },
        startAt: { gte: dayStart, lte: dayEnd },
      },
      select: { startAt: true, endAt: true },
    });

    const slots = computeAvailableSlots({
      dateStr,
      startTime: availability.startTime,
      endTime: availability.endTime,
      blockedRanges: parseBlockedRanges(availability.blockedRangesJson),
      durationMinutes: duration,
      existingAppointments,
    });

    return NextResponse.json({ slots });
  } catch (error) {
    console.error("Error en GET /api/professionals/[slug]/availability:", error);
    return NextResponse.json(
      { error: "No se pudo calcular la disponibilidad." },
      { status: 500 }
    );
  }
}
