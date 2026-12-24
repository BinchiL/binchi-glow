import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Script semilla (seed) para Binchi Glow.
 * Carga las 8 categorías principales de belleza, 4 perfiles profesionales variados
 * en distintas ciudades de Venezuela, 2 clientes de prueba, citas y reseñas verificadas.
 *
 * Contraseña común para todas las cuentas demo: Binchi123!
 */
async function main() {
  console.log("🌱 Iniciando seed de Binchi Glow...");

  // Limpiar datos previos en orden seguro para evitar conflictos de llaves foráneas
  await prisma.review.deleteMany();
  await prisma.appointmentService.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.service.deleteMany();
  await prisma.professionalSpecialty.deleteMany();
  await prisma.professionalProfile.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Binchi123!", 10);

  // 1. Categorías base del marketplace
  const categoriesData = [
    {
      name: "Uñas",
      slug: "unas",
      description: "Manicura rusa, Soft Gel, acrílico escultural, pedicura spa y nail art.",
      icon: "Sparkles",
    },
    {
      name: "Pestañas y Cejas",
      slug: "pestanas-cejas",
      description: "Extensiones pelo a pelo, volumen ruso, lifting, laminado y diseño de cejas.",
      icon: "Eye",
    },
    {
      name: "Maquillaje",
      slug: "maquillaje",
      description: "Maquillaje social, novias, editorial y automaquillaje personalizado.",
      icon: "Palette",
    },
    {
      name: "Barbería",
      slug: "barberia",
      description: "Degradados fade, perfilado de barba con ritual de toalla caliente y grooming.",
      icon: "Scissors",
    },
    {
      name: "Peluquería y Estilismo",
      slug: "peluqueria",
      description: "Colorimetría avanzada, balayage, cortes de autor, hidratación y blowout.",
      icon: "Wand2",
    },
    {
      name: "Depilación",
      slug: "depilacion",
      description: "Depilación láser diodo indolora, cera española y perfilado corporal.",
      icon: "Zap",
    },
    {
      name: "Skincare y Cosmetología",
      slug: "skincare",
      description: "Limpieza facial profunda, dermaplaning, peeling y protocolos anti-age.",
      icon: "Droplets",
    },
    {
      name: "Masajes",
      slug: "masajes",
      description: "Masajes relajantes, descontracturantes, piedras calientes y drenaje linfático.",
      icon: "HeartHandshake",
    },
  ];

  const categories: Record<string, { id: string; name: string; slug: string }> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categories[cat.slug] = created;
  }

  // 2. Usuarios Clientes de prueba
  const client1 = await prisma.user.create({
    data: {
      name: "Camila Rodríguez",
      email: "cliente@binchiglow.com",
      passwordHash,
      role: "CLIENT",
      phone: "+58 414 555 0101",
      avatarUrl:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    },
  });

  const client2 = await prisma.user.create({
    data: {
      name: "Sofía Pérez",
      email: "sofia.perez@binchiglow.com",
      passwordHash,
      role: "CLIENT",
      phone: "+58 412 555 0202",
      avatarUrl:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
    },
  });

  // 3. Profesional 1: Manicurista + Lashista + Maquilladora independiente en Barquisimeto
  const proUser1 = await prisma.user.create({
    data: {
      name: "Valeria Mendoza",
      email: "valeria@binchiglow.com",
      passwordHash,
      role: "PROFESSIONAL",
      phone: "+58 414 555 1100",
    },
  });

  const profileValeria = await prisma.professionalProfile.create({
    data: {
      userId: proUser1.id,
      slug: "valeria-mendoza-studio",
      brandName: "Valeria Mendoza Studio",
      accountType: "INDEPENDENT",
      bio: "Especialista multidisciplinaria con más de 6 años potenciando miradas y manos elegantes en Barquisimeto. Trabajo con productos hipoalergénicos de grado profesional y esterilización hospitalaria.",
      country: "Venezuela",
      state: "Lara",
      city: "Barquisimeto",
      address: "Urb. Nueva Segovia, Calle 4 con Carrera 2, Edif. Aura Piso 2",
      offersHomeService: true,
      hasCompletedOnboarding: true,
      avatarUrl:
        "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=500&q=80",
      coverUrl:
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80",
      specialties: {
        create: [
          {
            categoryId: categories["unas"].id,
            level: "MASTER",
            yearsExp: 6,
            certifications: "Máster en Manicura Rusa & Soft Gel - Academia Glow\nBioseguridad y Esterilización Clínica",
          },
          {
            categoryId: categories["pestanas-cejas"].id,
            level: "PRO",
            yearsExp: 4,
            certifications: "Certificación Internacional Volumen Ruso & Mega Volumen\nDiseño de Cejas con Henna",
          },
          {
            categoryId: categories["maquillaje"].id,
            level: "INTERMEDIATE",
            yearsExp: 2,
            certifications: "Curso Intensivo Piel Blindada y Maquillaje Social",
          },
        ],
      },
      portfolioItems: {
        create: [
          {
            categoryId: categories["unas"].id,
            title: "Soft Gel Milky White & Hoja de Oro",
            description: "Set almendrado en tono lechoso con encapsulado sutil en oro.",
            imageUrl:
              "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=800&q=80",
            ]),
          },
          {
            categoryId: categories["unas"].id,
            title: "Manicura Rusa Nude Clean",
            description: "Nivelación con base rubber y esmaltado semipermanente.",
            imageUrl:
              "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
            ]),
          },
          {
            categoryId: categories["pestanas-cejas"].id,
            title: "Volumen Ruso Efecto Fox Eye",
            description: "Diseño alargado y ligero con curvatura L/C.",
            imageUrl:
              "https://images.unsplash.com/photo-1583001931096-959e9a1a6223?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1583001931096-959e9a1a6223?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80",
            ]),
          },
          {
            categoryId: categories["maquillaje"].id,
            title: "Glam Nocturno Piel Luminosa",
            description: "Maquillaje social de larga duración para eventos.",
            imageUrl:
              "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80",
            ]),
          },
        ],
      },
    },
  });

  const valeriaNailService1 = await prisma.service.create({
    data: {
      profileId: profileValeria.id,
      categoryId: categories["unas"].id,
      name: "Soft Gel + Manicura Rusa",
      description: "Limpieza profunda de cutícula con torno, extensión en Soft Gel y esmaltado semipermanente.",
      price: 25,
      durationMinutes: 90,
      prerequisites: "Asistir sin producto previo o agregar retiro.",
    },
  });

  const valeriaNailService2 = await prisma.service.create({
    data: {
      profileId: profileValeria.id,
      categoryId: categories["unas"].id,
      name: "Nivelación Rubber + Semipermanente",
      description: "Refuerzo estructural en uña natural ideal para crecimiento sano.",
      price: 18,
      durationMinutes: 60,
    },
  });

  const valeriaLashService1 = await prisma.service.create({
    data: {
      profileId: profileValeria.id,
      categoryId: categories["pestanas-cejas"].id,
      name: "Extensiones Volumen Ruso",
      description: "Abanicos artesanales 3D-5D adaptados a la anatomía de tu ojo.",
      price: 35,
      durationMinutes: 120,
      prerequisites: "Asistir sin rímel, delineador ni cremas oleosas en los ojos.",
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileValeria.id,
      categoryId: categories["pestanas-cejas"].id,
      name: "Laminado de Cejas + Diseño",
      description: "Alisado orgánico con queratina, depilación con cera y tinte híbrido.",
      price: 15,
      durationMinutes: 45,
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileValeria.id,
      categoryId: categories["maquillaje"].id,
      name: "Maquillaje Social Piel Blindada",
      description: "Preparación dermatológica de piel, técnica resistente al calor e incluye pestañas.",
      price: 40,
      durationMinutes: 75,
      prerequisites: "Rostro limpio e hidratado previamente.",
    },
  });

      // Horario Lunes a Sábado para Valeria (09:00 a 18:00 con almuerzo 12:30-13:30)
  for (const day of [1, 2, 3, 4, 5, 6]) {
    await prisma.availability.create({
      data: {
        profileId: profileValeria.id,
        dayOfWeek: day,
        startTime: "09:00",
        endTime: "18:00",
        blockedRangesJson: JSON.stringify([
          { startTime: "12:30", endTime: "13:30", reason: "Almuerzo" },
        ]),
        isActive: true,
      },
    });
  }

  // 4. Profesional 2: Barbero independiente en Carúpano
  const proUser2 = await prisma.user.create({
    data: {
      name: "Alejandro Salazar",
      email: "alejandro@binchiglow.com",
      passwordHash,
      role: "PROFESSIONAL",
      phone: "+58 416 555 2200",
    },
  });

  const profileAlejandro = await prisma.professionalProfile.create({
    data: {
      userId: proUser2.id,
      slug: "the-crown-barberia",
      brandName: "The Crown Barbería",
      accountType: "INDEPENDENT",
      bio: "Barbería de autor en el corazón de Carúpano. Precisión milimétrica en degradados, asesoría de visagismo masculino y ritual clásico de barba con vaporizador.",
      country: "Venezuela",
      state: "Sucre",
      city: "Carúpano",
      address: "Av. Independencia, C.C. Costa Azul Local 4",
      offersHomeService: false,
      hasCompletedOnboarding: true,
      avatarUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80",
      coverUrl:
        "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=80",
      specialties: {
        create: [
          {
            categoryId: categories["barberia"].id,
            level: "MASTER",
            yearsExp: 8,
            certifications: "Master Barber & Visagismo - Caracas Barber Academy\nEspecialista en Navaja Libre",
          },
          {
            categoryId: categories["peluqueria"].id,
            level: "PRO",
            yearsExp: 5,
            certifications: "Corte Masculino Tijera y Texturizado Moderno",
          },
        ],
      },
      portfolioItems: {
        create: [
          {
            categoryId: categories["barberia"].id,
            title: "Mid Skin Fade + Crop Texturizado",
            description: "Degradado limpio a navaja con textura natural superior.",
            imageUrl:
              "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80",
            ]),
          },
          {
            categoryId: categories["barberia"].id,
            title: "Ritual de Barba & Perfilado",
            description: "Toalla caliente con aceites esenciales y definición con navaja.",
            imageUrl:
              "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80",
            ]),
          },
        ],
      },
    },
  });

  const barberService1 = await prisma.service.create({
    data: {
      profileId: profileAlejandro.id,
      categoryId: categories["barberia"].id,
      name: "Corte Fade + Perfilado de Barba VIP",
      description: "Asesoría de visagismo, degradado de precisión, toalla caliente y bálsamo hidratante.",
      price: 16,
      durationMinutes: 60,
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileAlejandro.id,
      categoryId: categories["peluqueria"].id,
      name: "Corte Clásico a Tijera",
      description: "Corte ejecutivo y estilizado con cera mate.",
      price: 12,
      durationMinutes: 45,
    },
  });

  for (const day of [2, 3, 4, 5, 6]) {
    await prisma.availability.create({
      data: {
        profileId: profileAlejandro.id,
        dayOfWeek: day,
        startTime: "10:00",
        endTime: "19:00",
        isActive: true,
      },
    });
  }

  // 5. Profesional 3: Especialista en Depilación Láser & Skincare en Acarigua
  const proUser3 = await prisma.user.create({
    data: {
      name: "Dra. Mariana Torres",
      email: "mariana@binchiglow.com",
      passwordHash,
      role: "PROFESSIONAL",
      phone: "+58 424 555 3300",
    },
  });

  const profileMariana = await prisma.professionalProfile.create({
    data: {
      userId: proUser3.id,
      slug: "aura-laser-piel",
      brandName: "Aura Láser & Piel",
      accountType: "INDEPENDENT",
      bio: "Cosmetóloga clínica certificada en Acarigua. Tecnología de láser diodo tricapa con cabezal frío indoloro y tratamientos faciales personalizados según tu biotipo cutáneo.",
      country: "Venezuela",
      state: "Portuguesa",
      city: "Acarigua",
      address: "Av. Eduardo Chollet, Centro Profesional Las Palmas, Cons. 8",
      offersHomeService: false,
      hasCompletedOnboarding: true,
      avatarUrl:
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=500&q=80",
      coverUrl:
        "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=80",
      specialties: {
        create: [
          {
            categoryId: categories["depilacion"].id,
            level: "MASTER",
            yearsExp: 7,
            certifications: "Especialista en Láser Diodo Médico & Fototipo IV-VI",
          },
          {
            categoryId: categories["skincare"].id,
            level: "PRO",
            yearsExp: 5,
            certifications: "Cosmetología Clínica y Peeling Químico Avanzado",
          },
        ],
      },
      portfolioItems: {
        create: [
          {
            categoryId: categories["depilacion"].id,
            title: "Cabina Láser Diodo Ice",
            description: "Sesiones rápidas, higiénicas y prácticamente indoloras.",
            imageUrl:
              "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
            ]),
          },
          {
            categoryId: categories["skincare"].id,
            title: "Protocolo Hydrafacial Glow",
            description: "Extracción ultrasónica + sérum de ácido hialurónico.",
            imageUrl:
              "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=800&q=80",
            ]),
          },
        ],
      },
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileMariana.id,
      categoryId: categories["depilacion"].id,
      name: "Depilación Láser Axilas + Bozo",
      description: "Sesión combinada con tecnología diodo trifásico.",
      price: 25,
      durationMinutes: 30,
      prerequisites: "Asistir con la zona rasurada 24h antes (sin cera ni pinza).",
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileMariana.id,
      categoryId: categories["depilacion"].id,
      name: "Depilación Láser Piernas Completas",
      description: "Cobertura total con gel conductor frío calmante.",
      price: 55,
      durationMinutes: 60,
      prerequisites: "Evitar exposición solar directa 48h antes y rasurar el día previo.",
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileMariana.id,
      categoryId: categories["skincare"].id,
      name: "Limpieza Facial Profunda + Dermaplaning",
      description: "Microexfoliación, extracción suave, alta frecuencia y mascarilla LED.",
      price: 38,
      durationMinutes: 75,
    },
  });

  for (const day of [1, 2, 3, 4, 5]) {
    await prisma.availability.create({
      data: {
        profileId: profileMariana.id,
        dayOfWeek: day,
        startTime: "08:30",
        endTime: "17:30",
        isActive: true,
      },
    });
  }

  // 6. Profesional 4: Estudio de Maquillaje y Estilismo (SALON) en Caracas
  const proUser4 = await prisma.user.create({
    data: {
      name: "Camila & Elena Atelier",
      email: "atelier@binchiglow.com",
      passwordHash,
      role: "PROFESSIONAL",
      phone: "+58 414 555 4400",
    },
  });

  const profileCaracas = await prisma.professionalProfile.create({
    data: {
      userId: proUser4.id,
      slug: "atelier-caracas-makeup",
      brandName: "Atelier Caracas Makeup & Hair",
      accountType: "SALON",
      bio: "Estudio boutique en Las Mercedes especializado en novias, editorial y colorimetría de alto nivel. Creamos looks atemporales con acabados impecables.",
      country: "Venezuela",
      state: "Distrito Capital",
      city: "Caracas",
      address: "Las Mercedes, Calle París, Quinta Atelier, Piso 1",
      offersHomeService: true,
      hasCompletedOnboarding: true,
      avatarUrl:
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=500&q=80",
      coverUrl:
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
      specialties: {
        create: [
          {
            categoryId: categories["maquillaje"].id,
            level: "MASTER",
            yearsExp: 9,
            certifications: "Bridal & Editorial Makeup Artist - Madrid\nAerografía HD",
          },
          {
            categoryId: categories["peluqueria"].id,
            level: "MASTER",
            yearsExp: 8,
            certifications: "Colorimetría & Balayage Brasileño",
          },
          {
            categoryId: categories["masajes"].id,
            level: "PRO",
            yearsExp: 4,
            certifications: "Drenaje Linfático Facial y Spa Capilar",
          },
        ],
      },
      portfolioItems: {
        create: [
          {
            categoryId: categories["maquillaje"].id,
            title: "Novia Soft Glam Atemporal",
            description: "Piel satinada y tonos tierra cálidos con acabado HD.",
            imageUrl:
              "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80",
            ]),
          },
          {
            categoryId: categories["peluqueria"].id,
            title: "Balayage Miel Caramelizado",
            description: "Iluminación orgánica con protección de enlaces.",
            imageUrl:
              "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
            ]),
          },
          {
            categoryId: categories["masajes"].id,
            title: "Ritual Head Spa & Drenaje",
            description: "Masaje craneofacial relajante con aceites botánicos.",
            imageUrl:
              "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80",
            imagesJson: JSON.stringify([
              "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80",
              "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
            ]),
          },
        ],
      },
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileCaracas.id,
      categoryId: categories["maquillaje"].id,
      name: "Maquillaje Novia + Prueba Previa",
      description: "Servicio premium con aerógrafo, pestañas individuales y kit de retoque.",
      price: 120,
      durationMinutes: 120,
      prerequisites: "Coordinar fecha de prueba al menos 15 días antes.",
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileCaracas.id,
      categoryId: categories["peluqueria"].id,
      name: "Balayage Personalizado + Hidratación",
      description: "Diseño de mechas a mano alzada, matiz y tratamiento reconstructor.",
      price: 110,
      durationMinutes: 180,
    },
  });

  await prisma.service.create({
    data: {
      profileId: profileCaracas.id,
      categoryId: categories["masajes"].id,
      name: "Masaje Descontracturante + Aromaterapia",
      description: "Sesión de 60 minutos enfocada en espalda, cuello y hombros.",
      price: 45,
      durationMinutes: 60,
    },
  });

  for (const day of [2, 3, 4, 5, 6]) {
    await prisma.availability.create({
      data: {
        profileId: profileCaracas.id,
        dayOfWeek: day,
        startTime: "09:30",
        endTime: "18:30",
        isActive: true,
      },
    });
  }

  // 7. Citas de ejemplo (pasadas completadas con reseñas + próximas confirmadas)
  const now = new Date();
  const pastDate1 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  pastDate1.setHours(10, 0, 0, 0);

  const completedAppt1 = await prisma.appointment.create({
    data: {
      clientId: client1.id,
      profileId: profileValeria.id,
      startAt: pastDate1,
      endAt: new Date(pastDate1.getTime() + 90 * 60000),
      totalPrice: 25,
      totalDuration: 90,
      status: "COMPLETED",
      modality: "STUDIO",
      notes: "Quiero diseño minimalista en tono nude.",
      services: {
        create: [
          {
            serviceId: valeriaNailService1.id,
            serviceName: valeriaNailService1.name,
            priceAtBook: valeriaNailService1.price,
            durationAtBook: valeriaNailService1.durationMinutes,
          },
        ],
      },
    },
  });

  await prisma.review.create({
    data: {
      appointmentId: completedAppt1.id,
      clientId: client1.id,
      profileId: profileValeria.id,
      rating: 5,
      comment:
        "Impecable trabajo en Barquisimeto. Las uñas Soft Gel me duraron intactas más de tres semanas y el estudio es súper higiénico.",
    },
  });

  const pastDate2 = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000);
  pastDate2.setHours(14, 0, 0, 0);

  const completedAppt2 = await prisma.appointment.create({
    data: {
      clientId: client2.id,
      profileId: profileValeria.id,
      startAt: pastDate2,
      endAt: new Date(pastDate2.getTime() + 120 * 60000),
      totalPrice: 35,
      totalDuration: 120,
      status: "COMPLETED",
      modality: "HOME",
      notes: "Servicio a domicilio en El Este.",
      services: {
        create: [
          {
            serviceId: valeriaLashService1.id,
            serviceName: valeriaLashService1.name,
            priceAtBook: valeriaLashService1.price,
            durationAtBook: valeriaLashService1.durationMinutes,
          },
        ],
      },
    },
  });

  await prisma.review.create({
    data: {
      appointmentId: completedAppt2.id,
      clientId: client2.id,
      profileId: profileValeria.id,
      rating: 5,
      comment: "Súper puntual a domicilio y el volumen ruso quedó muy natural y ligero.",
    },
  });

  const pastDate3 = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  pastDate3.setHours(15, 0, 0, 0);

  const completedAppt3 = await prisma.appointment.create({
    data: {
      clientId: client1.id,
      profileId: profileAlejandro.id,
      startAt: pastDate3,
      endAt: new Date(pastDate3.getTime() + 60 * 60000),
      totalPrice: 16,
      totalDuration: 60,
      status: "COMPLETED",
      modality: "STUDIO",
      notes: "Cita regalada para mi hermano.",
      services: {
        create: [
          {
            serviceId: barberService1.id,
            serviceName: barberService1.name,
            priceAtBook: barberService1.price,
            durationAtBook: barberService1.durationMinutes,
          },
        ],
      },
    },
  });

  await prisma.review.create({
    data: {
      appointmentId: completedAppt3.id,
      clientId: client1.id,
      profileId: profileAlejandro.id,
      rating: 5,
      comment: "El mejor fade de Carúpano, atención de primera y excelente ambiente.",
    },
  });

  // Cita futura confirmada para probar detección de solapamientos
  const futureDate = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  // Asegurar que caiga en día laboral (si es domingo, mover a lunes)
  if (futureDate.getDay() === 0) {
    futureDate.setDate(futureDate.getDate() + 1);
  }
  futureDate.setHours(10, 0, 0, 0);

  await prisma.appointment.create({
    data: {
      clientId: client1.id,
      profileId: profileValeria.id,
      startAt: futureDate,
      endAt: new Date(futureDate.getTime() + 60 * 60000),
      totalPrice: 18,
      totalDuration: 60,
      status: "CONFIRMED",
      modality: "STUDIO",
      notes: "Tono rosa translúcido por favor.",
      services: {
        create: [
          {
            serviceId: valeriaNailService2.id,
            serviceName: valeriaNailService2.name,
            priceAtBook: valeriaNailService2.price,
            durationAtBook: valeriaNailService2.durationMinutes,
          },
        ],
      },
    },
  });

  console.log("✅ Seed completado con éxito:");
  console.log("   - 8 categorías de belleza");
  console.log("   - 4 perfiles profesionales (Barquisimeto, Carúpano, Acarigua, Caracas)");
  console.log("   - 2 cuentas de cliente + reseñas y citas");
}

main()
  .catch((error) => {
    console.error("❌ Error en el seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
