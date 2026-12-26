"use client";

import { useEffect, useRef, useState } from "react";
import { TYPE } from "@/lib/motion";
import { quandDecouvert } from "@/lib/rideau";
import { cn } from "@/lib/utils";

/**
 * Effet de frappe, réservé aux noms de produits et à quelques titres choisis.
 * Les caractères apparaissent dans l'ordre, à une cadence lisible, derrière un
 * curseur de saisie qui s'efface à la fin. Les mots restent entiers au retour à
 * la ligne. Le texte reste lisible sans JavaScript et pour les lecteurs d'écran.
 * Le titre n'est écrit qu'une fois dans la page : les caractères animés sont
 * dessinés par la feuille de style, sinon les moteurs de recherche le lisent deux fois.
 *
 * - cadence « nom » : lente, pour un nom court qui doit se voir taper ;
 * - cadence « titre » : plus serrée, plafonnée, pour une phrase.
 * - rejouerAuSurvol : la frappe recommence quand le pointeur ou le focus entre
 *   dans l'ancêtre marqué data-rejouer (une carte, une rangée).
 */
export function TypeText({
  text,
  className,
  as: Tag = "span",
  cadence = "nom",
  rejouerAuSurvol = false,
  id: idTitre,
}: {
  text: string;
  className?: string;
  as?: "span" | "h1" | "h2" | "h3";
  cadence?: "nom" | "titre";
  rejouerAuSurvol?: boolean;
  /** Identifiant du titre, quand une section s'y réfère par aria-labelledby. */
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  // « static » : rendu serveur. La feuille de style cache déjà les caractères
  // (sauf animations réduites ou sans JavaScript), si bien qu'un titre visible
  // au chargement ne clignote pas avant de se taper.
  const [state, setState] = useState<"static" | "armed" | "play" | "still">("static");
  const [tour, setTour] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let id = 0;
    let annuler = () => {};
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      id = requestAnimationFrame(() => setState("still"));
      return () => cancelAnimationFrame(id);
    }
    const jouer = () => {
      // Deux images : l'état armé est peint avant que les transitions partent.
      id = requestAnimationFrame(() => (id = requestAnimationFrame(() => setState("play"))));
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          // Sous l'écran du pictogramme, la frappe serait perdue : elle attend que la page soit découverte.
          annuler = quandDecouvert(jouer);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    id = requestAnimationFrame(() => {
      setState("armed");
      io.observe(el);
    });
    const hote = rejouerAuSurvol ? el.closest("[data-rejouer]") : null;
    const rejouer = () => {
      cancelAnimationFrame(id);
      setState("armed");
      setTour((t) => t + 1);
      jouer();
    };
    hote?.addEventListener("pointerenter", rejouer);
    hote?.addEventListener("focusin", rejouer);
    return () => {
      cancelAnimationFrame(id);
      annuler();
      io.disconnect();
      hote?.removeEventListener("pointerenter", rejouer);
      hote?.removeEventListener("focusin", rejouer);
    };
  }, [rejouerAuSurvol]);

  const reglage = cadence === "titre" ? TYPE.titre : TYPE.nom;
  const nb = Array.from(text).length;
  const stagger = Math.min(reglage.stagger, (reglage.maxTotal - reglage.charDuration) / Math.max(1, nb - 1));
  const anime = state !== "static" && state !== "still";

  // Mots entiers : chaque mot est un bloc insécable, les espaces restent des points de coupure.
  const mots: { m: string; debut: number }[] = [];
  text.split(/(\s+)/).reduce((debut, m) => {
    mots.push({ m, debut });
    return debut + Array.from(m).length;
  }, 0);

  return (
    <Tag ref={ref as never} id={idTitre} data-typetext={state} className={cn("inline-block", className)}>
      <span className="sr-only">{text}</span>
      {mots.map(({ m, debut }, k) => {
        if (/^\s+$/.test(m)) {
          return <span key={`e${k}`} aria-hidden>{m}</span>;
        }
        return (
          <span key={`m${k}-${tour}`} aria-hidden className="inline-block whitespace-nowrap">
            {Array.from(m).map((c, j) => {
              const n = debut + j;
              return (
                <span
                  key={n}
                  data-c={c}
                  data-dernier={n === nb - 1 ? "" : undefined}
                  className="inline-block"
                  style={
                    anime
                      ? {
                          ["--d" as string]: `${Math.round(n * stagger)}ms`,
                          ["--s" as string]: `${Math.round(Math.max(stagger, 60))}ms`,
                          opacity: state === "play" ? 1 : 0,
                          transform: state === "play" ? "none" : "translateY(20%)",
                          transition: `opacity ${reglage.charDuration}ms var(--ease-out) ${Math.round(n * stagger)}ms, transform ${reglage.charDuration}ms var(--ease-out) ${Math.round(n * stagger)}ms`,
                        }
                      : undefined
                  }
                />
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
