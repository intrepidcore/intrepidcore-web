"use client";

import { useReducedMotion, useScrollProgress } from "@/components/motion/useScrollProgress";
import { clamp } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Les stades par lesquels passe une initiative avant de devenir un produit. */
export const STADES = ["Question posée", "Conception", "Spécification", "Développement", "Qualification", "Disponible"] as const;

/**
 * Où en est une initiative : la ligne verticale se trace au défilement jusqu'au
 * dernier stade atteint, puis s'arrête. Les stades suivants restent gris. Une
 * initiative en pause porte la mention à l'endroit où elle s'est arrêtée.
 */
export function StageTrack({ atteint, enCours = [], pause }: { atteint: number; enCours?: number[]; pause?: boolean }) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>("pass");
  const reduced = useReducedMotion();
  const last = Math.max(atteint, ...enCours);
  const target = last / (STADES.length - 1);
  const drawn = reduced ? target : clamp((progress - 0.12) / 0.33) * target;

  return (
    <div ref={ref} className="border-t border-line pt-6">
      <h3 className="text-small text-ink-3">Où en est l&apos;initiative</h3>
      <ol className="relative mt-5" aria-label="Stades d'une initiative">
        <span aria-hidden className="absolute bottom-[11px] left-[5px] top-[11px] w-px bg-line" />
        <span
          aria-hidden
          className="absolute left-[5px] top-[11px] w-px origin-top bg-ink"
          style={{ height: `calc((100% - 22px) * ${drawn})` }}
        />
        {STADES.map((s, i) => {
          const fait = i <= atteint;
          const courant = enCours.includes(i);
          const visible = drawn >= i / (STADES.length - 1) - 0.001;
          return (
            <li key={s} className="relative flex items-center gap-4 py-1" aria-current={courant ? "step" : undefined}>
              <span
                aria-hidden
                className={cn(
                  "relative block h-[11px] w-[11px] shrink-0 border transition-colors duration-300",
                  visible && fait ? "border-ink bg-ink" : visible && courant ? "border-cyan bg-cyan" : "border-line-strong bg-paper",
                )}
              />
              <span className={cn("text-small", fait || courant ? "text-ink" : "text-ink-3")}>{s}</span>
              {courant ? <span className="text-caption text-cyan-ink">en cours</span> : null}
              {pause && i === atteint ? <span className="text-caption text-ink-2">en pause depuis ce stade</span> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
