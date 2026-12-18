"use client";

import { useEffect, useRef, useState } from "react";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "./symbol-paths";

const KEY = "ic-boot-vu";

/**
 * Identité animée : à la première page de la session, le pictogramme se trace
 * (contour) puis se remplit, en moins d'une seconde, puis l'écran s'efface.
 * Jamais rejouée ensuite, jamais affichée si l'utilisateur réduit les animations.
 */
export function BootMark() {
  const [show, setShow] = useState(false);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {
      seen = true;
    }
    if (!reduced && !seen) {
      // Décalé d'une image pour ne pas bloquer le premier rendu.
      const id = requestAnimationFrame(() => setShow(true));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  useEffect(() => {
    if (!show || !pathRef.current) return;
    const len = Math.ceil(pathRef.current.getTotalLength());
    pathRef.current.style.setProperty("--len", String(len));
    pathRef.current.style.strokeDasharray = String(len);
    const t = window.setTimeout(() => setShow(false), 1250);
    return () => window.clearTimeout(t);
  }, [show]);

  if (!show) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] grid place-items-center bg-paper"
      style={{ animation: "boot-out 280ms var(--ease) 950ms forwards" }}
    >
      <svg viewBox={SYMBOL_VIEWBOX} className="h-16 w-16 text-cyan">
        {SYMBOL_PATHS.map((d, i) => (
          <path
            key={i}
            ref={i === 0 ? pathRef : undefined}
            d={d}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={3}
            style={{
              fillOpacity: 0,
              strokeDashoffset: "var(--len)",
              animation: "mark-stroke 620ms var(--ease) forwards, mark-fill 260ms var(--ease) 560ms forwards",
            }}
          />
        ))}
      </svg>
    </div>
  );
}
