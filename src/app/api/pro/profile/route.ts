import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/pro/profile
 * Obtiene el perfil completo del profesional autenticado para su Dashboard.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PROFESSIONAL") {
      return NextResponse.json({ error: "Acceso restringido a profesionales." }, { status: 403 });
    }

    const profile = await prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        specialties: { include: { category: true } },
        services: { include: { category: true }, orderBy: { createdAt: "desc" } },
        portfolioItems: { include: { category: true }, orderBy: { createdAt: "desc" } },
        availabilities: { orderBy: { dayOfWeek: "asc" } },
        reviews: {
          include: { client: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Perfil profesional no encontrado." }, { status: 404 });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error en GET /api/pro/profile:", error);
    return NextResponse.json({ error: "Error al cargar el perfil." }, { status: 500 });
  }
}

/**
 * PUT /api/pro/profile
 * Actualiza marca personal, ubicación, especialidades multidisciplinarias y horario semanal.
 */
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PROFESSIONAL") {
      return NextResponse.json({ error: "Acceso restringido a profesionales." }, { status: 403 });
    }

    const profile = await prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Perfil no encontrado." }, { status: 404 });
    }

    const body = await req.json();
    const {
      brandName,
      accountType,
      bio,
      country,
      state,
      city,
      address,
      offersHomeService,
      avatarUrl,
      coverUrl,
      hasCompletedOnboarding,
      specialties,
      availabilities,
    } = body;

    await prisma.professionalProfile.update({
      where: { id: profile.id },
      data: {
        ...(brandName ? { brandName: brandName.trim() } : {}),
        ...(accountType ? { accountType: accountType === "SALON" ? "SALON" : "INDEPENDENT" } : {}),
        ...(bio !== undefined ? { bio: bio.trim() } : {}),
        ...(country ? { country: country.trim() } : {}),
        ...(state ? { state: state.trim() } : {}),
        ...(city ? { city: city.trim() } : {}),
        ...(address !== undefined ? { address: address?.trim() || null } : {}),
        ...(offersHomeService !== undefined ? { offersHomeService: Boolean(offersHomeService) } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl?.trim() || null } : {}),
        ...(coverUrl !== undefined ? { coverUrl: coverUrl?.trim() || null } : {}),
        ...(hasCompletedOnboarding !== undefined
          ? { hasCompletedOnboarding: Boolean(hasCompletedOnboarding) }
          : {}),
      },
    });

    // Sincronizar especialidades si se enviaron en el payload
    if (Array.isArray(specialties)) {
      await prisma.professionalSpecialty.deleteMany({
        where: { profileId: profile.id },
      });

      if (specialties.length > 0) {
        await prisma.professionalSpecialty.createMany({
          data: specialties.map(
            (sp: {
              categoryId: string;
              level: string;
              certifications?: string;
              certificateName?: string | null;
              certificateUrl?: string | null;
              extraDetails?: Record<string, string> | string;
              yearsExp?: number;
            }) => ({
              profileId: profile.id,
              categoryId: sp.categoryId,
              level: sp.level || "PRO",
              certifications: sp.certifications || "",
              certificateName: sp.certificateName?.trim() || null,
              certificateUrl: sp.certificateUrl?.trim() || null,
              extraDetails:
                typeof sp.extraDetails === "string"
                  ? sp.extraDetails
                  : JSON.stringify(sp.extraDetails || {}),
              yearsExp: Number(sp.yearsExp) || 1,
            })
          ),
        });
      }
    }

    // Sincronizar disponibilidad semanal si se envió
    if (Array.isArray(availabilities)) {
      for (const av of availabilities) {
        const blockedJson = Array.isArray(av.blockedRanges)
          ? JSON.stringify(av.blockedRanges)
          : typeof av.blockedRangesJson === "string"
            ? av.blockedRangesJson
            : "[]";

        await prisma.availability.upsert({
          where: {
            profileId_dayOfWeek: {
              profileId: profile.id,
              dayOfWeek: Number(av.dayOfWeek),
            },
          },
          update: {
            startTime: av.startTime,
            endTime: av.endTime,
            blockedRangesJson: blockedJson,
            isActive: Boolean(av.isActive),
          },
          create: {
            profileId: profile.id,
            dayOfWeek: Number(av.dayOfWeek),
            startTime: av.startTime,
            endTime: av.endTime,
            blockedRangesJson: blockedJson,
            isActive: Boolean(av.isActive),
          },
        });
      }
    }

    return NextResponse.json({ message: "Perfil actualizado correctamente." });
  } catch (error) {
    console.error("Error en PUT /api/pro/profile:", error);
    return NextResponse.json({ error: "Error al actualizar perfil." }, { status: 500 });
  }
}
