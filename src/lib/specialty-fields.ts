/**
 * Campos de información adicionales específicos por especialidad/categoría.
 */

export interface SpecialtyFieldDef {
  key: string;
  label: string;
  placeholder: string;
}

export const SPECIALTY_FIELDS_BY_SLUG: Record<string, SpecialtyFieldDef[]> = {
  barberia: [
    {
      key: "estilosCorte",
      label: "Estilos y técnicas de corte",
      placeholder: "Ej. Skin Fade, Taper, Mullet, Corte clásico a tijera",
    },
    {
      key: "ritualBarba",
      label: "Ritual de barba y afeitado",
      placeholder: "Ej. Navaja libre, toalla caliente, vaporizador de ozono",
    },
    {
      key: "productosGrooming",
      label: "Productos y marcas de grooming",
      placeholder: "Ej. Pomadas mate, aceites hidratantes, tónicos capilares",
    },
  ],
  depilacion: [
    {
      key: "tecnologia",
      label: "Tecnología o método empleado",
      placeholder: "Ej. Láser Diodo Tricapa, Cera española tibia, Hilo",
    },
    {
      key: "zonasEspecialidad",
      label: "Zonas de especialidad",
      placeholder: "Ej. Facial, axilas, bikini brasileño, piernas completas",
    },
    {
      key: "cuidadosPiel",
      label: "Protocolo calmante y bioseguridad",
      placeholder: "Ej. Cabezal frío, gel aloe vera post-sesión, material 100% desechable",
    },
  ],
  maquillaje: [
    {
      key: "tiposEvento",
      label: "Ocasiones y estilos principales",
      placeholder: "Ej. Novias, social glam, quinceañeras, piel blindada, editorial",
    },
    {
      key: "tecnicaPiel",
      label: "Técnica y acabado",
      placeholder: "Ej. Aerógrafo HD, resistente al calor/humedad, acabado luminoso",
    },
    {
      key: "incluyePestanas",
      label: "Preparación de piel y pestañas",
      placeholder: "Ej. Incluye skincare previo y pestañas postizas",
    },
  ],
  masajes: [
    {
      key: "tecnicas",
      label: "Técnicas terapéuticas",
      placeholder: "Ej. Relajante, descontracturante, drenaje linfático, piedras calientes",
    },
    {
      key: "intensidad",
      label: "Niveles de presión",
      placeholder: "Ej. Suave, media, profunda / deportiva",
    },
    {
      key: "ambientacion",
      label: "Complementos y aromaterapia",
      placeholder: "Ej. Aceites esenciales orgánicos, aromaterapia, camilla térmica",
    },
  ],
  peluqueria: [
    {
      key: "especialidadColor",
      label: "Colorimetría y diseño de mechas",
      placeholder: "Ej. Balayage, Babylights, rubios platinados, cobertura de canas",
    },
    {
      key: "tratamientosCapilares",
      label: "Tratamientos reconstructores",
      placeholder: "Ej. Keratina sin formol, botox capilar, hidratación profunda",
    },
    {
      key: "diagnosticoCapilar",
      label: "Marcas y protección capilar",
      placeholder: "Ej. Aditivos protectores de enlaces, tintes sin amoníaco",
    },
  ],
  "pestanas-cejas": [
    {
      key: "tecnicasPestanas",
      label: "Técnicas de pestañas",
      placeholder: "Ej. Pelo a pelo clásica, Volumen Ruso 3D-5D, Híbridas, Lifting",
    },
    {
      key: "curvaturasGrosores",
      label: "Curvaturas y efectos",
      placeholder: "Ej. Curvas C, CC, D, L / Efecto Fox Eye, Wispy, Cat Eye",
    },
    {
      key: "disenoCejas",
      label: "Servicios de cejas",
      placeholder: "Ej. Laminado orgánico, visagismo, henna, tinte híbrido",
    },
  ],
  skincare: [
    {
      key: "protocolosFaciales",
      label: "Protocolos faciales",
      placeholder: "Ej. Limpieza profunda, Hydrafacial, Dermaplaning, Peeling químico",
    },
    {
      key: "aparatologia",
      label: "Aparatología estética",
      placeholder: "Ej. Alta frecuencia, ultrasonido, terapia LED, microdermoabrasión",
    },
    {
      key: "evaluacionBiotipo",
      label: "Evaluación de biotipo cutáneo",
      placeholder: "Ej. Diagnóstico personalizado para piel acnéica, sensible o madura",
    },
  ],
  unas: [
    {
      key: "sistemasUnas",
      label: "Sistemas de uñas",
      placeholder: "Ej. Manicura rusa, Soft Gel, Polygel, Acrílico escultural, Rubber Base",
    },
    {
      key: "esterilizacion",
      label: "Protocolo de esterilización",
      placeholder: "Ej. Autoclave clínico, esterilizador UV, limas desechables",
    },
    {
      key: "nailArt",
      label: "Especialidad en diseño",
      placeholder: "Ej. Minimalista, French, encapsulados, pedicura spa",
    },
  ],
};

export function getSpecialtyFields(slug: string): SpecialtyFieldDef[] {
  return SPECIALTY_FIELDS_BY_SLUG[slug] || [];
}

export function parseExtraDetails(jsonStr?: string | null): Record<string, string> {
  if (!jsonStr) return {};
  try {
    const parsed = JSON.parse(jsonStr);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
    return {};
  } catch {
    return {};
  }
}
