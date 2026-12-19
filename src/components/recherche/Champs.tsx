"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** Champ de recherche commun à la documentation et à IntrepidCore Academy. La touche « / » y place le curseur. */
export function ChampRecherche({ valeur, onChange, label, exemple, id, className }: { valeur: string; onChange: (v: string) => void; label: string; exemple: string; id: string; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test(cible.tagName) || cible.isContentEditable) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div role="search" className={className}>
      <label htmlFor={id} className="text-small text-ink-2">
        {label}
      </label>
      <div className="relative mt-2">
        <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="M13 13l5 5" />
        </svg>
        <input
          ref={ref}
          id={id}
          type="search"
          value={valeur}
          onChange={(e) => onChange(e.target.value)}
          placeholder={exemple}
          autoComplete="off"
          className="h-14 w-full border border-ink bg-paper pl-12 pr-4 text-body placeholder:text-ink-3"
        />
      </div>
    </div>
  );
}

/** Groupe de filtres à choix unique. Chaque bouton dit combien de résultats il donne. */
export function Filtres<T extends string>({ label, options, valeur, onChange }: { label: string; options: { id: T | null; nom: string; nombre: number }[]; valeur: T | null; onChange: (v: T | null) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id ?? "tout"}
          type="button"
          aria-pressed={valeur === o.id}
          disabled={o.nombre === 0 && valeur !== o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "h-10 border px-4 text-small transition-colors disabled:cursor-default disabled:text-ink-3",
            valeur === o.id ? "border-ink bg-ink text-paper" : "border-line-strong text-ink-2 enabled:hover:border-ink enabled:hover:text-ink",
          )}
        >
          {o.nom} <span className="tabular-nums opacity-70">({o.nombre})</span>
        </button>
      ))}
    </div>
  );
}
