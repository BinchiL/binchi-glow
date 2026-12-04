/**
 * Constantes compartidas de dominio para Binchi Glow.
 * Mantiene consistencia entre UI, API y etiquetas en español.
 */

export const SPECIALTY_LEVELS = {
  BEGINNER: { label: "Principiante", badgeClass: "bg-zinc-800 text-zinc-300 border-zinc-700" },
  INTERMEDIATE: { label: "Intermedio", badgeClass: "bg-sky-950/60 text-sky-300 border-sky-800/60" },
  PRO: { label: "Pro", badgeClass: "bg-amber-950/60 text-amber-300 border-amber-700/60" },
  MASTER: { label: "Máster / Certificado", badgeClass: "bg-gold/20 text-gold-light border-gold/50" },
} as const;

export type SpecialtyLevelKey = keyof typeof SPECIALTY_LEVELS;

export const APPOINTMENT_STATUS = {
  PENDING: { label: "Pendiente", badgeClass: "bg-amber-950/70 text-amber-300 border-amber-700/50" },
  CONFIRMED: { label: "Confirmada", badgeClass: "bg-emerald-950/70 text-emerald-300 border-emerald-700/50" },
  COMPLETED: { label: "Completada", badgeClass: "bg-sky-950/70 text-sky-300 border-sky-700/50" },
  CANCELLED: { label: "Cancelada", badgeClass: "bg-rose-950/70 text-rose-300 border-rose-800/50" },
} as const;

export type AppointmentStatusKey = keyof typeof APPOINTMENT_STATUS;

export const ACCOUNT_TYPES = {
  INDEPENDENT: "Profesional Independiente",
  SALON: "Salón / Estudio",
} as const;

export const DAYS_OF_WEEK = [
  { value: 0, label: "Domingo", short: "Dom" },
  { value: 1, label: "Lunes", short: "Lun" },
  { value: 2, label: "Martes", short: "Mar" },
  { value: 3, label: "Miércoles", short: "Mié" },
  { value: 4, label: "Jueves", short: "Jue" },
  { value: 5, label: "Viernes", short: "Vie" },
  { value: 6, label: "Sábado", short: "Sáb" },
] as const;

/**
 * Convierte un texto en un slug URL amigable.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
