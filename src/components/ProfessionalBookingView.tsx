"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Home,
  Star,
  Clock,
  Check,
  Plus,
  Minus,
  Calendar,
  Award,
  AlertCircle,
  Sparkles,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import { SPECIALTY_LEVELS, SpecialtyLevelKey, DAYS_OF_WEEK } from "@/lib/constants";
import { calculateScheduleSummary, parseBlockedRanges } from "@/lib/availability";
import { getSpecialtyFields, parseExtraDetails } from "@/lib/specialty-fields";
import { PortfolioCarousel } from "@/components/PortfolioCarousel";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Specialty {
  id: string;
  level: string;
  certifications: string;
  certificateName?: string | null;
  certificateUrl?: string | null;
  extraDetails?: string | null;
  yearsExp: number;
  category: Category;
}

interface ServiceItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  prerequisites: string | null;
  category: Category;
}

interface PortfolioItem {
  id: string;
  categoryId: string;
  title: string;
  imageUrl: string;
  imagesJson?: string | null;
  description: string | null;
  category: Category;
}

interface AvailabilityItem {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  blockedRangesJson?: string | null;
  isActive: boolean;
}

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  client: { name: string; avatarUrl: string | null };
}

export interface ProfessionalDetail {
  id: string;
  slug: string;
  brandName: string;
  accountType: string;
  bio: string;
  city: string;
  state: string;
  country: string;
  address: string | null;
  offersHomeService: boolean;
  avatarUrl: string | null;
  coverUrl: string | null;
  specialties: Specialty[];
  services: ServiceItem[];
  portfolioItems: PortfolioItem[];
  availabilities: AvailabilityItem[];
  reviews: ReviewItem[];
}

/**
 * Vista interactiva del perfil público del profesional con pestañas por especialidad,
 * portafolio etiquetado, carrito multiservicio y motor de disponibilidad sin solapamientos.
 */
export function ProfessionalBookingView({
  professional,
}: {
  professional: ProfessionalDetail;
}) {
  const { data: session } = useSession();
  const router = useRouter();

  // Pestaña activa: "ALL" o el slug de una categoría
  const [activeTab, setActiveTab] = useState<string>("ALL");

  // Carrito de servicios seleccionados
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>([]);

  // Fecha seleccionada (por defecto mañana en formato YYYY-MM-DD)
  const tomorrowStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }, []);

  const [selectedDate, setSelectedDate] = useState<string>(tomorrowStr);
  const [slots, setSlots] = useState<{ time: string; startAt: string; endAt: string }[]>([]);
  const [slotsMessage, setSlotsMessage] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [modality, setModality] = useState<"STUDIO" | "HOME">("STUDIO");
  const [notes, setNotes] = useState("");

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const totalDuration = useMemo(
    () => selectedServices.reduce((acc, s) => acc + s.durationMinutes, 0),
    [selectedServices]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((acc, s) => acc + s.price, 0),
    [selectedServices]
  );

  const avgRating = useMemo(() => {
    if (professional.reviews.length === 0) return null;
    const sum = professional.reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / professional.reviews.length).toFixed(1);
  }, [professional.reviews]);

  // Filtrar servicios y portafolio según pestaña de especialidad
  const visibleServices = useMemo(() => {
    if (activeTab === "ALL") return professional.services;
    return professional.services.filter((s) => s.category.slug === activeTab);
  }, [activeTab, professional.services]);

  const visiblePortfolio = useMemo(() => {
    if (activeTab === "ALL") return professional.portfolioItems;
    return professional.portfolioItems.filter((p) => p.category.slug === activeTab);
  }, [activeTab, professional.portfolioItems]);

  const activeSpecialty = useMemo(() => {
    if (activeTab === "ALL") return null;
    return professional.specialties.find((sp) => sp.category.slug === activeTab) || null;
  }, [activeTab, professional.specialties]);

  // Consultar disponibilidad cada vez que cambie la fecha o la duración total
  useEffect(() => {
    if (totalDuration <= 0 || !selectedDate) {
      setSlots([]);
      setSelectedSlot(null);
      return;
    }

    let cancelled = false;
    async function fetchSlots() {
      setLoadingSlots(true);
      setSlotsMessage(null);
      setSelectedSlot(null);
      try {
        const res = await fetch(
          `/api/professionals/${professional.slug}/availability?date=${selectedDate}&duration=${totalDuration}`
        );
        const data = await res.json();
        if (!cancelled) {
          setSlots(data.slots || []);
          setSlotsMessage(data.message || null);
        }
      } catch {
        if (!cancelled) {
          setSlots([]);
          setSlotsMessage("No se pudo consultar la disponibilidad.");
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }

    fetchSlots();
    return () => {
      cancelled = true;
    };
  }, [professional.slug, selectedDate, totalDuration]);

  function toggleService(service: ServiceItem) {
    setBookingSuccess(null);
    setBookingError(null);
    setSelectedServices((prev) => {
      const exists = prev.some((s) => s.id === service.id);
      if (exists) return prev.filter((s) => s.id !== service.id);
      return [...prev, service];
    });
  }

  async function handleConfirmBooking() {
    if (!session?.user) {
      router.push("/login");
      return;
    }

    if (selectedServices.length === 0 || !selectedSlot) {
      setBookingError("Selecciona al menos un servicio y un bloque horario.");
      return;
    }

    setBookingLoading(true);
    setBookingError(null);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: professional.id,
          serviceIds: selectedServices.map((s) => s.id),
          startAt: selectedSlot,
          modality,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "No se pudo confirmar la reserva.");
        setBookingLoading(false);
        return;
      }

      setBookingSuccess(
        "¡Reserva registrada con éxito! Puedes ver su estado en tu panel de citas."
      );
      setSelectedServices([]);
      setSelectedSlot(null);
      setNotes("");
    } catch {
      setBookingError("Error de conexión al confirmar reserva.");
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div className="pb-16">
      {/* Banner / Portada */}
      <div className="relative h-56 w-full bg-bg-secondary sm:h-72">
        {professional.coverUrl && (
          <img
            src={professional.coverUrl}
            alt={professional.brandName}
            className="h-full w-full object-cover opacity-50"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/50 to-transparent" />
      </div>

      <div className="mx-auto -mt-20 max-w-7xl px-4 sm:px-6">
        {/* Cabecera del perfil */}
        <div className="relative rounded-2xl border border-line-subtle bg-bg-secondary p-6 shadow-2xl">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <img
                src={
                  professional.avatarUrl ||
                  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=300&q=80"
                }
                alt={professional.brandName}
                className="h-24 w-24 rounded-2xl border-2 border-gold/60 object-cover shadow-lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-2xl font-semibold text-ink-primary sm:text-3xl">
                    {professional.brandName}
                  </h1>
                  <span className="rounded-md border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-gold-light">
                    {professional.accountType === "SALON"
                      ? "Estudio / Salón"
                      : "Profesional Independiente"}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-gold" />
                    {professional.city}, {professional.state}
                    {professional.address ? ` · ${professional.address}` : ""}
                  </span>
                  {professional.offersHomeService && (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <Home className="h-4 w-4" />
                      Servicio a domicilio disponible
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start rounded-xl border border-line-subtle bg-bg-elevated px-4 py-2.5 sm:self-auto">
              <Star className="h-5 w-5 fill-gold text-gold" />
              <div>
                <p className="text-sm font-semibold text-ink-primary">
                  {avgRating ?? "Nuevo"}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {professional.reviews.length}{" "}
                  {professional.reviews.length === 1 ? "reseña" : "reseñas"}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-secondary">
            {professional.bio}
          </p>

          {/* Horario resumido (restando horas no laborables) */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line-subtle pt-4 text-xs text-ink-muted">
            <span className="font-medium text-ink-secondary">Horario:</span>
            {professional.availabilities.map((av) => {
              const day = DAYS_OF_WEEK.find((d) => d.value === av.dayOfWeek);
              const summary = calculateScheduleSummary(
                av.startTime,
                av.endTime,
                parseBlockedRanges(av.blockedRangesJson)
              );
              if (summary.availableIntervals.length === 0) return null;
              return (
                <span
                  key={av.dayOfWeek}
                  className="rounded-md border border-line-subtle bg-bg-elevated px-2 py-0.5"
                >
                  {day?.short}:{" "}
                  {summary.availableIntervals
                    .map((iv) => `${iv.startTime}–${iv.endTime}`)
                    .join(", ")}
                </span>
              );
            })}
          </div>
        </div>

        {/* Pestañas por especialidad */}
        <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab("ALL")}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              activeTab === "ALL"
                ? "border-gold bg-gold text-bg-primary"
                : "border-line-subtle bg-bg-secondary text-ink-secondary hover:border-line-strong"
            }`}
          >
            Todas las especialidades ({professional.services.length})
          </button>
          {professional.specialties.map((sp) => (
            <button
              key={sp.id}
              onClick={() => setActiveTab(sp.category.slug)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                activeTab === sp.category.slug
                  ? "border-gold bg-gold text-bg-primary"
                  : "border-line-subtle bg-bg-secondary text-ink-secondary hover:border-line-strong"
              }`}
            >
              {sp.category.name}
            </button>
          ))}
        </div>

        {/* Contenido principal en 2 columnas: Izquierda (Servicios, Certificaciones, Portafolio, Reseñas) + Derecha (Carrito & Calendario) */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {/* Detalle de certificaciones de la especialidad activa */}
            {activeSpecialty && (
              <div className="rounded-2xl border border-gold/30 bg-gold/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-gold" />
                    <h2 className="font-serif text-lg font-semibold text-ink-primary">
                      {activeSpecialty.category.name}
                    </h2>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                      (
                        SPECIALTY_LEVELS[activeSpecialty.level as SpecialtyLevelKey] ??
                        SPECIALTY_LEVELS.PRO
                      ).badgeClass
                    }`}
                  >
                    {(
                      SPECIALTY_LEVELS[activeSpecialty.level as SpecialtyLevelKey] ??
                      SPECIALTY_LEVELS.PRO
                    ).label}{" "}
                    · {activeSpecialty.yearsExp} años exp.
                  </span>
                </div>
                {activeSpecialty.certifications && (
                  <ul className="mt-3 space-y-1 text-xs text-ink-secondary">
                    {activeSpecialty.certifications.split("\n").map((cert, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-gold" />
                        {cert}
                      </li>
                    ))}
                  </ul>
                )}

                {(activeSpecialty.certificateName || activeSpecialty.certificateUrl) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gold/20 pt-3 text-xs">
                    <span className="font-medium text-ink-primary">
                      Certificado: {activeSpecialty.certificateName || "Documento adjunto"}
                    </span>
                    {activeSpecialty.certificateUrl && (
                      <a
                        href={activeSpecialty.certificateUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold/10 px-2.5 py-1 text-[11px] font-semibold text-gold-light hover:bg-gold/20"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Ver certificado
                      </a>
                    )}
                  </div>
                )}

                {(() => {
                  const details = parseExtraDetails(activeSpecialty.extraDetails);
                  const fields = getSpecialtyFields(activeSpecialty.category.slug).filter(
                    (f) => details[f.key]?.trim()
                  );
                  if (fields.length === 0) return null;
                  return (
                    <div className="mt-3 grid gap-2 border-t border-gold/20 pt-3 sm:grid-cols-2">
                      {fields.map((f) => (
                        <div key={f.key} className="text-xs">
                          <span className="font-medium text-gold-light">{f.label}: </span>
                          <span className="text-ink-secondary">{details[f.key]}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Catálogo de Servicios */}
            <section>
              <h2 className="mb-4 font-serif text-xl font-semibold text-ink-primary">
                Servicios disponibles
              </h2>
              <div className="space-y-3">
                {visibleServices.map((service) => {
                  const isSelected = selectedServices.some((s) => s.id === service.id);
                  return (
                    <div
                      key={service.id}
                      className={`rounded-2xl border p-4 transition ${
                        isSelected
                          ? "border-gold bg-gold/5"
                          : "border-line-subtle bg-bg-secondary hover:border-line-strong"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-medium text-ink-primary">{service.name}</h3>
                            <span className="rounded bg-bg-elevated px-2 py-0.5 text-[10px] text-ink-muted">
                              {service.category.name}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-ink-secondary">
                            {service.description}
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-gold" />
                              {service.durationMinutes} min
                            </span>
                            {service.prerequisites && (
                              <span className="inline-flex items-center gap-1 text-amber-300/90">
                                <AlertCircle className="h-3.5 w-3.5" />
                                {service.prerequisites}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span className="text-lg font-semibold text-gold-light">
                            ${service.price}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleService(service)}
                            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                              isSelected
                                ? "bg-gold text-bg-primary"
                                : "border border-line-strong bg-bg-elevated text-ink-primary hover:border-gold/60"
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Minus className="h-3.5 w-3.5" /> Quitar
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" /> Añadir
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Portafolio Etiquetado */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <h2 className="font-serif text-xl font-semibold text-ink-primary">
                  Portafolio de trabajos
                </h2>
              </div>
              {visiblePortfolio.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  Aún no hay fotos cargadas para esta especialidad.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {visiblePortfolio.map((item) => {
                    let images: string[] = [];
                    try {
                      const parsed = JSON.parse(item.imagesJson || "[]");
                      if (Array.isArray(parsed)) images = parsed.filter(Boolean);
                    } catch {
                      images = [];
                    }
                    if (images.length === 0 && item.imageUrl) {
                      images = [item.imageUrl];
                    }

                    return (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-line-subtle bg-bg-secondary"
                      >
                        <PortfolioCarousel
                          images={images}
                          title={item.title}
                          categoryName={item.category.name}
                          heightClass="h-56"
                        />
                        <div className="p-3.5">
                          <p className="text-sm font-medium text-ink-primary">{item.title}</p>
                          {item.description && (
                            <p className="mt-1 text-xs text-ink-secondary">{item.description}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Reseñas Verificadas */}
            <section>
              <h2 className="mb-4 font-serif text-xl font-semibold text-ink-primary">
                Reseñas verificadas ({professional.reviews.length})
              </h2>
              {professional.reviews.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  Este profesional aún no tiene reseñas publicadas.
                </p>
              ) : (
                <div className="space-y-3">
                  {professional.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-line-subtle bg-bg-secondary p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-ink-primary">
                          {rev.client.name}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-gold text-gold" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Columna Derecha: Carrito de Reserva y Agenda */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-line-subtle bg-bg-secondary p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-line-subtle pb-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-ink-primary">
                    Tu Reserva
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {professional.accountType === "INDEPENDENT"
                      ? "Reserva directa con el especialista"
                      : "Estudio · Asignación automática en recepción"}
                  </p>
                </div>
                <Sparkles className="h-5 w-5 text-gold" />
              </div>

              {bookingSuccess && (
                <div className="mt-4 rounded-xl border border-emerald-700/60 bg-emerald-950/60 p-4 text-xs text-emerald-200">
                  <p className="font-semibold">{bookingSuccess}</p>
                  <Link
                    href="/dashboard/client"
                    className="mt-2 inline-block font-semibold text-gold-light underline"
                  >
                    Ir a Mis Citas →
                  </Link>
                </div>
              )}

              {bookingError && (
                <div className="mt-4 rounded-xl border border-rose-800/60 bg-rose-950/50 p-3 text-xs text-rose-200">
                  {bookingError}
                </div>
              )}

              {selectedServices.length === 0 ? (
                <div className="py-10 text-center text-sm text-ink-muted">
                  Añade uno o más servicios de la lista para ver los horarios disponibles.
                </div>
              ) : (
                <div className="mt-4 space-y-5">
                  {/* Lista de servicios seleccionados */}
                  <div className="space-y-2">
                    {selectedServices.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded-xl bg-bg-elevated px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-medium text-ink-primary">{s.name}</p>
                          <p className="text-ink-muted">{s.durationMinutes} min</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gold-light">${s.price}</span>
                          <button
                            onClick={() => toggleService(s)}
                            className="text-ink-muted hover:text-rose-400"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totales */}
                  <div className="flex items-center justify-between border-y border-line-subtle py-3 text-sm">
                    <span className="text-ink-secondary">
                      Duración total: <strong className="text-ink-primary">{totalDuration} min</strong>
                    </span>
                    <span className="text-lg font-semibold text-gold-light">
                      Total: ${totalPrice}
                    </span>
                  </div>

                  {/* Modalidad si ofrece domicilio */}
                  {professional.offersHomeService && (
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                        Modalidad de atención
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setModality("STUDIO")}
                          className={`rounded-xl border py-2 text-xs font-medium transition ${
                            modality === "STUDIO"
                              ? "border-gold bg-gold/10 text-gold-light"
                              : "border-line-strong bg-bg-elevated text-ink-secondary"
                          }`}
                        >
                          En estudio
                        </button>
                        <button
                          type="button"
                          onClick={() => setModality("HOME")}
                          className={`rounded-xl border py-2 text-xs font-medium transition ${
                            modality === "HOME"
                              ? "border-gold bg-gold/10 text-gold-light"
                              : "border-line-strong bg-bg-elevated text-ink-secondary"
                          }`}
                        >
                          A domicilio
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Selector de Fecha */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
                      <Calendar className="h-3.5 w-3.5 text-gold" />
                      Elige una fecha
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
                    />
                  </div>

                  {/* Bloques Horarios Disponibles */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-ink-secondary">
                      Horarios disponibles ({totalDuration} min libres)
                    </label>
                    {loadingSlots ? (
                      <p className="text-xs text-ink-muted">Calculando disponibilidad...</p>
                    ) : slots.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-line-strong p-3 text-xs text-ink-muted">
                        {slotsMessage || "No hay bloques disponibles para esta fecha."}
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                        {slots.map((slot) => (
                          <button
                            key={slot.startAt}
                            type="button"
                            onClick={() => setSelectedSlot(slot.startAt)}
                            className={`rounded-xl border py-2 text-xs font-medium transition ${
                              selectedSlot === slot.startAt
                                ? "border-gold bg-gold text-bg-primary"
                                : "border-line-strong bg-bg-elevated text-ink-primary hover:border-gold/50"
                            }`}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Notas del cliente */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                      Notas o preferencias (opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ej. Alergia a algún producto, dirección exacta si es a domicilio..."
                      className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-xs text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={bookingLoading || !selectedSlot}
                    onClick={handleConfirmBooking}
                    className="w-full rounded-xl bg-gold py-3 text-sm font-semibold text-bg-primary transition hover:bg-gold-light disabled:opacity-50"
                  >
                    {session?.user
                      ? bookingLoading
                        ? "Confirmando..."
                        : "Confirmar Reserva"
                      : "Inicia sesión para reservar"}
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
