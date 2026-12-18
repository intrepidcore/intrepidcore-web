"use client";
/* eslint-disable @next/next/no-img-element -- images WebP déjà déclinées en 900, 1600 et 2400 px, servies avec srcset et chargement différé. */

import { useReducedMotion, useScrollProgress } from "@/components/motion/useScrollProgress";
import { cn } from "@/lib/utils";

/**
 * Grande image pilotée par le défilement : elle s'ouvre depuis un cadre
 * resserré jusqu'à la pleine largeur, et glisse un peu plus lentement que la
 * page (parallaxe). Tout dépend de la position de défilement : en remontant,
 * l'image revient exactement à son état précédent. Une seule mesure par image.
 */
export function ParallaxFigure({
  base,
  alt,
  priority,
  caption,
  className,
  ratio = "16/9",
}: {
  /** Chemin sans suffixe : les variantes -900, -1600 et -2400.webp doivent exister. */
  base: string;
  alt: string;
  priority?: boolean;
  caption?: React.ReactNode;
  className?: string;
  ratio?: string;
}) {
  const { ref, progress } = useScrollProgress<HTMLElement>("pass");
  const reduced = useReducedMotion();
  // Ouverture pendant le premier tiers du passage, parallaxe sur tout le passage.
  const open = reduced ? 1 : Math.min(1, progress / 0.38);
  const e = 1 - Math.pow(1 - open, 3);
  const inset = (1 - e) * 7; // pourcentage de rognage horizontal
  const shift = reduced ? 0 : (progress - 0.5) * -8; // pourcentage de glissement vertical

  return (
    <figure ref={ref} className={cn("relative", className)}>
      <div
        className="relative w-full overflow-hidden bg-paper-2"
        style={{ aspectRatio: ratio, clipPath: `inset(0 ${inset}% 0 ${inset}%)` }}
      >
        <img
          src={`${base}-1600.webp`}
          srcSet={`${base}-900.webp 900w, ${base}-1600.webp 1600w, ${base}-2400.webp 2400w`}
          sizes="100vw"
          alt={alt}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover will-change-transform"
          style={{ transform: `translate3d(0, ${shift}%, 0) scale(${1.04 - 0.04 * e})` }}
        />
      </div>
      {caption ? <figcaption className="shell mt-3 text-caption text-ink-3">{caption}</figcaption> : null}
    </figure>
  );
}
