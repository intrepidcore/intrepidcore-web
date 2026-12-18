"use client";

import type { ReactNode } from "react";
import { useIsNarrow, useReducedMotion, useScrollProgress } from "@/components/motion/useScrollProgress";
import { cn } from "@/lib/utils";

export type StoryStep = {
  /** Début de l'étape dans la progression de la scène (0 à 1). */
  at: number;
  titre: string;
  texte: ReactNode;
};

/**
 * Récit piloté par le défilement : l'illustration reste fixe pendant que les
 * étapes défilent à côté. La scène reçoit la progression (0 à 1) et la dessine.
 * Le défilement natif n'est jamais bloqué : la scène suit le geste, en avant
 * comme en arrière. Avec la réduction des animations, la scène passe d'un état
 * stable à l'autre, sans interpolation.
 */
export function ScrollStory({
  steps,
  scene,
  tone = "paper",
  label,
  vhPerStep = 85,
  sceneSide = "right",
  reducedAt = 0.999,
}: {
  steps: StoryStep[];
  scene: (progress: number, opts: { narrow: boolean }) => ReactNode;
  tone?: "paper" | "night";
  label: string;
  vhPerStep?: number;
  sceneSide?: "left" | "right";
  /** Réduction des animations : position, dans chaque étape (0 à 1), de l'état stable montré. */
  reducedAt?: number;
}) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>("sticky");
  const narrow = useIsNarrow();
  const reduced = useReducedMotion();

  const active = steps.reduce((acc, s, i) => (progress >= s.at - 0.001 ? i : acc), 0);
  // Réduction des animations : chaque étape montre l'état final de sa séquence.
  const stepEnd = steps[active + 1]?.at ?? 1;
  const shown = reduced ? steps[active].at + (stepEnd - steps[active].at) * reducedAt : progress;
  const night = tone === "night";

  // Repère d'étapes : un clic sur un intitulé amène le défilement au début de l'étape.
  const jump = (at: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + r.top + Math.min(0.999, at + 0.012) * span, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn("relative", night ? "on-night bg-night text-night-ink" : "")}
      style={{ height: `${steps.length * vhPerStep + 40}vh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[calc(var(--header-h)+3rem)]">
        <div className="shell grid-12 h-full items-center gap-y-4 py-4 md:py-8">
          {/* Scène */}
          <div
            className={cn(
              "col-span-12 h-[42svh] md:h-full md:max-h-[640px] lg:col-span-7",
              sceneSide === "right" ? "lg:col-start-6 lg:order-2" : "lg:order-1",
            )}
          >
            {scene(shown, { narrow })}
          </div>
          {/* Étapes : une seule lisible à la fois, les autres en retrait. */}
          <ol className={cn("relative col-span-12 self-center lg:col-span-4", sceneSide === "right" ? "lg:order-1" : "lg:order-2 lg:col-start-9")}>
            {steps.map((s, i) => (
              <li
                key={s.titre}
                aria-current={i === active ? "step" : undefined}
                className={cn(
                  "transition-[opacity,transform] duration-500 ease-[var(--ease-out)]",
                  "lg:border-l lg:pl-6",
                  night ? "lg:border-night-line" : "lg:border-line",
                  i === active ? "opacity-100" : "pointer-events-none absolute inset-x-0 top-0 opacity-0 lg:pointer-events-auto lg:static lg:opacity-35",
                  i === active && "lg:border-cyan",
                  i !== active && "translate-y-2 lg:translate-y-0",
                  "lg:py-3",
                )}
              >
                <p className={cn("text-caption tabular-nums", night ? "text-night-ink-2" : "text-ink-3")}>
                  {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
                </p>
                <h3 className="mt-1 text-h4 font-normal">
                  <button
                    type="button"
                    onClick={() => jump(s.at)}
                    className={cn("text-left transition-colors", night ? "hover:text-cyan" : "hover:text-cyan-ink")}
                  >
                    {s.titre}
                  </button>
                </h3>
                <div
                  className={cn(
                    "mt-2 text-small",
                    night ? "text-night-ink-2" : "text-ink-2",
                    i === active ? "block" : "hidden lg:hidden",
                  )}
                >
                  {s.texte}
                </div>
              </li>
            ))}
          </ol>
        </div>
        {/* Avancement du récit, lié au défilement. */}
        <div className="shell pb-4" aria-hidden>
          <div className={cn("h-px w-full", night ? "bg-night-line" : "bg-line")}>
            <div className="h-px origin-left bg-cyan" style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
