"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Award,
  Scissors,
  Image as ImageIcon,
  Clock,
  Check,
  Trash2,
  Plus,
  ExternalLink,
  Pencil,
} from "lucide-react";
import {
  APPOINTMENT_STATUS,
  AppointmentStatusKey,
  DAYS_OF_WEEK,
} from "@/lib/constants";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface SpecialtyForm {
  categoryId: string;
  level: string;
  yearsExp: number;
  certifications: string;
}

interface ServiceItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  prerequisites: string | null;
  isActive: boolean;
  category: Category;
}

interface PortfolioItem {
  id: string;
  categoryId: string;
  title: string;
  imageUrl: string;
  description: string | null;
  category: Category;
}

interface ProAppointment {
  id: string;
  startAt: string;
  totalPrice: number;
  totalDuration: number;
  status: AppointmentStatusKey;
  modality: string;
  notes: string | null;
  client: { name: string; email: string; phone: string | null };
  services: { id: string; serviceName: string }[];
}

type TabKey = "APPOINTMENTS" | "PROFILE" | "SERVICES" | "PORTFOLIO" | "SCHEDULE";

/**
 * Dashboard del Profesional:
 * Gestión integral de citas, marca personal, especialidades multidisciplinarias,
 * catálogo de servicios (CRUD), portafolio etiquetado y horario semanal.
 */
export default function ProfessionalDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabKey>("APPOINTMENTS");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Datos maestros
  const [categories, setCategories] = useState<Category[]>([]);
  const [appointments, setAppointments] = useState<ProAppointment[]>([]);
  const [apptFilter, setApptFilter] = useState<string>("ALL");

  // Estado de Perfil y Especialidades
  const [slug, setSlug] = useState("");
  const [brandName, setBrandName] = useState("");
  const [accountType, setAccountType] = useState("INDEPENDENT");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [address, setAddress] = useState("");
  const [offersHomeService, setOffersHomeService] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [specialties, setSpecialties] = useState<SpecialtyForm[]>([]);

  // Estado de Servicios
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [srvCategoryId, setSrvCategoryId] = useState("");
  const [srvName, setSrvName] = useState("");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvPrice, setSrvPrice] = useState("25");
  const [srvDuration, setSrvDuration] = useState("60");
  const [srvPrereq, setSrvPrereq] = useState("");

  // Estado de Portafolio
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [portCategoryId, setPortCategoryId] = useState("");
  const [portTitle, setPortTitle] = useState("");
  const [portImageUrl, setPortImageUrl] = useState("");
  const [portDesc, setPortDesc] = useState("");

  // Estado de Horario Semanal
  const [schedule, setSchedule] = useState<
    { dayOfWeek: number; startTime: string; endTime: string; isActive: boolean }[]
  >([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      if (session?.user?.role !== "PROFESSIONAL") {
        router.push("/dashboard/client");
        return;
      }
      loadAllData();
    }
  }, [status, session, router]);

  async function loadAllData() {
    setLoading(true);
    try {
      const [catRes, proRes, apptRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/pro/profile"),
        fetch("/api/appointments"),
      ]);

      if (catRes.ok) {
        const { categories: cats } = await catRes.json();
        setCategories(cats || []);
        if (cats?.length > 0) {
          setSrvCategoryId(cats[0].id);
          setPortCategoryId(cats[0].id);
        }
      }

      if (proRes.ok) {
        const { profile } = await proRes.json();
        setSlug(profile.slug);
        setBrandName(profile.brandName);
        setAccountType(profile.accountType);
        setBio(profile.bio);
        setCity(profile.city);
        setState(profile.state);
        setAddress(profile.address || "");
        setOffersHomeService(profile.offersHomeService);
        setAvatarUrl(profile.avatarUrl || "");
        setCoverUrl(profile.coverUrl || "");
        setSpecialties(
          profile.specialties.map(
            (sp: {
              categoryId: string;
              level: string;
              yearsExp: number;
              certifications: string;
            }) => ({
              categoryId: sp.categoryId,
              level: sp.level,
              yearsExp: sp.yearsExp,
              certifications: sp.certifications,
            })
          )
        );
        setServices(profile.services || []);
        setPortfolio(profile.portfolioItems || []);

        // Inicializar los 7 días de la semana
        const avMap = new Map<number, { startTime: string; endTime: string; isActive: boolean }>();
        for (const av of profile.availabilities || []) {
          avMap.set(av.dayOfWeek, {
            startTime: av.startTime,
            endTime: av.endTime,
            isActive: av.isActive,
          });
        }
        setSchedule(
          DAYS_OF_WEEK.map((d) => {
            const existing = avMap.get(d.value);
            return {
              dayOfWeek: d.value,
              startTime: existing?.startTime ?? "09:00",
              endTime: existing?.endTime ?? "18:00",
              isActive: existing?.isActive ?? false,
            };
          })
        );
      }

      if (apptRes.ok) {
        const { appointments: appts } = await apptRes.json();
        setAppointments(appts || []);
      }
    } finally {
      setLoading(false);
    }
  }

  function notify(msg: string) {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  }

  async function updateAppointmentStatus(id: string, newStatus: string) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      notify("Estado de cita actualizado.");
      const apptRes = await fetch("/api/appointments");
      if (apptRes.ok) {
        const data = await apptRes.json();
        setAppointments(data.appointments || []);
      }
    }
  }

  function toggleSpecialty(categoryId: string) {
    setSpecialties((prev) => {
      const exists = prev.some((s) => s.categoryId === categoryId);
      if (exists) return prev.filter((s) => s.categoryId !== categoryId);
      return [...prev, { categoryId, level: "PRO", yearsExp: 2, certifications: "" }];
    });
  }

  async function saveProfileAndSpecialties(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/pro/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brandName,
        accountType,
        bio,
        city,
        state,
        address,
        offersHomeService,
        avatarUrl,
        coverUrl,
        specialties,
      }),
    });
    if (res.ok) {
      notify("Perfil y especialidades guardados.");
    }
  }

  async function saveSchedule() {
    const res = await fetch("/api/pro/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ availabilities: schedule }),
    });
    if (res.ok) {
      notify("Horario semanal actualizado.");
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      categoryId: srvCategoryId,
      name: srvName,
      description: srvDesc,
      price: Number(srvPrice),
      durationMinutes: Number(srvDuration),
      prerequisites: srvPrereq,
    };

    const res = editingServiceId
      ? await fetch(`/api/pro/services/${editingServiceId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/pro/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      notify(editingServiceId ? "Servicio actualizado." : "Servicio creado.");
      setEditingServiceId(null);
      setSrvName("");
      setSrvDesc("");
      setSrvPrereq("");
      loadAllData();
    }
  }

  function startEditService(s: ServiceItem) {
    setEditingServiceId(s.id);
    setSrvCategoryId(s.categoryId);
    setSrvName(s.name);
    setSrvDesc(s.description);
    setSrvPrice(String(s.price));
    setSrvDuration(String(s.durationMinutes));
    setSrvPrereq(s.prerequisites || "");
  }

  async function handleDeleteService(id: string) {
    const res = await fetch(`/api/pro/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Servicio eliminado.");
      setServices((prev) => prev.filter((s) => s.id !== id));
    }
  }

  async function handleAddPortfolio(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/pro/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: portCategoryId,
        title: portTitle,
        imageUrl: portImageUrl,
        description: portDesc,
      }),
    });
    if (res.ok) {
      const { item } = await res.json();
      setPortfolio((prev) => [item, ...prev]);
      setPortTitle("");
      setPortImageUrl("");
      setPortDesc("");
      notify("Foto agregada al portafolio.");
    }
  }

  async function handleDeletePortfolio(id: string) {
    const res = await fetch(`/api/pro/portfolio/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPortfolio((prev) => prev.filter((p) => p.id !== id));
      notify("Foto eliminada.");
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-ink-muted">
        Cargando panel profesional...
      </div>
    );
  }

  const filteredAppointments =
    apptFilter === "ALL"
      ? appointments
      : appointments.filter((a) => a.status === apptFilter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Cabecera */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink-primary">
            Panel Profesional
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {brandName} · {city}, {state}
          </p>
        </div>

        {slug && (
          <Link
            href={`/pro/${slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/50 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold-light hover:bg-gold/20"
          >
            Ver mi perfil público
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {feedback && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-700/60 bg-emerald-950/60 px-4 py-3 text-xs font-medium text-emerald-200">
          <Check className="h-4 w-4" />
          {feedback}
        </div>
      )}

      {/* Navegación por pestañas */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto border-b border-line-subtle pb-3">
        {[
          { key: "APPOINTMENTS", label: "Citas", icon: Calendar },
          { key: "PROFILE", label: "Marca y Especialidades", icon: Award },
          { key: "SERVICES", label: "Servicios", icon: Scissors },
          { key: "PORTFOLIO", label: "Portafolio", icon: ImageIcon },
          { key: "SCHEDULE", label: "Horario Semanal", icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as TabKey)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.key
                  ? "bg-gold text-bg-primary"
                  : "bg-bg-secondary text-ink-secondary hover:bg-bg-elevated hover:text-ink-primary"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CITAS */}
      {activeTab === "APPOINTMENTS" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "ALL", label: "Todas" },
              { key: "PENDING", label: "Pendientes" },
              { key: "CONFIRMED", label: "Confirmadas" },
              { key: "COMPLETED", label: "Completadas" },
              { key: "CANCELLED", label: "Canceladas" },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setApptFilter(f.key)}
                className={`rounded-full border px-3.5 py-1 text-xs font-medium ${
                  apptFilter === f.key
                    ? "border-gold bg-gold/15 text-gold-light"
                    : "border-line-subtle bg-bg-secondary text-ink-secondary"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong bg-bg-secondary p-10 text-center text-sm text-ink-muted">
              No hay citas en esta categoría.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.map((appt) => {
                const st = APPOINTMENT_STATUS[appt.status] ?? APPOINTMENT_STATUS.PENDING;
                const d = new Date(appt.startAt);
                return (
                  <div
                    key={appt.id}
                    className="rounded-2xl border border-line-subtle bg-bg-secondary p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-ink-primary">
                            {appt.client.name}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.badgeClass}`}
                          >
                            {st.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-secondary">
                          {d.toLocaleDateString("es-VE", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })}{" "}
                          ·{" "}
                          {d.toLocaleTimeString("es-VE", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          ({appt.totalDuration} min) ·{" "}
                          {appt.modality === "HOME" ? "A domicilio" : "En estudio"}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted">
                          Servicios: {appt.services.map((s) => s.serviceName).join(", ")}
                        </p>
                        {appt.notes && (
                          <p className="mt-2 rounded-lg bg-bg-elevated px-3 py-1.5 text-xs text-amber-200/90">
                            Nota: {appt.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="text-lg font-semibold text-gold-light">
                          ${appt.totalPrice}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {appt.status === "PENDING" && (
                            <button
                              onClick={() =>
                                updateAppointmentStatus(appt.id, "CONFIRMED")
                              }
                              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                              Confirmar
                            </button>
                          )}
                          {(appt.status === "PENDING" ||
                            appt.status === "CONFIRMED") && (
                            <>
                              <button
                                onClick={() =>
                                  updateAppointmentStatus(appt.id, "COMPLETED")
                                }
                                className="rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
                              >
                                Completar
                              </button>
                              <button
                                onClick={() =>
                                  updateAppointmentStatus(appt.id, "CANCELLED")
                                }
                                className="rounded-lg border border-rose-700/60 px-3 py-1 text-xs text-rose-300 hover:bg-rose-950/60"
                              >
                                Cancelar
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MARCA Y ESPECIALIDADES */}
      {activeTab === "PROFILE" && (
        <form onSubmit={saveProfileAndSpecialties} className="space-y-6">
          <div className="rounded-2xl border border-line-subtle bg-bg-secondary p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-ink-primary">
              Identidad y Ubicación
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  Marca personal / Nombre del estudio
                </label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  Tipo de cuenta
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                >
                  <option value="INDEPENDENT">Profesional Independiente</option>
                  <option value="SALON">Estudio / Salón</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">Biografía</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">Ciudad</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  Estado / Región
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  Dirección del estudio
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  URL Foto de Perfil (Avatar)
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  URL Portada (Banner)
                </label>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-ink-primary">
              <input
                type="checkbox"
                checked={offersHomeService}
                onChange={(e) => setOffersHomeService(e.target.checked)}
                className="h-4 w-4 accent-gold"
              />
              Ofrezco servicio a domicilio en mi ciudad
            </label>
          </div>

          {/* Especialidades Multidisciplinarias */}
          <div className="rounded-2xl border border-line-subtle bg-bg-secondary p-6 space-y-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink-primary">
                Especialidades y Certificaciones
              </h2>
              <p className="text-xs text-ink-secondary">
                Selecciona todas las categorías que dominas y define tu nivel en cada una.
              </p>
            </div>

            <div className="space-y-3">
              {categories.map((cat) => {
                const selected = specialties.find((s) => s.categoryId === cat.id);
                return (
                  <div
                    key={cat.id}
                    className={`rounded-xl border p-4 transition ${
                      selected
                        ? "border-gold/50 bg-gold/5"
                        : "border-line-subtle bg-bg-elevated/40"
                    }`}
                  >
                    <label className="flex cursor-pointer items-center justify-between">
                      <span className="font-medium text-ink-primary">{cat.name}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(selected)}
                        onChange={() => toggleSpecialty(cat.id)}
                        className="h-4 w-4 accent-gold"
                      />
                    </label>

                    {selected && (
                      <div className="mt-3 grid gap-3 border-t border-line-subtle pt-3 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-[11px] text-ink-muted">
                            Nivel
                          </label>
                          <select
                            value={selected.level}
                            onChange={(e) =>
                              setSpecialties((prev) =>
                                prev.map((s) =>
                                  s.categoryId === cat.id
                                    ? { ...s, level: e.target.value }
                                    : s
                                )
                              )
                            }
                            className="w-full rounded-lg border border-line-strong bg-bg-elevated px-2.5 py-1.5 text-xs text-ink-primary"
                          >
                            <option value="BEGINNER">Principiante</option>
                            <option value="INTERMEDIATE">Intermedio</option>
                            <option value="PRO">Pro</option>
                            <option value="MASTER">Máster / Certificado</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] text-ink-muted">
                            Años de experiencia
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={selected.yearsExp}
                            onChange={(e) =>
                              setSpecialties((prev) =>
                                prev.map((s) =>
                                  s.categoryId === cat.id
                                    ? { ...s, yearsExp: Number(e.target.value) }
                                    : s
                                )
                              )
                            }
                            className="w-full rounded-lg border border-line-strong bg-bg-elevated px-2.5 py-1.5 text-xs text-ink-primary"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] text-ink-muted">
                            Certificaciones (una por línea)
                          </label>
                          <textarea
                            rows={2}
                            value={selected.certifications}
                            onChange={(e) =>
                              setSpecialties((prev) =>
                                prev.map((s) =>
                                  s.categoryId === cat.id
                                    ? { ...s, certifications: e.target.value }
                                    : s
                                )
                              )
                            }
                            className="w-full rounded-lg border border-line-strong bg-bg-elevated px-2.5 py-1.5 text-xs text-ink-primary"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-bg-primary hover:bg-gold-light"
          >
            Guardar cambios del perfil
          </button>
        </form>
      )}

      {/* TAB 3: SERVICIOS (CRUD) */}
      {activeTab === "SERVICES" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveService}
            className="space-y-4 rounded-2xl border border-line-subtle bg-bg-secondary p-5 lg:col-span-5 h-fit"
          >
            <h2 className="font-serif text-xl font-semibold text-ink-primary">
              {editingServiceId ? "Editar servicio" : "Nuevo servicio"}
            </h2>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">Categoría</label>
              <select
                value={srvCategoryId}
                onChange={(e) => setSrvCategoryId(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">
                Nombre del servicio
              </label>
              <input
                type="text"
                required
                value={srvName}
                onChange={(e) => setSrvName(e.target.value)}
                placeholder="Ej. Soft Gel + Manicura Rusa"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">Descripción</label>
              <textarea
                rows={2}
                value={srvDesc}
                onChange={(e) => setSrvDesc(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  Precio ($ USD)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={srvPrice}
                  onChange={(e) => setSrvPrice(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  Duración (min)
                </label>
                <input
                  type="number"
                  min={15}
                  step={15}
                  required
                  value={srvDuration}
                  onChange={(e) => setSrvDuration(e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">
                Requisitos previos (opcional)
              </label>
              <input
                type="text"
                value={srvPrereq}
                onChange={(e) => setSrvPrereq(e.target.value)}
                placeholder="Ej. Asistir sin rímel"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gold py-2.5 text-xs font-semibold text-bg-primary hover:bg-gold-light"
              >
                <Plus className="h-4 w-4" />
                {editingServiceId ? "Actualizar" : "Agregar servicio"}
              </button>
              {editingServiceId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingServiceId(null);
                    setSrvName("");
                    setSrvDesc("");
                    setSrvPrereq("");
                  }}
                  className="rounded-xl border border-line-strong px-3 text-xs text-ink-secondary"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-serif text-xl font-semibold text-ink-primary">
              Tus servicios ({services.filter((s) => s.isActive).length})
            </h2>
            {services
              .filter((s) => s.isActive)
              .map((s) => (
                <div
                  key={s.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-line-subtle bg-bg-secondary p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-ink-primary">{s.name}</h3>
                      <span className="rounded bg-bg-elevated px-2 py-0.5 text-[10px] text-gold-light">
                        {s.category.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-secondary">{s.description}</p>
                    <p className="mt-2 text-xs text-ink-muted">
                      ${s.price} · {s.durationMinutes} min
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditService(s)}
                      className="rounded-lg border border-line-strong p-2 text-ink-secondary hover:border-gold/50 hover:text-gold-light"
                      title="Editar"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteService(s.id)}
                      className="rounded-lg border border-line-strong p-2 text-rose-400 hover:bg-rose-950/50"
                      title="Eliminar"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 4: PORTAFOLIO ETIQUETADO */}
      {activeTab === "PORTFOLIO" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddPortfolio}
            className="space-y-4 rounded-2xl border border-line-subtle bg-bg-secondary p-5 lg:col-span-4 h-fit"
          >
            <h2 className="font-serif text-xl font-semibold text-ink-primary">
              Subir trabajo al portafolio
            </h2>
            <div>
              <label className="mb-1 block text-xs text-ink-secondary">
                Categoría del trabajo
              </label>
              <select
                value={portCategoryId}
                onChange={(e) => setPortCategoryId(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">Título</label>
              <input
                type="text"
                required
                value={portTitle}
                onChange={(e) => setPortTitle(e.target.value)}
                placeholder="Ej. Volumen Ruso Fox Eye"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">
                URL de la imagen
              </label>
              <input
                type="url"
                required
                value={portImageUrl}
                onChange={(e) => setPortImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-ink-secondary">
                Descripción (opcional)
              </label>
              <textarea
                rows={2}
                value={portDesc}
                onChange={(e) => setPortDesc(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-gold py-2.5 text-xs font-semibold text-bg-primary hover:bg-gold-light"
            >
              Agregar al portafolio
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {portfolio.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-line-subtle bg-bg-secondary"
              >
                <div className="relative h-48">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] text-gold-light">
                    {item.category.name}
                  </span>
                  <button
                    onClick={() => handleDeletePortfolio(item.id)}
                    className="absolute top-2.5 right-2.5 rounded-lg bg-black/75 p-1.5 text-rose-400 hover:bg-rose-950"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-3.5">
                  <p className="text-sm font-medium text-ink-primary">{item.title}</p>
                  {item.description && (
                    <p className="mt-1 text-xs text-ink-secondary">{item.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: HORARIO SEMANAL */}
      {activeTab === "SCHEDULE" && (
        <div className="max-w-2xl space-y-4 rounded-2xl border border-line-subtle bg-bg-secondary p-6">
          <h2 className="font-serif text-xl font-semibold text-ink-primary">
            Horario laboral semanal
          </h2>
          <p className="text-xs text-ink-secondary">
            Define los días y horas en que recibes reservas.
          </p>

          <div className="space-y-2.5">
            {schedule.map((item) => {
              const day = DAYS_OF_WEEK.find((d) => d.value === item.dayOfWeek);
              return (
                <div
                  key={item.dayOfWeek}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-subtle bg-bg-elevated px-4 py-3"
                >
                  <label className="flex items-center gap-2.5 text-sm font-medium text-ink-primary w-32">
                    <input
                      type="checkbox"
                      checked={item.isActive}
                      onChange={(e) =>
                        setSchedule((prev) =>
                          prev.map((s) =>
                            s.dayOfWeek === item.dayOfWeek
                              ? { ...s, isActive: e.target.checked }
                              : s
                          )
                        )
                      }
                      className="h-4 w-4 accent-gold"
                    />
                    {day?.label}
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      disabled={!item.isActive}
                      value={item.startTime}
                      onChange={(e) =>
                        setSchedule((prev) =>
                          prev.map((s) =>
                            s.dayOfWeek === item.dayOfWeek
                              ? { ...s, startTime: e.target.value }
                              : s
                          )
                        )
                      }
                      className="rounded-lg border border-line-strong bg-bg-primary px-2.5 py-1 text-xs text-ink-primary disabled:opacity-40"
                    />
                    <span className="text-xs text-ink-muted">a</span>
                    <input
                      type="time"
                      disabled={!item.isActive}
                      value={item.endTime}
                      onChange={(e) =>
                        setSchedule((prev) =>
                          prev.map((s) =>
                            s.dayOfWeek === item.dayOfWeek
                              ? { ...s, endTime: e.target.value }
                              : s
                          )
                        )
                      }
                      className="rounded-lg border border-line-strong bg-bg-primary px-2.5 py-1 text-xs text-ink-primary disabled:opacity-40"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={saveSchedule}
            className="rounded-xl bg-gold px-6 py-2.5 text-sm font-semibold text-bg-primary hover:bg-gold-light"
          >
            Guardar horario
          </button>
        </div>
      )}
    </div>
  );
}
