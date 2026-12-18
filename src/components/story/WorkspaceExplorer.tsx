"use client";
/* eslint-disable @next/next/no-img-element -- image WebP déjà déclinée, servie telle quelle. */

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { camera, type Shot } from "./CaptureStory";

/**
 * Explorateur de l'espace de travail : une capture réelle et une légende numérotée.
 * Choisir une zone (clic, survol, clavier) la cadre, assombrit le reste et affiche son explication.
 * Le premier plan de la liste est la vue d'ensemble ; les suivants sont les zones.
 */
export function WorkspaceExplorer({ shots, caption }: { shots: Shot[]; caption?: ReactNode }) {
  const vue = shots[0];
  const zones = shots.slice(1);
  const [actif, setActif] = useState<number | null>(null);
  const z = actif === null ? null : zones[actif];
  const cam = camera(z ? z.focus : vue.focus);
  const pos = (b: [number, number, number, number]) => ({
    left: `${b[0] * cam.s * 100 + cam.tx}%`,
    top: `${b[1] * cam.s * 100 + cam.ty}%`,
    width: `${(b[2] - b[0]) * cam.s * 100}%`,
    height: `${(b[3] - b[1]) * cam.s * 100}%`,
  });
  const T = "transition-[left,top,width,height,opacity,transform] duration-700 ease-[var(--ease-out)] motion-reduce:transition-none";

  return (
    <div className="shell grid-12 gap-y-8 pb-20 md:pb-28">
      <figure className="sticky top-[calc(var(--header-h)+3rem)] z-10 col-span-12 self-start bg-paper pb-2 lg:col-span-8">
        <div className="relative w-full overflow-hidden border border-line bg-paper-2" style={{ aspectRatio: vue.w / vue.h }}>
          <div className={cn("absolute inset-0 origin-top-left", T)} style={{ transform: `translate(${cam.tx}%, ${cam.ty}%) scale(${cam.s})` }}>
            <img src={vue.src} alt={vue.alt} width={vue.w} height={vue.h} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </div>

          {/* Zone choisie : le reste de la capture s'assombrit, la zone reste nette. */}
          {zones.map((zo, n) =>
            (zo.marks ?? []).map((m, k) => {
              const on = actif === n;
              return (
                <div
                  key={`${zo.titre}-${m.label}`}
                  aria-hidden
                  className={cn("pointer-events-none absolute border-2 border-cyan", T)}
                  style={{
                    ...pos(m.box),
                    opacity: on ? 1 : 0,
                    boxShadow: on && k === 0 ? "0 0 0 9999px rgba(12, 18, 24, 0.42)" : "none",
                  }}
                >
                  <span className={cn("absolute top-0 whitespace-nowrap bg-ink px-2 py-1 text-caption text-paper", m.box[0] > 0.5 ? "right-0" : "left-0", m.box[1] > 0.1 && "-translate-y-full")}>
                    {m.label}
                  </span>
                </div>
              );
            }),
          )}

          {/* Pastilles numérotées, cliquables, sur la vue d'ensemble. */}
          {zones.map((zo, n) => {
            const b = zo.marks?.[0]?.box;
            if (!b) return null;
            return (
              <button
                key={zo.titre}
                type="button"
                tabIndex={-1}
                aria-label={`Zone ${n + 1} : ${zo.titre}`}
                onClick={() => setActif(n)}
                className={cn(
                  "absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-paper bg-cyan text-[12px] font-medium tabular-nums text-ink shadow-[0_1px_6px_rgba(0,0,0,0.25)] transition-[opacity,transform] duration-300 hover:scale-110",
                  actif !== null && "pointer-events-none scale-75 opacity-0",
                )}
                style={{ left: `${((b[0] + b[2]) / 2) * cam.s * 100 + cam.tx}%`, top: `${((b[1] + b[3]) / 2) * cam.s * 100 + cam.ty}%` }}
              >
                {n + 1}
              </button>
            );
          })}
        </div>
        {caption ? <figcaption className="mt-3 text-caption text-ink-3">{caption}</figcaption> : null}
      </figure>

      <div className="col-span-12 lg:col-span-4">
        <button
          type="button"
          onClick={() => setActif(null)}
          aria-pressed={actif === null}
          className={cn(
            "w-full border-t border-line-strong py-3 text-left text-small transition-colors",
            actif === null ? "text-ink" : "text-ink-3 hover:text-ink",
          )}
        >
          Vue d&apos;ensemble
          <span className={cn("mt-1 block text-ink-2", actif === null ? "" : "hidden")}>{vue.texte}</span>
        </button>
        <ol>
          {zones.map((zo, n) => {
            const on = actif === n;
            return (
              <li key={zo.titre} className="border-t border-line-strong">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setActif(n)}
                  onFocus={() => setActif(n)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActif(n)}
                  className="group relative flex w-full gap-3 py-3 text-left"
                >
                  <span
                    aria-hidden
                    className={cn("absolute -left-3 top-0 h-full w-0.5 origin-top bg-cyan transition-transform duration-300", on ? "scale-y-100" : "scale-y-0")}
                  />
                  <span
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] tabular-nums transition-colors",
                      on ? "bg-cyan text-ink" : "border border-line-strong text-ink-3 group-hover:text-ink",
                    )}
                  >
                    {n + 1}
                  </span>
                  <span className="min-w-0">
                    <span className={cn("block text-body transition-colors", on ? "text-ink" : "text-ink-2 group-hover:text-ink")}>{zo.titre}</span>
                    <span
                      className={cn(
                        "grid text-small text-ink-2 transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out)]",
                        on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-1.5">{zo.texte}</span>
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
