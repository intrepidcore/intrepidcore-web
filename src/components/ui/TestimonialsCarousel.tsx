"use client";

import { useEffect, useRef } from "react";
import { FadeIn } from "./FadeIn";

const collaborations = [
  {
    role:
      "Classification des contextes géologiques nationaux — référence de la dérive hiérarchique KED-H (79 unités BRGM).",
    author: "BRGM",
    org: "Bureau de Recherches Géologiques et Minières",
    tag: "Géologie",
  },
  {
    role:
      "Essais de laboratoire sur échantillons argileux du bassin sédimentaire de la Lama, région Maritime.",
    author: "TREC",
    org: "Laboratoire d'essais",
    tag: "Laboratoire",
  },
  {
    role:
      "Sondages géotechniques et essais de portance (CBR) sur le réseau routier national togolais.",
    author: "LNBTP",
    org: "Laboratoire National du Bâtiment et des Travaux Publics",
    tag: "Géotechnique",
  },
  {
    role:
      "Données de terrain et essais complémentaires intégrés à la base Atlas — 573 sondages géoréférencés.",
    author: "LAB TP · GeoTech · Institut FORMATEC",
    org: "Contributeurs terrain",
    tag: "Terrain",
  },
];

export function TestimonialsCarousel() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    track.scrollLeft = 0;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let resumeAt = 0;
    const autoScrollId = prefersReducedMotion
      ? null
      : window.setInterval(() => {
          const bounds = section.getBoundingClientRect();
          if (bounds.bottom <= 0 || bounds.top >= window.innerHeight || performance.now() < resumeAt) return;

          const maxScroll = track.scrollWidth - track.clientWidth;
          if (track.scrollLeft < maxScroll) {
            track.scrollLeft = Math.min(maxScroll, track.scrollLeft + 1);
          }
        }, 40);

    const handleWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const maxScroll = track.scrollWidth - track.clientWidth;
      const nextScrollLeft = Math.max(0, Math.min(maxScroll, track.scrollLeft + delta));

      if (nextScrollLeft === track.scrollLeft) {
        section.removeAttribute("data-lenis-prevent");
        event.preventDefault();
        window.scrollBy({ top: event.deltaY || event.deltaX, behavior: "auto" });
        return;
      }

      section.setAttribute("data-lenis-prevent", "");
      event.stopPropagation();
      event.preventDefault();
      track.scrollLeft = nextScrollLeft;
      resumeAt = performance.now() + 1800;
    };

    section.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      section.removeEventListener("wheel", handleWheel);
      section.removeAttribute("data-lenis-prevent");
      if (autoScrollId !== null) window.clearInterval(autoScrollId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-24 md:py-36 bg-black text-white overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-8 md:px-12 mb-12 md:mb-16">
        <FadeIn>
          <p className="font-mono text-[9px] tracking-[0.35em] text-[#666] uppercase mb-4">
            / Sources & Collaborations
          </p>
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-white">
            Les données qui nourrissent Atlas
          </h2>
        </FadeIn>
      </div>

      {/* Scrollable track */}
      <div className="max-w-[1280px] mx-auto px-8 md:px-12">
        <div
          ref={trackRef}
          role="region"
          aria-label="Défilement des sources et collaborations"
          tabIndex={0}
          className="flex gap-5 overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden pb-2 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/30"
          style={{
            scrollbarWidth: "none",
          }}
        >
          {collaborations.map((t, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-[88vw] md:w-[440px] bg-[#0b0b0b] border border-[#262626] p-8 md:p-10 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="font-mono text-[9px] tracking-[0.3em] text-[#777] uppercase border border-[#2a2a2a] px-2.5 py-1">
                  {t.tag}
                </span>
                <span className="font-mono text-[9px] text-[#444]">/ 0{i + 1}</span>
              </div>

              <p className="text-sm md:text-base text-[#aaa] leading-relaxed mb-8 font-medium flex-1">
                {t.role}
              </p>

              <div className="border-t border-[#242424] pt-6">
                <p className="text-sm font-medium text-white">{t.author}</p>
                <p className="font-mono text-[10px] text-[#666] mt-1 tracking-wide uppercase">
                  {t.org}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Drag hint */}
      <div className="max-w-[1280px] mx-auto px-8 md:px-12 mt-8">
        <p className="font-mono text-[9px] tracking-[0.25em] text-[#555] uppercase">
          ← Faire défiler →
        </p>
      </div>
    </section>
  );
}
