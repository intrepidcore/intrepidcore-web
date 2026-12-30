import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page courte du compte : le titre à gauche, un seul geste à droite. */
export function PageGeste({ titre, chapo, children, pied }: { titre: string; chapo?: ReactNode; children: ReactNode; pied?: ReactNode }) {
  return (
    <section className="pb-24 pt-[calc(var(--header-h)+3rem)] md:pb-32 md:pt-[calc(var(--header-h)+6rem)]">
      <div className="shell grid-12 gap-y-10">
        <div className="col-span-12 lg:col-span-5">
          <h1 className="text-h1 font-light tracking-[-0.025em] text-balance">{titre}</h1>
          {chapo ? <div className="mt-6 max-w-[44ch] space-y-3 text-body text-ink-2">{chapo}</div> : null}
        </div>
        <div className="col-span-12 border-t border-ink pt-8 lg:col-span-5 lg:col-start-8">
          {children}
          {pied ? <div className="mt-8 space-y-2 border-t border-line pt-6 text-small text-ink-2">{pied}</div> : null}
        </div>
      </div>
    </section>
  );
}

/** Rubrique de l'espace : intitulé à gauche, contenu à droite, séparés par un filet. */
export function Rubrique({ id, titre, texte, children }: { id: string; titre: string; texte?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="shell">
      <div className="grid-12 gap-y-6 border-t border-line-strong py-12 md:py-16">
        <div className="col-span-12 lg:col-span-4">
          <h2 className="text-h3 font-light tracking-[-0.015em]">{titre}</h2>
          {texte ? <p className="mt-3 max-w-[36ch] text-small text-ink-2">{texte}</p> : null}
        </div>
        <div className="col-span-12 lg:col-span-7 lg:col-start-6">{children}</div>
      </div>
    </section>
  );
}

/** Ligne qui s'ouvre : l'état se lit fermé, le geste apparaît à la demande. */
export function Ligne({ titre, valeur, geste, children, className }: { titre: ReactNode; valeur?: ReactNode; geste?: string; children?: ReactNode; className?: string }) {
  const tete = (
    <>
      <span className="min-w-0">
        <span className="block text-body text-ink">{titre}</span>
        {valeur ? <span className="mt-0.5 block text-small text-ink-2">{valeur}</span> : null}
      </span>
      {geste ? <span className="shrink-0 text-small text-cyan-ink underline-offset-4 group-hover:underline">{geste}</span> : null}
    </>
  );
  const cls = "flex items-baseline justify-between gap-6 py-4";
  return (
    <li className={cn("border-b border-line first:border-t", className)}>
      {children ? (
        <details>
          <summary className={cn(cls, "group cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>{tete}</summary>
          <div className="pb-6 pt-2">{children}</div>
        </details>
      ) : (
        <div className={cls}>{tete}</div>
      )}
    </li>
  );
}

export function BoutonGoogle({ suite = "", relier = false, children }: { suite?: string; relier?: boolean; children: ReactNode }) {
  const args = new URLSearchParams({ ...(suite ? { suite } : {}), ...(relier ? { relier: "1" } : {}) }).toString();
  return (
    // Navigation complète, hors du routeur : la page suivante est chez Google.
    <a href={`/compte/google${args ? `?${args}` : ""}`} data-hors-routeur rel="nofollow" className="inline-flex h-12 w-full items-center justify-center gap-3 border border-line-strong px-6 text-small text-ink transition-colors hover:border-ink">
      <svg aria-hidden viewBox="0 0 48 48" className="h-5 w-5">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9A24 24 0 0 0 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9a11 11 0 0 1-4.8 7.2l7.7 6c4.5-4.2 7.2-10.4 7.2-17.6z" />
        <path fill="#FBBC05" d="M10.5 28.6a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z" />
        <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" />
      </svg>
      {children}
    </a>
  );
}
export const Ou = () => (
  <p className="my-6 flex items-center gap-4 text-caption text-ink-3">
    <span className="h-px flex-1 bg-line" />
    ou
    <span className="h-px flex-1 bg-line" />
  </p>
);
