"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  MapPin,
  Star,
  XCircle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { APPOINTMENT_STATUS, AppointmentStatusKey } from "@/lib/constants";

interface ClientAppointment {
  id: string;
  startAt: string;
  endAt: string;
  totalPrice: number;
  totalDuration: number;
  status: AppointmentStatusKey;
  modality: string;
  notes: string | null;
  profile: {
    id: string;
    slug: string;
    brandName: string;
    city: string;
    state: string;
    address: string | null;
  };
  services: {
    id: string;
    serviceName: string;
    priceAtBook: number;
    durationAtBook: number;
  }[];
  review: {
    id: string;
    rating: number;
    comment: string;
  } | null;
}

/**
 * Dashboard del Cliente:
 * Muestra próximas citas, historial y permite publicar reseñas verificadas
 * tras completar un servicio.
 */
export default function ClientDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [appointments, setAppointments] = useState<ClientAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Estado para formulario de reseña
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchAppointments();
    }
  }, [status, router]);

  async function fetchAppointments() {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id: string) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) {
      fetchAppointments();
    }
  }

  async function handleSubmitReview(appointmentId: string) {
    if (!comment.trim()) return;
    setSubmittingReview(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId, rating, comment }),
    });
    setSubmittingReview(false);
    if (res.ok) {
      setReviewingId(null);
      setComment("");
      setRating(5);
      fetchAppointments();
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-ink-muted">
        Cargando tus citas...
      </div>
    );
  }

  const upcoming = appointments.filter(
    (a) => a.status === "PENDING" || a.status === "CONFIRMED"
  );
  const history = appointments.filter(
    (a) => a.status === "COMPLETED" || a.status === "CANCELLED"
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink-primary">
            Hola, {session?.user?.name}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Gestiona tus próximas reservas e historial de belleza
          </p>
        </div>
        <Link
          href="/#explorar"
          className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-xs font-semibold text-bg-primary hover:bg-gold-light"
        >
          <Sparkles className="h-4 w-4" />
          Nueva reserva
        </Link>
      </div>

      {/* Próximas Citas */}
      <section className="mb-10">
        <h2 className="mb-4 font-serif text-xl font-semibold text-ink-primary">
          Próximas citas ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong bg-bg-secondary p-8 text-center text-sm text-ink-muted">
            No tienes citas próximas agendadas.
          </div>
        ) : (
          <div className="space-y-4">
            {upcoming.map((appt) => {
              const st = APPOINTMENT_STATUS[appt.status] ?? APPOINTMENT_STATUS.PENDING;
              const dateObj = new Date(appt.startAt);
              return (
                <div
                  key={appt.id}
                  className="rounded-2xl border border-line-subtle bg-bg-secondary p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/pro/${appt.profile.slug}`}
                          className="font-serif text-lg font-semibold text-ink-primary hover:text-gold-light"
                        >
                          {appt.profile.brandName}
                        </Link>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.badgeClass}`}
                        >
                          {st.label}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-gold" />
                          {dateObj.toLocaleDateString("es-VE", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-gold" />
                          {dateObj.toLocaleTimeString("es-VE", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          ({appt.totalDuration} min)
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-gold" />
                          {appt.modality === "HOME" ? "A domicilio" : appt.profile.city}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-semibold text-gold-light">
                        ${appt.totalPrice}
                      </p>
                      <button
                        onClick={() => handleCancel(appt.id)}
                        className="mt-2 inline-flex items-center gap-1 text-xs text-rose-400 hover:underline"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelar cita
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-line-subtle pt-3">
                    {appt.services.map((s) => (
                      <span
                        key={s.id}
                        className="rounded-lg bg-bg-elevated px-2.5 py-1 text-xs text-ink-secondary"
                      >
                        {s.serviceName} (${s.priceAtBook})
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Historial y Reseñas */}
      <section>
        <h2 className="mb-4 font-serif text-xl font-semibold text-ink-primary">
          Historial de citas ({history.length})
        </h2>
        {history.length === 0 ? (
          <p className="text-sm text-ink-muted">Aún no tienes citas en tu historial.</p>
        ) : (
          <div className="space-y-4">
            {history.map((appt) => {
              const st = APPOINTMENT_STATUS[appt.status] ?? APPOINTMENT_STATUS.COMPLETED;
              const dateObj = new Date(appt.startAt);
              return (
                <div
                  key={appt.id}
                  className="rounded-2xl border border-line-subtle bg-bg-secondary p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/pro/${appt.profile.slug}`}
                          className="font-serif text-base font-semibold text-ink-primary hover:text-gold-light"
                        >
                          {appt.profile.brandName}
                        </Link>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.badgeClass}`}
                        >
                          {st.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        {dateObj.toLocaleDateString("es-VE", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}{" "}
                        · {appt.services.map((s) => s.serviceName).join(", ")}
                      </p>
                    </div>
                    <span className="font-semibold text-ink-primary">${appt.totalPrice}</span>
                  </div>

                  {/* Reseña existente o botón para calificar */}
                  {appt.status === "COMPLETED" && (
                    <div className="mt-4 border-t border-line-subtle pt-3">
                      {appt.review ? (
                        <div className="flex items-start gap-2 text-xs text-ink-secondary">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          <div>
                            <div className="flex items-center gap-1">
                              <span className="font-medium text-ink-primary">Tu reseña:</span>
                              {Array.from({ length: appt.review.rating }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="h-3 w-3 fill-gold text-gold"
                                />
                              ))}
                            </div>
                            <p className="mt-1">{appt.review.comment}</p>
                          </div>
                        </div>
                      ) : reviewingId === appt.id ? (
                        <div className="space-y-3 rounded-xl bg-bg-elevated p-4">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-ink-secondary">
                              Calificación:
                            </span>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className="p-0.5"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    star <= rating
                                      ? "fill-gold text-gold"
                                      : "text-ink-muted"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={2}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Cuéntanos cómo fue tu experiencia..."
                            className="w-full rounded-xl border border-line-strong bg-bg-primary p-2.5 text-xs text-ink-primary focus:border-gold focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={submittingReview}
                              onClick={() => handleSubmitReview(appt.id)}
                              className="rounded-lg bg-gold px-3.5 py-1.5 text-xs font-semibold text-bg-primary hover:bg-gold-light"
                            >
                              {submittingReview ? "Publicando..." : "Publicar reseña"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setReviewingId(null)}
                              className="rounded-lg border border-line-strong px-3 py-1.5 text-xs text-ink-secondary"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setReviewingId(appt.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:underline"
                        >
                          <Star className="h-3.5 w-3.5" />
                          Dejar reseña verificada
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
