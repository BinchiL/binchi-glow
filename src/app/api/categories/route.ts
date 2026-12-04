import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/categories
 * Devuelve todas las categorías/rubros disponibles en el marketplace.
 */
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Error en GET /api/categories:", error);
    return NextResponse.json({ error: "No se pudieron cargar las categorías." }, { status: 500 });
  }
}
