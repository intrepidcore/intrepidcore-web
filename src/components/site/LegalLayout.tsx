import Link from "next/link";
import type { ReactNode } from "react";
import { PageIntro } from "@/components/ui/primitives";

export type LegalSection = { id: string; titre: string; contenu: ReactNode };

/**
 * Gabarit des pages d'information : sommaire fixe, sections numérotées,
 * et encadré des éléments encore à valider (jamais remplis par une invention).
 */
export function LegalLayout({
  titre,
  chapo,
  majLe,
  sections,
  aValider,
}: {
  titre: string;
  chapo: string;
  majLe: string;
  sections: LegalSection[];
  aValider?: string[];
}) {
  return (
    <>
      <PageIntro title={titre} lede={chapo} kicker={`Dernière mise à jour : ${majLe}`} />
      <div className="shell grid-12 gap-y-10 py-14 md:py-20">
        <nav aria-label="Sommaire" className="col-span-12 lg:col-span-3">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <p className="text-small text-ink-3">Sommaire</p>
            <ol className="mt-4 space-y-2 border-l border-line pl-4">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-small text-ink-2 hover:text-ink">
                    {i + 1}. {s.titre}
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-small text-ink-3">Autres informations</p>
            <ul className="mt-3 space-y-2 text-small">
              <li>
                <Link className="text-cyan-ink underline underline-offset-4" href="/mentions-legales">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link className="text-cyan-ink underline underline-offset-4" href="/politique-confidentialite">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link className="text-cyan-ink underline underline-offset-4" href="/politique-cookies">
                  Cookies
                </Link>
              </li>
            </ul>
          </div>
        </nav>
        <div className="col-span-12 lg:col-span-7 lg:col-start-5">
          {aValider?.length ? (
            <aside className="mb-12 border border-line-strong bg-paper-2 p-6" aria-label="Éléments à valider">
              <h2 className="text-h4 font-normal">Éléments à compléter avant la mise en ligne</h2>
              <p className="mt-2 text-small text-ink-2">
                Ces informations ne sont pas encore disponibles. Elles ne sont pas remplacées par des valeurs supposées.
              </p>
              <ul className="mt-4 space-y-2 text-small">
                {aValider.map((v) => (
                  <li key={v} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 border border-ink-2" />
                    {v}
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
          <div className="space-y-14">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="border-t border-line pt-6">
                <h2 className="text-h3 font-light tracking-[-0.015em]">
                  <span className="mr-3 text-ink-3 tabular-nums">{i + 1}.</span>
                  {s.titre}
                </h2>
                <div className="mt-5 space-y-4 text-body text-ink-2 [&_a]:text-cyan-ink [&_a]:underline [&_a]:underline-offset-4 [&_strong]:font-medium [&_strong]:text-ink">
                  {s.contenu}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
