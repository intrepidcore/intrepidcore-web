"use client";

import { useEffect, useState } from "react";
import { DURATION } from "@/lib/motion";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "./symbol-paths";

const KEY = "ic-boot-vu";

/**
 * Identité animée à la première page de la session : le pictogramme se trace
 * puis se remplit en 600 ms, puis l'écran s'efface. Jamais rejouée dans la
 * session, jamais affichée si l'utilisateur réduit les animations.
 */
export function BootMark() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = true;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {
      seen = true;
    }
    if (reduced || seen) return;
    const id = requestAnimationFrame(() => setShow(true));
    const t = window.setTimeout(() => setShow(false), DURATION.loader + 260);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] grid place-items-center bg-paper"
      style={{ animation: `boot-out 240ms var(--ease-out) ${DURATION.loader}ms forwards` }}
    >
      <svg viewBox={SYMBOL_VIEWBOX} className="h-16 w-16 text-cyan">
        {SYMBOL_PATHS.map((d, i) => (
          <path
            key={i}
            d={d}
            pathLength={1}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={6}
            style={{
              strokeDasharray: 1,
              fillOpacity: 0,
              animation: `loader-draw ${DURATION.loader}ms var(--ease-in-out) forwards`,
            }}
          />
        ))}
      </svg>
    </div>
  );
}
