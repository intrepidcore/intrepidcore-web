"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Progression (0 à 1) d'un élément au fil du défilement, sans jamais bloquer
 * le défilement natif. 0 : le haut de l'élément atteint le haut de l'écran ;
 * 1 : le bas de l'élément atteint le bas de l'écran (cas d'une section collante).
 *
 * - un seul calcul par image (requestAnimationFrame), à partir d'un écouteur passif ;
 * - inactif quand l'élément est loin de l'écran (IntersectionObserver) ;
 * - valeur arrondie au millième pour éviter les rendus inutiles.
 */
export function useScrollProgress<T extends HTMLElement>(mode: "sticky" | "pass" = "sticky") {
  const ref = useRef<T>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let active = false;

    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      let p: number;
      if (mode === "sticky") {
        const span = r.height - vh;
        p = span > 0 ? -r.top / span : r.top < 0 ? 1 : 0;
      } else {
        // « pass » : de l'entrée par le bas jusqu'à la sortie par le haut.
        p = (vh - r.top) / (vh + r.height);
      }
      p = Math.round(Math.min(1, Math.max(0, p)) * 1000) / 1000;
      setProgress((old) => (old === p ? old : p));
    };
    const onScroll = () => {
      if (active && !frame) frame = requestAnimationFrame(measure);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        active = e.isIntersecting;
        if (active) onScroll();
      },
      { rootMargin: "25% 0px 25% 0px" },
    );
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    measure();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [mode]);

  return { ref, progress };
}

/** Vrai sous 768 pixels : les scènes y sont simplifiées. */
export function useIsNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
