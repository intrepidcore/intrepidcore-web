"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useReducedMotion, useScrollProgress } from "@/components/motion/useScrollProgress";
import { clamp } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Un trait qui se trace au fil du défilement et relie des éléments qui apparaissent
 * l'un après l'autre (progression pilotée par la position, donc réversible).
 * `cible` : fraction du trait à atteindre (par exemple la phase atteinte d'une feuille de route).
 */
const Avance = createContext(1);

/** Un élément relié par le trait : il apparaît quand le trait l'atteint. */
export function ScrollItem({ i, n, className, children }: { i: number; n: number; className?: string; children: ReactNode }) {
  const t = useContext(Avance);
  const v = clamp((t * n - i) * 1.5);
  return (
    <li className={className} style={{ opacity: 0.25 + 0.75 * v, transform: `translateY(${(1 - v) * 12}px)` }}>
      {children}
    </li>
  );
}

export function ScrollLine({
  children,
  sens = "horizontal",
  cible = 1,
  className,
  tone = "paper",
}: {
  children: ReactNode;
  sens?: "horizontal" | "vertical";
  cible?: number;
  className?: string;
  tone?: "paper" | "night";
}) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>("pass");
  const reduced = useReducedMotion();
  // Le trait se trace entre 15 % et 55 % du passage de l'élément dans l'écran.
  const t = reduced ? 1 : clamp((progress - 0.15) / 0.4);
  return (
    <div ref={ref} className={cn("relative", className)}>
      <span
        aria-hidden
        className={cn(
          "absolute",
          sens === "horizontal" ? "left-0 right-0 top-5 h-px" : "bottom-0 left-[0.55rem] top-0 w-px",
          tone === "night" ? "bg-night-line" : "bg-line-strong",
        )}
      />
      <span
        aria-hidden
        className={cn("absolute bg-cyan", sens === "horizontal" ? "left-0 top-5 h-px origin-left" : "left-[0.55rem] top-0 w-px origin-top")}
        style={sens === "horizontal" ? { width: `${t * cible * 100}%` } : { height: `${t * cible * 100}%` }}
      />
      <Avance.Provider value={t}>{children}</Avance.Provider>
    </div>
  );
}

/** Barres de force d'une garantie, remplies quand la rangée passe dans l'écran. */
export function ForceBars({ niveau, label }: { niveau: number; label: string }) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>("pass");
  const reduced = useReducedMotion();
  const t = reduced ? 1 : clamp((progress - 0.12) / 0.3);
  return (
    <div ref={ref} className="mt-3 flex gap-1 md:justify-end" role="img" aria-label={label}>
      {[1, 2, 3].map((k) => (
        <span key={k} className="relative h-1.5 w-10 overflow-hidden bg-line-strong">
          <span className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${clamp(t * 3 - (k - 1)) * (k <= niveau ? 100 : 0)}%` }} />
        </span>
      ))}
    </div>
  );
}
