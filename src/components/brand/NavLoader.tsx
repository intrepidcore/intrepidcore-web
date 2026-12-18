"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DURATION } from "@/lib/motion";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "./symbol-paths";

/**
 * Chargement de page : le pictogramme ne s'affiche que si la page demandée
 * tarde réellement (plus de 140 ms). Une page déjà chargée s'ouvre sans rien
 * afficher. Le tracé dure 600 ms et se répète tant que le chargement dure.
 */
export function NavLoader() {
  const pathname = usePathname();
  // Chemin de la page que l'on quitte. Le chargeur ne s'affiche que tant que
  // l'on s'y trouve encore : arrivé ailleurs, il disparaît, quel que soit
  // l'ordre dans lequel le minuteur et le changement de page se produisent.
  const [from, setFrom] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const safety = useRef<number | undefined>(undefined);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setFrom(null);
  }

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Écoute en phase de capture : le composant Link de Next annule le clic
      // (preventDefault) pour naviguer lui-même ; on passe avant lui.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /\.[a-z0-9]+$/i.test(url.pathname)) return;
      const here = location.pathname;
      window.clearTimeout(timer.current);
      window.clearTimeout(safety.current);
      timer.current = window.setTimeout(() => setFrom(here), DURATION.loaderDelay);
      // Navigation annulée ou en échec : on ne laisse pas le chargeur affiché.
      safety.current = window.setTimeout(() => setFrom(null), 10000);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(timer.current);
      window.clearTimeout(safety.current);
    };
  }, []);

  if (from === null || from !== pathname) return null;
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(var(--header-h)+1rem)] z-[60] flex justify-center">
      <span className="sr-only">Chargement de la page</span>
      <div className="flex items-center gap-3 border border-line bg-paper/90 px-4 py-2 shadow-sm backdrop-blur-md">
        <svg viewBox={SYMBOL_VIEWBOX} className="h-5 w-5 text-cyan" aria-hidden>
          {SYMBOL_PATHS.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              fill="currentColor"
              stroke="currentColor"
              strokeWidth={10}
              style={{
                strokeDasharray: 1,
                fillOpacity: 0,
                animation: `loader-draw ${DURATION.loader}ms var(--ease-in-out) infinite`,
              }}
            />
          ))}
        </svg>
        <span className="text-caption text-ink-2">Chargement</span>
      </div>
    </div>
  );
}
