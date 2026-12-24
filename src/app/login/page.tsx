"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Lock, Mail, ArrowRight, Eye, EyeOff } from "lucide-react";

/**
 * Página de inicio de sesión con soporte para credenciales demo.
 */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setLoading(false);
      setError(res.error);
      return;
    }

    const session = await getSession();
    setLoading(false);

    if (session?.user?.role === "PROFESSIONAL") {
      router.push("/dashboard/pro");
    } else {
      router.push("/");
    }
    router.refresh();
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("Binchi123!");
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-line-subtle bg-bg-secondary p-7 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-ink-primary">
            Bienvenido a Binchi Glow
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Ingresa a tu cuenta de cliente o profesional
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-800/60 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated py-2.5 pl-10 pr-4 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-line-strong bg-bg-elevated py-2.5 pl-10 pr-11 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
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

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-2.5 text-sm font-semibold text-bg-primary transition hover:bg-gold-light disabled:opacity-50"
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Accesos rápidos de prueba para el MVP */}
        <div className="mt-6 border-t border-line-subtle pt-5">
          <p className="mb-2.5 text-center text-xs font-medium uppercase tracking-wider text-ink-muted">
            Cuentas Demo (Clave: Binchi123!)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("cliente@binchiglow.com")}
              className="rounded-lg border border-line-strong bg-bg-elevated px-3 py-2 text-xs text-ink-secondary transition hover:border-gold/50 hover:text-gold-light"
            >
              Demo Cliente
            </button>
            <button
              type="button"
              onClick={() => fillDemo("valeria@binchiglow.com")}
              className="rounded-lg border border-line-strong bg-bg-elevated px-3 py-2 text-xs text-ink-secondary transition hover:border-gold/50 hover:text-gold-light"
            >
              Demo Profesional
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-ink-secondary">
          ¿Aún no tienes cuenta?{" "}
          <Link href="/register" className="font-medium text-gold hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
