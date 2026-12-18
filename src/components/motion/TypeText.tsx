"use client";

import { useEffect, useRef, useState } from "react";
import { TYPE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Effet de frappe, réservé aux noms de produits et à quelques intitulés courts.
 * Chaque caractère monte de 20 % de la ligne en apparaissant, dans l'ordre,
 * avec un écart constant qui se resserre pour les textes longs.
 * Le texte reste lisible sans JavaScript et pour les lecteurs d'écran.
 */
export function TypeText({ text, className, as: Tag = "span" }: { text: string; className?: string; as?: "span" | "h1" | "h2" | "h3" }) {
  const ref = useRef<HTMLElement>(null);
  // « static » : rendu serveur. La feuille de style cache déjà les caractères
  // (sauf animations réduites ou sans JavaScript), si bien qu'un titre visible
  // au chargement ne clignote pas avant de se taper.
  const [state, setState] = useState<"static" | "armed" | "play" | "still">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let id = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      id = requestAnimationFrame(() => setState("still"));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          // Deux images : l'état armé est peint avant que les transitions partent.
          id = requestAnimationFrame(() => (id = requestAnimationFrame(() => setState("play"))));
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    id = requestAnimationFrame(() => {
      setState("armed");
      io.observe(el);
    });
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
    };
  }, []);

  const chars = Array.from(text);
  const stagger = Math.min(TYPE.stagger, (TYPE.maxTotal - TYPE.charDuration) / Math.max(1, chars.length - 1));

  return (
    <Tag ref={ref as never} data-typetext={state} className={cn("inline-block", className)}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block whitespace-pre"
          style={
            state === "static" || state === "still"
              ? undefined
              : {
                  opacity: state === "play" ? 1 : 0,
                  transform: state === "play" ? "none" : "translateY(20%)",
                  transition: `opacity ${TYPE.charDuration}ms var(--ease-out) ${Math.round(i * stagger)}ms, transform ${TYPE.charDuration}ms var(--ease-out) ${Math.round(i * stagger)}ms`,
                }
          }
        >
          {c}
        </span>
      ))}
    </Tag>
  );
}
