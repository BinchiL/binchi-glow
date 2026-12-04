import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Binchi Glow | Marketplace de Belleza, Estética y Cuidado Personal",
  description:
    "Descubre y reserva con profesionales independientes multidisciplinarios y salones boutique cerca de ti.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-bg-primary font-sans text-ink-primary antialiased flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-line-subtle bg-bg-secondary py-8 text-center text-xs text-ink-muted">
            <div className="mx-auto max-w-7xl px-4">
              <p className="font-serif text-sm text-ink-secondary">
                Binchi<span className="text-gold">Glow</span> — Belleza, Estética y Marca Personal
              </p>
              <p className="mt-1">
                Marketplace MVP · Next.js App Router + Prisma + SQLite
              </p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
