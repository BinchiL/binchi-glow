/**
 * Motor de cálculo de disponibilidad horaria.
 * Genera bloques horarios libres de solapamientos en intervalos de 30 minutos
 * según la jornada laboral del profesional, las horas bloqueadas (no laborables),
 * la duración total solicitada y las citas activas existentes.
 */

export interface TimeInterval {
  startAt: Date;
  endAt: Date;
}

export interface BlockedRange {
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  reason?: string;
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
export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return 0;
  return hours * 60 + minutes;
}

/**
 * Formatea minutos desde medianoche a "HH:mm".
 */
export function formatMinutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/**
 * Formatea una duración en minutos como texto legible (ej. "7h 30m" o "8h").
 */
export function formatDurationHours(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0h";
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Parsea el JSON de rangos bloqueados almacenado en BD.
 */
export function parseBlockedRanges(jsonStr?: string | null): BlockedRange[] {
  if (!jsonStr) return [];
  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r) => r && typeof r.startTime === "string" && typeof r.endTime === "string"
    );
  } catch {
    return [];
  }
}

/**
 * Calcula los tramos netos disponibles de un día restando los rangos bloqueados
 * a la jornada laboral [startTime, endTime], junto con los totales en minutos.
 */
export function calculateScheduleSummary(
  startTime: string,
  endTime: string,
  blockedRanges: BlockedRange[] = []
): {
  grossMinutes: number;
  blockedMinutes: number;
  netMinutes: number;
  availableIntervals: { startTime: string; endTime: string }[];
} {
  const workStart = parseTimeToMinutes(startTime);
  const workEnd = parseTimeToMinutes(endTime);
  if (workEnd <= workStart) {
    return { grossMinutes: 0, blockedMinutes: 0, netMinutes: 0, availableIntervals: [] };
  }

  const grossMinutes = workEnd - workStart;

  // Recortar y fusionar rangos bloqueados dentro de la jornada laboral
  const normalizedBlocks = blockedRanges
    .map((b) => ({
      start: Math.max(workStart, parseTimeToMinutes(b.startTime)),
      end: Math.min(workEnd, parseTimeToMinutes(b.endTime)),
    }))
    .filter((b) => b.end > b.start)
    .sort((a, b) => a.start - b.start);

  const mergedBlocks: { start: number; end: number }[] = [];
  for (const b of normalizedBlocks) {
    const last = mergedBlocks[mergedBlocks.length - 1];
    if (!last || b.start > last.end) {
      mergedBlocks.push({ ...b });
    } else {
      last.end = Math.max(last.end, b.end);
    }
  }

  const blockedMinutes = mergedBlocks.reduce((acc, b) => acc + (b.end - b.start), 0);
  const netMinutes = Math.max(0, grossMinutes - blockedMinutes);

  const availableIntervals: { startTime: string; endTime: string }[] = [];
  let cursor = workStart;
  for (const b of mergedBlocks) {
    if (b.start > cursor) {
      availableIntervals.push({
        startTime: formatMinutesToTime(cursor),
        endTime: formatMinutesToTime(b.start),
      });
    }
    cursor = Math.max(cursor, b.end);
  }
  if (cursor < workEnd) {
    availableIntervals.push({
      startTime: formatMinutesToTime(cursor),
      endTime: formatMinutesToTime(workEnd),
    });
  }

  return { grossMinutes, blockedMinutes, netMinutes, availableIntervals };
}

/**
 * Calcula los bloques disponibles para una fecha ("YYYY-MM-DD").
 */
export function computeAvailableSlots(params: {
  dateStr: string;
  startTime: string;
  endTime: string;
  blockedRanges?: BlockedRange[];
  durationMinutes: number;
  existingAppointments: TimeInterval[];
  stepMinutes?: number;
  now?: Date;
}): AvailableSlot[] {
  const {
    dateStr,
    startTime,
    endTime,
    blockedRanges = [],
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

  const parsedBlocks = blockedRanges
    .map((b) => ({
      start: parseTimeToMinutes(b.startTime),
      end: parseTimeToMinutes(b.endTime),
    }))
    .filter((b) => b.end > b.start);

  const [year, month, day] = dateStr.split("-").map(Number);
  const slots: AvailableSlot[] = [];

  for (let current = workStartMin; current + durationMinutes <= workEndMin; current += stepMinutes) {
    const slotEndMin = current + durationMinutes;

    // Verificar si el bloque choca con alguna hora no laborable del profesional
    const hitsBlockedRange = parsedBlocks.some(
      (b) => current < b.end && slotEndMin > b.start
    );
    if (hitsBlockedRange) {
      continue;
    }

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
