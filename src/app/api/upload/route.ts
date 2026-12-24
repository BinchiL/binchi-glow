import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "pdf"]);
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

/**
 * POST /api/upload
 * Sube una imagen (perfil, portada, portafolio) o certificado (imagen/PDF) desde el dispositivo.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Debes iniciar sesión para subir archivos." }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No se recibió ningún archivo." }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "El archivo supera el tamaño máximo permitido de 8 MB." },
        { status: 400 }
      );
    }

    const originalName = file.name || "archivo.png";
    const ext = originalName.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Formato no permitido. Usa JPG, PNG, WEBP, GIF o PDF." },
        { status: 400 }
      );
    }

    const uploadsDir = path.join(process.cwd(), "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const safeFilename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadsDir, safeFilename), buffer);

    return NextResponse.json({
      url: `/api/uploads/${safeFilename}`,
      filename: safeFilename,
    });
  } catch (error) {
    console.error("Error en POST /api/upload:", error);
    return NextResponse.json({ error: "Error al guardar el archivo." }, { status: 500 });
  }
}
