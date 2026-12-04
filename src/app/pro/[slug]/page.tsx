import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProfessionalBookingView } from "@/components/ProfessionalBookingView";

export const dynamic = "force-dynamic";

/**
 * Página de perfil público del profesional (/pro/[slug]).
 */
export default async function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const profile = await prisma.professionalProfile.findUnique({
    where: { slug },
    include: {
      specialties: {
        include: { category: true },
      },
      services: {
        where: { isActive: true },
        include: { category: true },
        orderBy: { price: "asc" },
      },
      portfolioItems: {
        include: { category: true },
        orderBy: { createdAt: "desc" },
      },
      availabilities: {
        where: { isActive: true },
        orderBy: { dayOfWeek: "asc" },
      },
      reviews: {
        include: {
          client: { select: { name: true, avatarUrl: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  // Serializar fechas para pasar al componente cliente
  const serialized = {
    ...profile,
    reviews: profile.reviews.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return <ProfessionalBookingView professional={serialized} />;
}
