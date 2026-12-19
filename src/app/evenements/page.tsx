import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, PageIntro } from "@/components/ui/primitives";
import { NOM_PRODUIT } from "@/lib/produits";
import { formatDate } from "@/lib/publications";
import { EVENEMENTS } from "@/lib/rubriques-futures";

export const metadata: Metadata = {
  title: "Événements",
  description: "Démonstrations, sessions pédagogiques et webinaires d'IntrepidCore.",
  alternates: { canonical: "/evenements" },
};

/** Fermée tant qu'aucune session n'est programmée (src/content/evenements). */
export default function EvenementsPage() {
  if (!EVENEMENTS.length) notFound();
  return (
    <>
      <PageIntro title="Se rencontrer et apprendre ensemble" lede="Démonstrations, sessions pédagogiques et présentations de versions." />
      <section className="py-16 md:py-24">
        <ol className="shell">
          {EVENEMENTS.map((e) => (
            <li key={e.slug} id={e.slug} className="grid-12 gap-y-5 border-t border-ink py-10">
              <div className="col-span-12 lg:col-span-3">
                <time dateTime={e.date} className="text-h4 font-light">
                  {formatDate(e.date)}
                </time>
                <p className="mt-1 text-small text-ink-2">{e.heure}</p>
                <p className="text-small text-ink-3">
                  {e.format}, {NOM_PRODUIT[e.produit]}
                </p>
              </div>
              <div className="col-span-12 lg:col-span-7 lg:col-start-5">
                <h2 className="text-h3 font-light tracking-[-0.015em]">{e.titre}</h2>
                <p className="mt-2 text-body text-ink-2">{e.resume}</p>
                <div className="article-body mt-6" dangerouslySetInnerHTML={{ __html: e.contenu.html }} />
                <ButtonLink href={e.inscription} className="mt-8">
                  S&apos;inscrire
                </ButtonLink>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
