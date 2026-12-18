"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "./symbol-paths";

/**
 * Transition pleine page en 1 200 ms, au premier chargement et à chaque
 * changement de page :
 *   1. une barre oblique sombre traverse l'écran et révèle le pictogramme ;
 *   2. le pictogramme se construit ;
 *   3. une barre oblique claire traverse à son tour et découvre la page.
 * La page de destination se prépare pendant ce temps. Si elle n'est pas prête
 * à 800 ms, le pictogramme attend sur l'écran, puis la sortie se joue dès
 * l'arrivée : jamais d'écran vide, jamais d'attente au-delà de ce qu'impose le
 * réseau. Avec la réduction des animations, rien ne s'affiche.
 */
type Phase = "in" | "hold" | "out" | null;

const MARK_VIEWBOX = SYMBOL_VIEWBOX.split(" ").map(Number).map((v, i) => (i < 2 ? v - 3 : v + 6)).join(" ");

function Mark() {
  return (
    // Cadre élargi de la demi-épaisseur du contour, pour que le contour ne soit pas rogné :
    // la silhouette entière occupe la hauteur de l'écran (la largeur sur téléphone).
    <svg
      viewBox={MARK_VIEWBOX}
      className="pt-mark w-auto text-cyan"
      style={{ height: "min(100svh, calc(100vw * 246 / 229))" }}
      aria-hidden
    >
      {SYMBOL_PATHS.map((d, i) => (
        <path key={i} d={d} pathLength={1} fill="currentColor" stroke="currentColor" strokeWidth={6} />
      ))}
    </svg>
  );
}

/** Premier chargement : entièrement en CSS, donc présent dès le rendu du serveur, sans attendre le JavaScript. */
export function BootTransition() {
  return (
    <div aria-hidden className="pt-root pt-boot">
      <div className="pt-veil grid place-items-center">
        <Mark />
      </div>
      <span className="pt-bar pt-bar-dark" />
      <span className="pt-bar pt-bar-light" />
    </div>
  );
}

export function PageTransition() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>(null);
  const [from, setFrom] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const [arrived, setArrived] = useState(false);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  // Arrivée sur la nouvelle page : la sortie se joue si l'entrée est terminée.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (from !== null && pathname !== from) setArrived(true);
  }
  // Entrée terminée et page arrivée : la sortie se joue aussitôt.
  if (phase === "hold" && arrived) setPhase("out");

  useEffect(() => {
    if (phase !== "out") return;
    const t = window.setTimeout(() => {
      clear();
      setPhase(null);
      setFrom(null);
    }, 400);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Phase de capture : le composant Link de Next annule le clic pour naviguer lui-même ; on passe avant lui.
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /\.[a-z0-9]+$/i.test(url.pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      clear();
      setArrived(false);
      setFrom(location.pathname);
      setPhase("in");
      timers.current.push(
        window.setTimeout(() => setPhase((ph) => (ph === "in" ? "hold" : ph)), 800),
        // Navigation annulée ou en échec : on rend la page au bout de 8 s.
        window.setTimeout(() => setPhase("out"), 8000),
      );
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clear();
    };
  }, []);

  if (phase === null) return null;
  return (
    <div className={`pt-root pt-nav pt-${phase}`} role="status" aria-live="polite">
      <span className="sr-only">Chargement de la page</span>
      <div className="pt-veil grid place-items-center">
        <Mark />
      </div>
      <span aria-hidden className="pt-bar pt-bar-dark" />
      <span aria-hidden className="pt-bar pt-bar-light" />
    </div>
  );
}
