import Link from "next/link";
import type { ReactNode } from "react";
import type { Contenu } from "@/lib/contenu";

/** Page de lecture commune aux études de cas et aux offres d'emploi : faits à gauche, texte à droite. */
export function FicheLongue({ retour, titre, resume, faits, contenu, action }: { retour: { href: string; nom: string }; titre: string; resume: string; faits: [string, string][]; contenu: Contenu; action?: ReactNode }) {
  return (
    <article className="shell grid-12 gap-y-10 pb-24 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
      <header className="col-span-12 lg:col-span-9">
        <Link href={retour.href} className="text-small text-ink-3 hover:text-cyan-ink">
          {retour.nom}
        </Link>
        <h1 className="mt-5 text-h1 font-light tracking-[-0.025em] text-balance">{titre}</h1>
        <p className="mt-6 max-w-[60ch] text-lede text-ink-2">{resume}</p>
      </header>
      <aside className="col-span-12 border-t border-ink pt-6 lg:col-span-3">
        <dl className="space-y-4 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          {faits.map(([k, v]) => (
            <div key={k}>
              <dt className="text-caption text-ink-3">{k}</dt>
              <dd className="text-small">{v}</dd>
            </div>
          ))}
          {action}
        </dl>
      </aside>
      <div className="article-body col-span-12 border-t border-ink pt-8 lg:col-span-7 lg:col-start-5" dangerouslySetInnerHTML={{ __html: contenu.html }} />
    </article>
  );
}
