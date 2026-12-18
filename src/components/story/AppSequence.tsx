"use client";
/* eslint-disable @next/next/no-img-element -- images d'étape déjà déclinées en WebP 1600 px. */

import { useEffect, useRef, useState } from "react";
import {
  useIsNarrow,
  useReducedMotion,
  useScrollProgress,
} from "@/components/motion/useScrollProgress";
import { clamp, ease, segment } from "@/lib/motion";

export type SequenceStep = {
  /** Première image de l'étape dans la séquence à 25 images par seconde. */
  debut: number;
  titre: string;
  texte: string;
  /** Téléphone : zone de l'interface à cadrer, en fractions de l'image [x0, y0, x1, y1]. */
  cadrage: [number, number, number, number];
};

/**
 * Séquence applicative plein écran, pilotée image par image par le défilement.
 *
 * La vidéo n'est jamais « lue » : sa position est fixée à l'image qui correspond
 * à la progression du défilement (25 images par seconde de séquence réelle). Une
 * seule recherche à la fois ; si le défilement va plus vite que le décodage, la
 * dernière position demandée est appliquée dès que la précédente est servie.
 * Avant que la vidéo soit prête, et quand les animations sont réduites, l'image
 * fixe de l'étape en cours s'affiche.
 */
export function AppSequence({
  base,
  images,
  fps = 25,
  steps,
  label,
}: {
  /** Chemin sans suffixe : -1920.mp4, -1280.mp4 et les images etape-NN.webp du même dossier. */
  base: string;
  images: number;
  fps?: number;
  steps: SequenceStep[];
  label: string;
}) {
  const { ref, progress } = useScrollProgress<HTMLDivElement>("sticky");
  const narrow = useIsNarrow();
  const reduced = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const cible = useRef(0);
  const enCours = useRef(false);
  const [pret, setPret] = useState(false);

  // Entrée (6 premiers % du défilement) : la scène s'élargit jusqu'au plein écran. Puis la séquence.
  const entree = ease.out(segment(progress, 0, 0.06));
  const p = segment(progress, 0.06, 0.97);
  const image = Math.min(images - 1, Math.round(p * (images - 1)));
  const etape = steps.reduce((acc, s, i) => (image >= s.debut ? i : acc), 0);
  const s = steps[etape];
  const dossier = base.slice(0, base.lastIndexOf("/"));
  const fixe = `${dossier}/etape-${String(etape + 1).padStart(2, "0")}.webp`;

  // Recherche de l'image demandée, une à la fois.
  useEffect(() => {
    const v = video.current;
    if (!v || reduced) return;
    cible.current = image / fps + 0.5 / fps;
    if (enCours.current || v.readyState < 1) return;
    if (Math.abs(v.currentTime - cible.current) < 0.5 / fps) return;
    enCours.current = true;
    v.currentTime = cible.current;
  }, [image, fps, reduced]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const onSeeked = () => {
      enCours.current = false;
      setPret(true);
      if (Math.abs(v.currentTime - cible.current) > 0.5 / fps) {
        enCours.current = true;
        v.currentTime = cible.current;
      }
    };
    const onMeta = () => {
      v.currentTime = cible.current;
    };
    v.addEventListener("seeked", onSeeked);
    v.addEventListener("loadedmetadata", onMeta);
    return () => {
      v.removeEventListener("seeked", onSeeked);
      v.removeEventListener("loadedmetadata", onMeta);
    };
  }, [fps]);

  // Repère d'étapes : un clic amène le défilement au début de l'étape choisie.
  const aller = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    const pp = 0.06 + (steps[i].debut / (images - 1)) * 0.91 + 0.002;
    window.scrollTo({
      top: window.scrollY + r.top + pp * span,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  // Téléphone : la scène est plus haute que large ; on y place l'image entière de l'application à
  // l'échelle qui fait tenir la zone utile de l'étape (cadrage), centrée. Le zoom glisse d'une étape à l'autre.
  const c = s.cadrage;
  const r = 1.25; // hauteur / largeur de la scène sur téléphone
  const ar = 1032 / 1920;
  const wi = Math.min(1 / (c[2] - c[0]), r / ((c[3] - c[1]) * ar));
  const gauche = 0.5 - ((c[0] + c[2]) / 2) * wi;
  const haut = (r / 2 - ((c[1] + c[3]) / 2) * wi * ar) / r;
  const calque = narrow
    ? {
        width: `${wi * 100}%`,
        left: `${gauche * 100}%`,
        top: `${haut * 100}%`,
        aspectRatio: "1920 / 1032",
      }
    : { inset: 0 };

  const cartouche = (
    <div
      key={etape}
      className={
        narrow
          ? "seq-cartouche mx-4 mt-3 bg-ink p-4 text-paper"
          : "seq-cartouche absolute bottom-8 left-6 max-w-[24rem] bg-ink/88 p-5 text-paper backdrop-blur-sm"
      }
      aria-live="polite"
    >
      <p className="text-caption tabular-nums text-cyan">
        {String(etape + 1).padStart(2, "0")} /{" "}
        {String(steps.length).padStart(2, "0")}
      </p>
      <h3 className="mt-1 text-h4 font-normal">{s.titre}</h3>
      <p className="mt-2 text-small text-paper/80">{s.texte}</p>
    </div>
  );

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className="relative bg-[#e9ecef]"
      style={{ height: narrow ? "900vh" : "1400vh" }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        {/* Scène : sous l'en-tête, elle prend toute la largeur et s'agrandit à l'entrée. */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center pt-[var(--header-h)]">
          <div
            className="relative w-full overflow-hidden bg-[#f5f6f7] shadow-[0_30px_80px_-40px_rgba(19,23,27,0.45)]"
            style={{
              aspectRatio: narrow ? "4 / 5" : "1920 / 1032",
              maxHeight: "100%",
              ...(narrow
                ? {
                    maxHeight: "52svh",
                    width: "auto",
                    height: "52svh",
                    maxWidth: "100%",
                  }
                : {}),
              transform: `scale(${0.86 + 0.14 * entree})`,
              borderRadius: `${(1 - entree) * 14}px`,
            }}
          >
            <div
              className="absolute transition-[width,left,top] duration-700 ease-[var(--ease-out)]"
              style={calque}
            >
              {/* Image fixe de l'étape : visible avant la vidéo, et seule visible si les animations sont réduites. */}
              <img
                src={fixe}
                alt=""
                className="absolute inset-0 h-full w-full object-contain"
                style={{ opacity: reduced || !pret ? 1 : 0 }}
              />
              {reduced ? null : (
                <video
                  ref={video}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  aria-hidden
                  className="absolute inset-0 h-full w-full object-contain"
                  style={{ opacity: pret ? 1 : 0 }}
                  src={`${base}-${narrow ? 1280 : 1920}.mp4`}
                />
              )}
            </div>

            {narrow ? null : cartouche}
          </div>
        </div>

        {narrow ? cartouche : null}

        {/* Progression : une barre par étape, remplie au fil du défilement, cliquable. */}
        <nav
          aria-label="Étapes de la séquence"
          className={
            narrow
              ? "shell mb-16 flex shrink-0 items-center gap-1 py-2"
              : "shell flex shrink-0 items-center gap-1.5 py-3"
          }
        >
          {steps.map((st, i) => {
            const fin = steps[i + 1]?.debut ?? images;
            const rempli = clamp(
              (image - st.debut) / Math.max(1, fin - st.debut),
            );
            return (
              <button
                key={st.titre}
                type="button"
                onClick={() => aller(i)}
                aria-label={`Étape ${i + 1} : ${st.titre}`}
                aria-current={i === etape ? "step" : undefined}
                className="group h-6 flex-1"
                style={{ flexGrow: Math.max(1, (fin - st.debut) / 120) }}
              >
                <span className="relative block h-[3px] w-full overflow-hidden bg-ink/15 transition-[height] group-hover:h-[5px]">
                  <span
                    className="absolute inset-y-0 left-0 bg-ink"
                    style={{ width: `${rempli * 100}%` }}
                  />
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
