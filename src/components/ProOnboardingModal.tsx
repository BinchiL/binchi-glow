"use client";

import { useState } from "react";
import {
  Sparkles,
  Calendar,
  Award,
  Scissors,
  Image as ImageIcon,
  Clock,
  ArrowRight,
  ArrowLeft,
  X,
  CheckCircle2,
} from "lucide-react";

type TabKey = "APPOINTMENTS" | "PROFILE" | "SERVICES" | "PORTFOLIO" | "SCHEDULE";

interface Step {
  title: string;
  subtitle: string;
  description: string;
  tips: string[];
  tab: TabKey;
  icon: typeof Sparkles;
}

const ONBOARDING_STEPS: Step[] = [
  {
    title: "¡Bienvenido a tu Panel Profesional!",
    subtitle: "Guía rápida de inicio",
    description:
      "Aquí administras todo tu negocio en Binchi Glow. En menos de 2 minutos conocerás cada sección para que tu perfil público quede listo para recibir reservas.",
    tips: [
      "Puedes volver a abrir esta guía cuando quieras desde el botón 'Guía rápida'.",
      "Tu perfil público ya está creado; solo falta personalizarlo a tu estilo.",
    ],
    tab: "PROFILE",
    icon: Sparkles,
  },
  {
    title: "1. Marca, Ubicación y Especialidades",
    subtitle: "Pestaña: Marca y Especialidades",
    description:
      "Sube tu foto de perfil y portada directamente desde tu dispositivo, elige tu Estado y Ciudad, y marca todas las especialidades que dominas.",
    tips: [
      "En cada especialidad puedes agregar un certificado opcional (archivo o imagen).",
      "Completa los campos específicos de tu rubro (ej. técnicas de barbería, sistemas de uñas, aparatología, etc.).",
    ],
    tab: "PROFILE",
    icon: Award,
  },
  {
    title: "2. Catálogo de Servicios",
    subtitle: "Pestaña: Servicios",
    description:
      "Crea los servicios que tus clientes podrán reservar: define categoría, precio en USD, duración en minutos y requisitos previos.",
    tips: [
      "Los clientes pueden combinar varios servicios en una misma cita.",
      "La duración total se usa para calcular automáticamente tus bloques libres.",
    ],
    tab: "SERVICES",
    icon: Scissors,
  },
  {
    title: "3. Portafolio Visual en Carrusel",
    subtitle: "Pestaña: Portafolio",
    description:
      "Muestra tus mejores trabajos subiendo de 1 a 5 fotos directamente desde tu dispositivo (la primera es obligatoria y las otras 4 opcionales).",
    tips: [
      "En tu perfil público, cada trabajo se mostrará como un carrusel interactivo.",
      "Etiqueta cada proyecto con su categoría para que aparezca al filtrar por especialidad.",
    ],
    tab: "PORTFOLIO",
    icon: ImageIcon,
  },
  {
    title: "4. Horario Semanal y Horas Bloqueadas",
    subtitle: "Pestaña: Horario Semanal",
    description:
      "Configura tu jornada laboral por día y agrega las horas en las que NO deseas trabajar (almuerzo, descansos o diligencias).",
    tips: [
      "El sistema resta automáticamente las horas bloqueadas y te muestra tus horas netas disponibles.",
      "Las horas que marques como no laborables no se mostrarán en tu perfil público.",
    ],
    tab: "SCHEDULE",
    icon: Clock,
  },
  {
    title: "5. Gestión de Citas y Reservas",
    subtitle: "Pestaña: Citas",
    description:
      "Revisa las solicitudes de tus clientes, confirma citas pendientes, márcalas como completadas al finalizar o cancélalas si es necesario.",
    tips: [
      "Solo las citas marcadas como Completadas permiten al cliente dejar una reseña verificada.",
    ],
    tab: "APPOINTMENTS",
    icon: Calendar,
  },
];

interface ProOnboardingModalProps {
  onSelectTab: (tab: TabKey) => void;
  onClose: (markCompleted: boolean) => void;
}

/**
 * Recorrido guiado interactivo para profesionales recién registrados.
 */
export function ProOnboardingModal({ onSelectTab, onClose }: ProOnboardingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = ONBOARDING_STEPS[stepIdx];
  const Icon = step.icon;
  const isLast = stepIdx === ONBOARDING_STEPS.length - 1;

  function goTo(nextIdx: number) {
    setStepIdx(nextIdx);
    onSelectTab(ONBOARDING_STEPS[nextIdx].tab);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-gold/40 bg-bg-secondary p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => onClose(true)}
          aria-label="Cerrar guía"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted hover:bg-bg-elevated hover:text-ink-primary"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Indicador de progreso */}
        <div className="mb-4 flex items-center gap-1.5">
          {ONBOARDING_STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                i <= stepIdx ? "bg-gold" : "bg-bg-elevated"
              }`}
            />
          ))}
        </div>

        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
              {step.subtitle} · Paso {stepIdx + 1} de {ONBOARDING_STEPS.length}
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-semibold text-ink-primary">
              {step.title}
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{step.description}</p>

        <ul className="mt-4 space-y-2 rounded-xl border border-line-subtle bg-bg-elevated/70 p-4">
          {step.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-ink-primary">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onClose(true)}
            className="text-xs font-medium text-ink-muted hover:text-ink-primary"
          >
            Omitir tutorial
          </button>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => goTo(stepIdx - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-line-strong px-3.5 py-2 text-xs font-semibold text-ink-primary hover:border-gold/50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Anterior
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={() => {
                  onSelectTab("PROFILE");
                  onClose(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-bg-primary hover:bg-gold-light"
              >
                ¡Comenzar a configurar!
                <CheckCircle2 className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goTo(stepIdx + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-bg-primary hover:bg-gold-light"
              >
                Siguiente
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
