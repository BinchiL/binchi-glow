"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, User, Briefcase, Eye, EyeOff } from "lucide-react";
import { VENEZUELA_STATES, getCitiesByState } from "@/lib/venezuela-geo";

/**
 * Página de registro diferenciando Cliente y Profesional (Independiente o Salón).
 */
export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"CLIENT" | "PROFESSIONAL">("CLIENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");

  // Campos adicionales para profesional
  const [brandName, setBrandName] = useState("");
  const [accountType, setAccountType] = useState<"INDEPENDENT" | "SALON">("INDEPENDENT");
  const [state, setState] = useState("Lara");
  const [city, setCity] = useState("Barquisimeto");

  const availableCities = getCitiesByState(state);

  function handleStateChange(newState: string) {
    setState(newState);
    const cities = getCitiesByState(newState);
    setCity(cities[0] || "");
  }

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          phone,
          ...(role === "PROFESSIONAL" ? { brandName, accountType, city, state } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo completar el registro.");
        setLoading(false);
        return;
      }

      // Iniciar sesión automáticamente tras el registro
      await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      router.push(role === "PROFESSIONAL" ? "/dashboard/pro?onboarding=1" : "/dashboard/client");
      router.refresh();
    } catch {
      setError("Error de conexión al registrar.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-lg items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-line-subtle bg-bg-secondary p-7 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-ink-primary">
            Crea tu cuenta en Binchi Glow
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Elige cómo deseas vivir la experiencia
          </p>
        </div>

        {/* Selector de rol */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("CLIENT")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-sm transition ${
              role === "CLIENT"
                ? "border-gold bg-gold/10 text-gold-light"
                : "border-line-subtle bg-bg-elevated text-ink-secondary hover:border-line-strong"
            }`}
          >
            <User className="h-5 w-5" />
            <span className="font-semibold">Soy Cliente</span>
            <span className="text-[11px] opacity-80">Quiero buscar y reservar</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("PROFESSIONAL")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-sm transition ${
              role === "PROFESSIONAL"
                ? "border-gold bg-gold/10 text-gold-light"
                : "border-line-subtle bg-bg-elevated text-ink-secondary hover:border-line-strong"
            }`}
          >
            <Briefcase className="h-5 w-5" />
            <span className="font-semibold">Soy Profesional</span>
            <span className="text-[11px] opacity-80">Ofrezco servicios de belleza</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-800/60 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Nombre completo
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Valeria Mendoza"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Teléfono (opcional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+58 414 555 0000"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Contraseña (mínimo 6 caracteres)
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated py-2.5 pl-3.5 pr-11 text-sm text-ink-primary focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="absolute right-3 top-2.5 rounded-md p-0.5 text-gold transition hover:text-gold-light"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {role === "PROFESSIONAL" && (
            <div className="space-y-4 rounded-xl border border-gold/25 bg-bg-primary/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                Tu Marca Personal
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Nombre comercial / Marca
                  </label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Ej. Valeria Studio"
                    className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Modalidad de cuenta
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) =>
                      setAccountType(e.target.value as "INDEPENDENT" | "SALON")
                    }
                    className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                  >
                    <option value="INDEPENDENT">Profesional Independiente</option>
                    <option value="SALON">Estudio / Salón</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Estado
                  </label>
                  <select
                    required
                    value={state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                  >
                    {VENEZUELA_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Ciudad
                  </label>
                  <select
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-line-strong bg-bg-elevated px-3 py-2 text-sm text-ink-primary focus:border-gold focus:outline-none"
                  >
                    {availableCities.map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gold py-2.5 text-sm font-semibold text-bg-primary transition hover:bg-gold-light disabled:opacity-50"
          >
            {loading ? "Creando cuenta..." : "Registrarme"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-secondary">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-medium text-gold hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
