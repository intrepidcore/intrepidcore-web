"use client";
/* eslint-disable @next/next/no-img-element -- images WebP déjà déclinées en 900, 1600 et 2400 px, servies avec srcset et chargement différé. */

import type { ReactNode } from "react";
import { clamp, ease, lerp, segment } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ScrollStory, type StoryStep } from "./ScrollStory";

/** Une étape racontée sur une vraie capture : la caméra cadre une zone, des repères la nomment. */
export type Shot = {
  at: number;
  titre: string;
  texte: ReactNode;
  src: string;
  w: number;
  h: number;
  alt: string;
  /** Zone cadrée, en fractions de l'image : [x0, y0, x1, y1]. [0, 0, 1, 1] pour l'image entière. */
  focus: [number, number, number, number];
  /** Zones nommées, en fractions de l'image. */
  marks?: { box: [number, number, number, number]; label: string }[];
};

export function camera(f: Shot["focus"]) {
  const s = Math.min(1 / (f[2] - f[0]), 1 / (f[3] - f[1]));
  const cx = (f[0] + f[2]) / 2;
  const cy = (f[1] + f[3]) / 2;
  // Translation en pourcentage, bornée pour ne jamais montrer le vide autour de l'image.
  const tx = clamp(50 - cx * s * 100, 100 - s * 100, 0);
  const ty = clamp(50 - cy * s * 100, 100 - s * 100, 0);
  return { s, tx, ty };
}

function CaptureScene({ progress, shots, caption, rail }: { progress: number; shots: Shot[]; caption?: ReactNode; rail?: boolean }) {
  const i = shots.reduce((acc, s, k) => (progress >= s.at - 0.001 ? k : acc), 0);
  const end = shots[i + 1]?.at ?? 1;
  const local = segment(progress, shots[i].at, end);
  // La caméra glisse du cadrage précédent au cadrage de l'étape pendant le premier tiers de l'étape.
  const from = camera(shots[Math.max(0, i - 1)].focus);
  const to = camera(shots[i].focus);
  const k = i === 0 ? 1 : ease.inOut(segment(local, 0, 0.34));
  const cam = { s: lerp(from.s, to.s, k), tx: lerp(from.tx, to.tx, k), ty: lerp(from.ty, to.ty, k) };
  const marksIn = ease.out(segment(local, 0.3, 0.55));
  const ratio = shots[i].w / shots[i].h;
  const srcs = [...new Set(shots.map((s) => s.src))];

  return (
    <figure className="flex h-full w-full flex-col justify-center gap-3">
      {rail ? (
        <div className="flex gap-1.5" aria-hidden>
          {shots.map((s, n) => (
            <div key={s.titre} className="min-w-0 flex-1">
              <div className="h-0.5 overflow-hidden bg-line-strong">
                <div className="h-full bg-cyan" style={{ width: `${n < i ? 100 : n === i ? Math.max(local, 0.04) * 100 : 0}%` }} />
              </div>
              <p className={cn("mt-1.5 hidden truncate text-caption transition-colors md:block", n === i ? "text-ink" : "text-ink-3")}>
                <span className="mr-1 tabular-nums">{n + 1}</span>
                {s.titre}
              </p>
            </div>
          ))}
        </div>
      ) : null}
      <div className="relative w-full overflow-hidden border border-line bg-paper-2 shadow-[0_1px_0_rgba(0,0,0,0.03)]" style={{ aspectRatio: ratio }}>
        <div
          className="absolute inset-0 origin-top-left will-change-transform"
          style={{ transform: `translate3d(${cam.tx}%, ${cam.ty}%, 0) scale(${cam.s})` }}
        >
          {srcs.map((src) => {
            const shot = shots.find((s) => s.src === src)!;
            const on = shots[i].src === src;
            return (
              <img
                key={src}
                src={src}
                alt={on ? shots[i].alt : ""}
                aria-hidden={on ? undefined : true}
                width={shot.w}
                height={shot.h}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-[var(--ease-out)]"
                style={{ opacity: on ? 1 : 0 }}
              />
            );
          })}
        </div>
        {/* Repères : posés hors de la couche zoomée, pour garder une taille de texte constante. */}
        {(shots[i].marks ?? []).map((m, n) => {
          const x0 = m.box[0] * cam.s * 100 + cam.tx;
          const y0 = m.box[1] * cam.s * 100 + cam.ty;
          const w = (m.box[2] - m.box[0]) * cam.s * 100;
          const h = (m.box[3] - m.box[1]) * cam.s * 100;
          const show = clamp(marksIn * 1.6 - n * 0.25);
          return (
            <div
              key={m.label}
              className="pointer-events-none absolute border-2 border-cyan"
              style={{ left: `${x0}%`, top: `${y0}%`, width: `${w}%`, height: `${h}%`, opacity: show }}
            >
              <span className={cn("absolute top-0 whitespace-nowrap bg-ink px-2 py-1 text-caption text-paper", m.box[0] > 0.5 ? "right-0" : "left-0", m.box[1] > 0.1 && "-translate-y-full")}>
                <span className="mr-1.5 tabular-nums text-cyan">{n + 1}</span>
                {m.label}
              </span>
            </div>
          );
        })}
      </div>
      {caption ? <figcaption className="text-caption text-ink-3">{caption}</figcaption> : null}
    </figure>
  );
}

export function CaptureStory({
  shots,
  label,
  caption,
  sceneSide = "right",
  vhPerStep = 80,
  rail = false,
}: {
  rail?: boolean;
  shots: Shot[];
  label: string;
  caption?: ReactNode;
  sceneSide?: "left" | "right";
  vhPerStep?: number;
}) {
  const steps: StoryStep[] = shots.map(({ at, titre, texte }) => ({ at, titre, texte }));
  return (
    <ScrollStory
      label={label}
      steps={steps}
      sceneSide={sceneSide}
      vhPerStep={vhPerStep}
      scene={(p) => <CaptureScene progress={p} shots={shots} caption={caption} rail={rail} />}
    />
  );
}


