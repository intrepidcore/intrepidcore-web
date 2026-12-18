import Image from "next/image";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "./symbol-paths";

/** Logo complet adopté le 7 décembre 2026 (fichiers vectorisés, sans police). */
export function Logo({ tone = "clair", className = "" }: { tone?: "clair" | "sombre"; className?: string }) {
  return (
    <Image
      src={tone === "clair" ? "/brand/logo_complet_clair.svg" : "/brand/logo_complet_sombre.svg"}
      alt="intrepidcore"
      width={1524}
      height={268}
      priority
      className={className}
    />
  );
}

/** Pictogramme seul, en SVG en ligne, pour l'animation et les petits formats. */
export function Symbol({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox={SYMBOL_VIEWBOX} className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      {SYMBOL_PATHS.map((d, i) => (
        <path key={i} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}
