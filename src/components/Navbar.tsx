"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Sparkles, User, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

/**
 * Barra de navegación principal responsiva (mobile-first).
 * Adapta los accesos según el rol del usuario autenticado (CLIENT | PROFESSIONAL).
 */
export function Navbar() {
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    session?.user?.role === "PROFESSIONAL" ? "/dashboard/pro" : "/dashboard/client";

  return (
    <header className="sticky top-0 z-40 border-b border-line-subtle bg-bg-primary/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold transition group-hover:bg-gold/20">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <span className="font-serif text-xl font-semibold tracking-tight text-ink-primary">
              Binchi<span className="text-gold">Glow</span>
            </span>
          </div>
        </Link>

        {/* Navegación Desktop */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/#explorar"
            className="text-sm text-ink-secondary transition hover:text-ink-primary"
          >
            Explorar
          </Link>
          {status === "authenticated" && session?.user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-bg-elevated px-3.5 py-1.5 text-sm font-medium text-ink-primary transition hover:border-gold/50 hover:text-gold-light"
              >
                <LayoutDashboard className="h-4 w-4 text-gold" />
                {session.user.role === "PROFESSIONAL" ? "Panel Profesional" : "Mis Citas"}
              </Link>
              {session.user.profileSlug && (
                <Link
                  href={`/pro/${session.user.profileSlug}`}
                  className="text-sm text-ink-secondary transition hover:text-gold-light"
                >
                  Mi Perfil Público
                </Link>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                Salir
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium text-ink-secondary transition hover:text-ink-primary"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-bg-primary transition hover:bg-gold-light"
              >
                <User className="h-4 w-4" />
                Únete
              </Link>
            </div>
          )}
        </nav>

        {/* Botón menú móvil */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg border border-line-subtle p-2 text-ink-secondary md:hidden"
          aria-label="Abrir menú"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menú móvil desplegable */}
      {mobileOpen && (
        <div className="border-t border-line-subtle bg-bg-secondary px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              href="/#explorar"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-bg-elevated hover:text-ink-primary"
            >
              Explorar especialistas
            </Link>
            {status === "authenticated" && session?.user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-bg-elevated px-3 py-2 text-sm font-medium text-gold-light"
                >
                  {session.user.role === "PROFESSIONAL" ? "Panel Profesional" : "Mis Citas"}
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="rounded-lg px-3 py-2 text-left text-sm text-rose-400 hover:bg-bg-elevated"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-bg-elevated"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-gold px-3 py-2 text-center text-sm font-semibold text-bg-primary"
                >
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
