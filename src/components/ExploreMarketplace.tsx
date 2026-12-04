"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Star,
  Home as HomeIcon,
  Sparkles,
  SlidersHorizontal,
  ArrowUpRight,
} from "lucide-react";
import { SPECIALTY_LEVELS, SpecialtyLevelKey } from "@/lib/constants";

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface ProfessionalCardDTO {
  id: string;
  slug: string;
  brandName: string;
  accountType: string;
  bio: string;
  city: string;
  state: string;
  offersHomeService: boolean;
  avatarUrl: string | null;
  coverUrl: string | null;
  minPrice: number | null;
  avgRating: number | null;
  reviewCount: number;
  specialties: {
    id: string;
    level: string;
    yearsExp: number;
    category: CategoryDTO;
  }[];
  portfolioPreview: {
    id: string;
    title: string;
    imageUrl: string;
    category: CategoryDTO;
  }[];
}

interface Props {
  initialCategories: CategoryDTO[];
  initialProfessionals: ProfessionalCardDTO[];
  availableCities: string[];
}

/**
 * Componente interactivo de exploración y búsqueda multirubro por ciudad/región.
 */
export function ExploreMarketplace({
  initialCategories,
  initialProfessionals,
  availableCities,
}: Props) {
  const [professionals, setProfessionals] = useState<ProfessionalCardDTO[]>(initialProfessionals);
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [modality, setModality] = useState("");
  const [level, setLevel] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (city) params.set("city", city);
        if (category) params.set("category", category);
        if (modality) params.set("modality", modality);
        if (level) params.set("level", level);
        if (query) params.set("q", query);

        const res = await fetch(`/api/professionals?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setProfessionals(data.professionals || []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [city, category, modality, level, query]);

  function clearFilters() {
    setCity("");
    setCategory("");
    setModality("");
    setLevel("");
    setQuery("");
  }

  return (
    <div id="explorar" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Barra de búsqueda principal combinable */}
      <div className="rounded-2xl border border-line-subtle bg-bg-secondary p-4 shadow-xl sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Texto libre */}
          <div className="relative md:col-span-4">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Servicio, marca o especialidad..."
              className="w-full rounded-xl border border-line-strong bg-bg-elevated py-2.5 pl-10 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
            />
          </div>

          {/* Ciudad / Región */}
          <div className="relative md:col-span-3">
            <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-gold" />
            <input
              list="cities-list"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ciudad (ej. Barquisimeto)"
              className="w-full rounded-xl border border-line-strong bg-bg-elevated py-2.5 pl-10 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
            />
            <datalist id="cities-list">
              {availableCities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          {/* Modalidad */}
          <div className="md:col-span-2">
            <select
              value={modality}
              onChange={(e) => setModality(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
            >
              <option value="">Toda modalidad</option>
              <option value="STUDIO">En estudio</option>
              <option value="HOME">A domicilio</option>
            </select>
          </div>

          {/* Nivel profesional */}
          <div className="md:col-span-3">
            <div className="flex gap-2">
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
              >
                <option value="">Cualquier nivel</option>
                <option value="MASTER">Máster / Certificado</option>
                <option value="PRO">Nivel Pro</option>
                <option value="INTERMEDIATE">Intermedio</option>
                <option value="BEGINNER">Principiante</option>
              </select>
              {(city || category || modality || level || query) && (
                <button
                  onClick={clearFilters}
                  title="Limpiar filtros"
                  className="shrink-0 rounded-xl border border-line-strong bg-bg-elevated px-3 text-xs text-ink-secondary hover:border-gold/50 hover:text-gold-light"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Chips rápidos de Categorías */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Rubros:
          </span>
          <button
            onClick={() => setCategory("")}
            className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-medium transition ${
              category === ""
                ? "border-gold bg-gold text-bg-primary"
                : "border-line-subtle bg-bg-elevated text-ink-secondary hover:border-line-strong hover:text-ink-primary"
            }`}
          >
            Todos
          </button>
          {initialCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.slug === category ? "" : cat.slug)}
              className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                category === cat.slug
                  ? "border-gold bg-gold text-bg-primary"
                  : "border-line-subtle bg-bg-elevated text-ink-secondary hover:border-line-strong hover:text-ink-primary"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Encabezado de resultados */}
      <div className="mt-8 mb-5 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-semibold text-ink-primary">
          Especialistas destacados
        </h2>
        <span className="text-xs text-ink-muted">
          {loading
            ? "Actualizando resultados..."
            : `${professionals.length} ${
                professionals.length === 1 ? "resultado" : "resultados"
              }`}
        </span>
      </div>

      {/* Grid de tarjetas dinámicas */}
      {professionals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-bg-secondary/50 p-12 text-center">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold/70" />
          <p className="text-base font-medium text-ink-primary">
            No encontramos profesionales con esa combinación de filtros.
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Prueba ampliando la ciudad o quitando algún filtro de especialidad.
          </p>
          <button
            onClick={clearFilters}
            className="mt-4 rounded-xl border border-gold/50 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold-light hover:bg-gold/20"
          >
            Ver todos los especialistas
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
          {professionals.map((pro) => (
            <Link
              key={pro.id}
              href={`/pro/${pro.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line-subtle bg-bg-secondary transition hover:border-gold/50 hover:shadow-2xl"
            >
              {/* Vista previa de portafolio relevante al rubro filtrado */}
              <div className="grid h-44 grid-cols-3 gap-0.5 bg-bg-primary">
                {pro.portfolioPreview.length > 0 ? (
                  pro.portfolioPreview.map((item) => (
                    <div key={item.id} className="relative overflow-hidden bg-bg-elevated">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-ink-primary backdrop-blur-sm">
                        {item.category.name}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 flex items-center justify-center bg-bg-elevated text-xs text-ink-muted">
                    Sin fotos de portafolio aún
                  </div>
                )}
              </div>

              {/* Información principal */}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={
                        pro.avatarUrl ||
                        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80"
                      }
                      alt={pro.brandName}
                      className="h-14 w-14 rounded-full border-2 border-gold/40 object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-semibold text-ink-primary group-hover:text-gold-light">
                          {pro.brandName}
                        </h3>
                        <span className="rounded-md border border-line-strong bg-bg-elevated px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-secondary">
                          {pro.accountType === "SALON" ? "Salón" : "Independiente"}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-gold" />
                          {pro.city}, {pro.state}
                        </span>
                        {pro.offersHomeService && (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <HomeIcon className="h-3.5 w-3.5" />
                            A domicilio
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Calificación */}
                  <div className="flex shrink-0 items-center gap-1 rounded-lg border border-line-subtle bg-bg-elevated px-2.5 py-1 text-xs">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                    <span className="font-semibold text-ink-primary">
                      {pro.avgRating ? pro.avgRating.toFixed(1) : "Nuevo"}
                    </span>
                    {pro.reviewCount > 0 && (
                      <span className="text-ink-muted">({pro.reviewCount})</span>
                    )}
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-ink-secondary">{pro.bio}</p>

                {/* Badges de especialidades multidisciplinarias */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pro.specialties.map((sp) => {
                    const lvl =
                      SPECIALTY_LEVELS[sp.level as SpecialtyLevelKey] ??
                      SPECIALTY_LEVELS.PRO;
                    return (
                      <span
                        key={sp.id}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${lvl.badgeClass}`}
                      >
                        {sp.category.name} · {lvl.label}
                      </span>
                    );
                  })}
                </div>

                {/* Pie de tarjeta */}
                <div className="mt-5 flex items-center justify-between border-t border-line-subtle pt-3.5">
                  <div>
                    {pro.minPrice !== null ? (
                      <p className="text-xs text-ink-muted">
                        Servicios desde{" "}
                        <span className="text-base font-semibold text-gold-light">
                          ${pro.minPrice}
                        </span>
                      </p>
                    ) : (
                      <p className="text-xs text-ink-muted">Consultar servicios</p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold transition group-hover:translate-x-0.5">
                    Ver perfil y reservar
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
