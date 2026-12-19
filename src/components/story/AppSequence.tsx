"use client";
/* eslint-disable @next/next/no-img-element -- images d'étape déjà déclinées en WebP 1600 px. */

import { useEffect, useMemo, useRef, useState } from "react";
import { preload } from "react-dom";
import {
  useIsNarrow,
  useReducedMotion,
  useScrollProgress,
} from "@/components/motion/useScrollProgress";
import { clamp, ease, segment } from "@/lib/motion";

export type SequenceStep = {
  /** Première image de l'étape dans la séquence à 25 images par seconde. */
  debut: number;
  /** Vue la plus parlante de l'étape : elle figure sur la planche d'aperçus et se charge en premier. */
  repere: number;
  titre: string;
  texte: string;
  /** Téléphone : zone de l'interface à cadrer, en fractions de l'image [x0, y0, x1, y1]. */
  cadrage: [number, number, number, number];
};

/** Téléchargements simultanés : peu, pour que la vue attendue ne partage pas une connexion lente. */
const CHARGEMENTS = 3;
/** En dessous, la vidéo arriverait trop tard et coûterait des données pour rien (Mbit/s). */
const DEBIT_VIDEO = 4;
const DEBIT_GRANDE_VIDEO = 12;

/** Vrai dès que la séquence approche de l'écran : rien ne se télécharge avant. */
function useProche(ref: React.RefObject<HTMLElement | null>) {
  const [proche, setProche] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setProche(true),
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return proche;
}

/**
 * Vues fixes de la séquence, téléchargées par petits groupes : la vue de la
 * position actuelle, puis la vue repère de chaque étape, puis les autres, de la plus
 * proche à la plus lointaine. Tant que la séquence est loin de l'écran, seuls
 * les repères se préparent. Le débit observé décide ensuite de la vidéo.
 */
function useVues(
  dossier: string,
  vues: number[],
  reperes: number[],
  image: number,
  proche: boolean,
  actif: boolean,
) {
  const [recues, setRecues] = useState<ReadonlySet<number>>(new Set());
  /** Débit observé en Mbit/s, connu une fois toutes les vues reçues. */
  const [debit, setDebit] = useState<number | null>(null);
  const position = useRef(image);
  const proximite = useRef(proche);
  const relancer = useRef<() => void>(() => {});

  useEffect(() => {
    position.current = image;
  }, [image]);
  useEffect(() => {
    proximite.current = proche;
    if (proche) relancer.current();
  }, [proche]);

  useEffect(() => {
    if (!actif) return;
    let arrete = false;
    let enVol = 0;
    const attente = new Set(vues);
    const essais = new Map<number, number>();
    const occupation = { debut: 0, total: 0 };

    const rang = (v: number) => {
      const p = position.current;
      const actuelle = vues.filter((x) => x <= p).at(-1) ?? vues[0];
      if (proximite.current && v === actuelle) return -1;
      return Math.abs(v - p) + (reperes.includes(v) ? 0 : 1e6);
    };
    const terminer = () => {
      enVol--;
      if (!enVol) occupation.total += performance.now() - occupation.debut;
    };
    const suivante = () => {
      if (arrete) return;
      if (!attente.size && !enVol) {
        // Poids réel transmis ; nul si tout vient du cache, et la vidéo peut alors se charger.
        const octets = (
          performance.getEntriesByType(
            "resource",
          ) as PerformanceResourceTiming[]
        )
          .filter((e) => e.name.includes(`${dossier}/vues/`))
          .reduce((t, e) => t + e.transferSize, 0);
        setDebit(octets ? (octets * 8) / (occupation.total * 1000) : 100);
        return;
      }
      while (enVol < CHARGEMENTS) {
        const choix = [...attente].filter(
          (v) => proximite.current || reperes.includes(v),
        );
        if (!choix.length) return;
        const v = choix.reduce((a, b) => (rang(b) < rang(a) ? b : a));
        attente.delete(v);
        if (!enVol) occupation.debut = performance.now();
        enVol++;
        const im = new Image();
        im.onload = () => {
          terminer();
          if (!arrete) setRecues((r) => new Set(r).add(v));
          suivante();
        };
        im.onerror = () => {
          terminer();
          const n = (essais.get(v) ?? 0) + 1;
          essais.set(v, n);
          // Une coupure brève ne doit pas laisser un trou : trois essais, avec un délai.
          if (n < 3) {
            window.setTimeout(() => {
              attente.add(v);
              suivante();
            }, 1500 * n);
          } else suivante();
        };
        im.src = adresseVue(dossier, v);
      }
    };
    relancer.current = suivante;

    // Après le reste de la page : la séquence ne retarde jamais l'ouverture.
    const commencer = () => suivante();
    if (document.readyState === "complete" || proximite.current) commencer();
    else window.addEventListener("load", commencer, { once: true });
    return () => {
      arrete = true;
      relancer.current = () => {};
      window.removeEventListener("load", commencer);
    };
  }, [actif, dossier, vues, reperes]);

  return { recues, debit };
}

const adresseVue = (dossier: string, v: number) =>
  `${dossier}/vues/${String(v).padStart(4, "0")}.webp`;

/**
 * La vidéo, reçue en entier avant d'être montrée : elle peut alors se placer
 * sur n'importe quelle image sans attendre le réseau. Elle ne se télécharge
 * qu'après les vues fixes, et seulement si leur débit a montré que la connexion
 * le permet : en dessous, les vues fixes suffisent et les données sont épargnées.
 */
function useVideoEntiere(base: string, narrow: boolean, debit: number | null) {
  const [adresse, setAdresse] = useState<string | null>(null);
  useEffect(() => {
    if (debit === null || debit < DEBIT_VIDEO) return;
    // Le débit annoncé par le navigateur est trop approximatif : seul compte celui mesuré sur les vues.
    const reseau = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (reseau?.saveData) return;
    const petite =
      narrow ||
      window.innerWidth * window.devicePixelRatio < 1500 ||
      debit < DEBIT_GRANDE_VIDEO;
    const arret = new AbortController();
    let url: string | null = null;
    fetch(`${base}-${petite ? 1280 : 1920}.mp4`, { signal: arret.signal })
      .then((r) =>
        r.ok ? r.blob() : Promise.reject(new Error(String(r.status))),
      )
      .then((b) => {
        url = URL.createObjectURL(b);
        setAdresse(url);
      })
      // Sans vidéo, les vues fixes continuent de suivre le défilement.
      .catch(() => {});
    return () => {
      arret.abort();
      setAdresse(null);
      if (url) URL.revokeObjectURL(url);
    };
  }, [base, narrow, debit]);
  return adresse;
}

/**
 * Séquence applicative plein écran, pilotée par le défilement.
 *
 * Trois couches, de la plus légère à la plus lourde. Un aperçu par étape, reçu
 * dès l'ouverture de la page. Des vues fixes nettes, une toutes les trois
 * secondes de séquence : l'image affichée appartient toujours à l'étape décrite,
 * même sur une connexion lente. Enfin, si le débit le permet et une fois reçue en
 * entier, la vidéo prend le relais image par image. Elle n'est jamais « lue » : sa position suit le défilement, une seule
 * recherche à la fois. Animations réduites : une image par étape.
 */
export function AppSequence({
  base,
  images,
  vues,
  fps = 25,
  steps,
  label,
}: {
  /** Chemin sans suffixe : -1920.mp4, -1280.mp4, les images etape-NN.webp et le dossier vues/ à côté. */
  base: string;
  images: number;
  /** Numéros des images disponibles en vues fixes, dans l'ordre croissant. */
  vues: number[];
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
  // Adresse de la vidéo dont une image a déjà été affichée : elle seule peut recouvrir les vues fixes.
  const [pret, setPret] = useState<string | null>(null);

  // Entrée (6 premiers % du défilement) : la scène s'élargit jusqu'au plein écran. Puis la séquence.
  const entree = ease.out(segment(progress, 0, 0.06));
  const p = segment(progress, 0.06, 0.97);
  const image = Math.min(images - 1, Math.round(p * (images - 1)));
  const etape = steps.reduce((acc, s, i) => (image >= s.debut ? i : acc), 0);
  const s = steps[etape];
  const dossier = base.slice(0, base.lastIndexOf("/"));
  const fixe = `${dossier}/etape-${String(etape + 1).padStart(2, "0")}.webp`;

  const reperes = useMemo(() => steps.map((x) => x.repere), [steps]);
  const proche = useProche(ref);
  const { recues, debit } = useVues(
    dossier,
    vues,
    reperes,
    image,
    proche,
    !reduced,
  );
  const adresseVideo = useVideoEntiere(base, narrow, reduced ? null : debit);

  // La vue reçue la plus proche de la position, sans jamais sortir de l'étape en cours.
  const finEtape = steps[etape + 1]?.debut ?? images;
  const dansEtape = vues.filter(
    (v) => v >= s.debut && v < finEtape && recues.has(v),
  );
  const vue = dansEtape.length
    ? dansEtape.reduce((a, b) =>
        Math.abs(b - image) < Math.abs(a - image) ? b : a,
      )
    : undefined;
  const montree = reduced
    ? fixe
    : vue === undefined
      ? null
      : adresseVue(dossier, vue);
  // Dix aperçus dans un seul fichier léger, demandé dès l'ouverture de la page : jamais de cadre vide.
  const apercus = `${dossier}/apercus.webp`;
  preload(apercus, { as: "image" });

  // Recherche de l'image demandée, une à la fois.
  useEffect(() => {
    // La position se retient même avant l'arrivée de la vidéo : elle s'ouvrira à la bonne image.
    cible.current = image / fps + 0.5 / fps;
    const v = video.current;
    if (!v || reduced) return;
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
      setPret(adresseVideo);
      if (Math.abs(v.currentTime - cible.current) > 0.5 / fps) {
        enCours.current = true;
        v.currentTime = cible.current;
      }
    };
    const onMeta = () => {
      enCours.current = true;
      v.currentTime = cible.current;
    };
    enCours.current = false;
    v.addEventListener("seeked", onSeeked);
    v.addEventListener("loadedmetadata", onMeta);
    return () => {
      v.removeEventListener("seeked", onSeeked);
      v.removeEventListener("loadedmetadata", onMeta);
    };
  }, [fps, adresseVideo]);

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
              {/* Aperçu de l'étape (planche de deux colonnes sur cinq rangs), puis la vue nette dès qu'elle est reçue. */}
              <div
                aria-hidden
                className="absolute left-0 top-1/2 w-full -translate-y-1/2"
                style={{
                  aspectRatio: "1920 / 1032",
                  backgroundImage: `url(${apercus})`,
                  backgroundSize: "200% 500%",
                  backgroundPosition: `${(etape % 2) * 100}% ${Math.floor(etape / 2) * 25}%`,
                }}
              />
              {montree ? (
                <img
                  key={etape}
                  src={montree}
                  alt=""
                  className="absolute inset-0 h-full w-full object-contain"
                />
              ) : null}
              {reduced || !adresseVideo ? null : (
                <video
                  ref={video}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  aria-hidden
                  className="absolute inset-0 h-full w-full object-contain"
                  style={{ opacity: pret === adresseVideo ? 1 : 0 }}
                  src={adresseVideo}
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
