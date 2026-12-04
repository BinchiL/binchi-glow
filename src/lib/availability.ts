/**
 * Motor de cálculo de disponibilidad horaria.
 * Genera bloques horarios libres de solapamientos en intervalos de 30 minutos
 * según la jornada laboral del profesional, la duración total solicitada
 * y las citas activas existentes.
 */

export interface TimeInterval {
  startAt: Date;
  endAt: Date;
}

export interface AvailableSlot {
  /** Hora de inicio en formato "HH:mm" */
  time: string;
  /** Timestamp ISO completo de inicio */
  startAt: string;
  /** Timestamp ISO completo de fin */
  endAt: string;
}

/**
 * Convierte "HH:mm" a minutos desde la medianoche.
 */
function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Formatea minutos desde medianoche a "HH:mm".
 */
function formatMinutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/**
 * Calcula los bloques disponibles para una fecha ("YYYY-MM-DD").
 */
export function computeAvailableSlots(params: {
  dateStr: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  existingAppointments: TimeInterval[];
  stepMinutes?: number;
  now?: Date;
}): AvailableSlot[] {
  const {
    dateStr,
    startTime,
    endTime,
    durationMinutes,
    existingAppointments,
    stepMinutes = 30,
    now = new Date(),
  } = params;

  if (durationMinutes <= 0) return [];

  const workStartMin = parseTimeToMinutes(startTime);
  const workEndMin = parseTimeToMinutes(endTime);

  if (workEndMin <= workStartMin || workEndMin - workStartMin < durationMinutes) {
    return [];
  }

  const [year, month, day] = dateStr.split("-").map(Number);
  const slots: AvailableSlot[] = [];

  for (let current = workStartMin; current + durationMinutes <= workEndMin; current += stepMinutes) {
    const slotStart = new Date(year, month - 1, day, Math.floor(current / 60), current % 60, 0, 0);
    const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60000);

    // No permitir reservar en el pasado
    if (slotStart <= now) {
      continue;
    }

    // Verificar solapamiento: (startA < endB) && (endA > startB)
    const hasOverlap = existingAppointments.some(
      (appt) => slotStart < appt.endAt && slotEnd > appt.startAt
    );

    if (!hasOverlap) {
      slots.push({
        time: formatMinutesToTime(current),
        startAt: slotStart.toISOString(),
        endAt: slotEnd.toISOString(),
      });
    }
  }

  return slots;
}
