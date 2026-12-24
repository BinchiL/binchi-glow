"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

interface PortfolioCarouselProps {
  images: string[];
  title: string;
  categoryName?: string;
  heightClass?: string;
}

/**
 * Carrusel de imágenes para ítems de portafolio (1 a 5 fotos).
 */
export function PortfolioCarousel({
  images,
  title,
  categoryName,
  heightClass = "h-56",
}: PortfolioCarouselProps) {
  const validImages = images.filter(Boolean);
  const [index, setIndex] = useState(0);

  if (validImages.length === 0) {
    return null;
  }

  const safeIndex = index >= validImages.length ? 0 : index;
  const total = validImages.length;

  function prev(e: React.MouseEvent) {
    e.stopPropagation();
    setIndex((i) => (i - 1 + total) % total);
  }

  function next(e: React.MouseEvent) {
    e.stopPropagation();
    setIndex((i) => (i + 1) % total);
  }

  return (
    <div className={`group relative w-full overflow-hidden bg-bg-elevated ${heightClass}`}>
      <img
        src={validImages[safeIndex]}
        alt={`${title} - foto ${safeIndex + 1}`}
        className="h-full w-full object-cover transition-all duration-300"
      />

      {categoryName && (
        <span className="absolute top-2.5 left-2.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-medium text-gold-light backdrop-blur-sm">
          {categoryName}
        </span>
      )}

      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[11px] font-medium text-ink-primary backdrop-blur-sm">
        <Images className="h-3 w-3 text-gold" />
        {safeIndex + 1}/{total}
      </span>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Foto anterior"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-1.5 text-white transition hover:bg-gold hover:text-bg-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Siguiente foto"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-1.5 text-white transition hover:bg-gold hover:text-bg-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 backdrop-blur-sm">
            {validImages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(i);
                }}
                aria-label={`Ver foto ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === safeIndex ? "w-5 bg-gold" : "w-2 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
