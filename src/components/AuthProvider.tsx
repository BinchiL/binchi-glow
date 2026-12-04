"use client";

import { SessionProvider } from "next-auth/react";

/**
 * Proveedor cliente de sesión NextAuth para toda la aplicación.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
