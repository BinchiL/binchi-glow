import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/constants";

/**
 * POST /api/auth/register
 * Registra un nuevo usuario diferenciando rol CLIENT o PROFESSIONAL.
 * Si es PROFESSIONAL, crea automáticamente su perfil base y horario semanal inicial.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      password,
      role = "CLIENT",
      phone,
      brandName,
      accountType = "INDEPENDENT",
      city = "Barquisimeto",
      state = "Lara",
    } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Nombre, correo y contraseña no pueden estar vacíos." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con este correo." },
        { status: 409 }
      );
    }

    const validRole = role === "PROFESSIONAL" ? "PROFESSIONAL" : "CLIENT";
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: validRole,
        phone: phone?.trim() || null,
      },
    });

    // Si se registra como profesional, inicializamos su marca personal y horario base (Lun-Sáb)
    if (validRole === "PROFESSIONAL") {
      const effectiveBrand = (brandName || name).trim();
      let baseSlug = slugify(effectiveBrand) || "profesional";
      const slugCollision = await prisma.professionalProfile.findUnique({
        where: { slug: baseSlug },
      });
      if (slugCollision) {
        baseSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
      }

      const profile = await prisma.professionalProfile.create({
        data: {
          userId: user.id,
          slug: baseSlug,
          brandName: effectiveBrand,
          accountType: accountType === "SALON" ? "SALON" : "INDEPENDENT",
          bio: "Profesional de belleza y estética en Binchi Glow. Configura tu biografía desde tu panel.",
          country: "Venezuela",
          state: state.trim(),
          city: city.trim(),
          offersHomeService: false,
        },
      });

      // Horario inicial de lunes (1) a sábado (6) de 09:00 a 18:00
      await prisma.availability.createMany({
        data: [1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
          profileId: profile.id,
          dayOfWeek,
          startTime: "09:00",
          endTime: "18:00",
          isActive: true,
        })),
      });
    }

    return NextResponse.json(
      {
        message: "Cuenta creada exitosamente.",
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/auth/register:", error);
    return NextResponse.json({ error: "Error interno al registrar usuario." }, { status: 500 });
  }
}
