import type { Metadata } from "next";
import { CentreAide } from "@/components/recherche/CentreAide";
import { ButtonLink } from "@/components/ui/primitives";
import { FICHES, INDEX_DOCUMENTATION, RUBRIQUES } from "@/lib/documentation";
import { formatDate } from "@/lib/publications";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aide et documentation",
  description: "Installer LCPI, créer un projet, lancer un calcul, enregistrer une licence, résoudre une erreur et contrôler un document scellé ICES.",
  alternates: { canonical: "/documentation" },
  openGraph: { images: [{ url: "/og/documentation.png", width: 1200, height: 630, alt: "Aide et documentation d'IntrepidCore" }] },
};

export default function DocumentationPage() {
  return (
    <>
      {/* Ouverture courte : on vient ici chercher une réponse, pas lire une présentation. */}
      <section className="bg-paper-2 pb-12 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+4.5rem)]">
        <div className="shell grid-12 items-end gap-y-5">
          <h1 data-reveal="title" className="col-span-12 text-h1 font-light tracking-[-0.025em] lg:col-span-7">
            Aide et documentation
          </h1>
          <p className="col-span-12 text-body text-ink-2 lg:col-span-4 lg:col-start-9">
            Les noms des menus et des boutons viennent du logiciel de la bêta. Ce qui n&apos;est pas encore écrit est signalé comme tel.
          </p>
        </div>
      </section>
      <section className="py-12 md:py-16">
        <div className="shell">
          <CentreAide index={INDEX_DOCUMENTATION} rubriques={RUBRIQUES.map((r) => ({ ...r }))} maj={formatDate(FICHES.map((f) => f.maj).sort().at(-1)!)} />
        </div>
      </section>
      <section className="border-t border-line py-14 md:py-20">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 md:col-span-6 lg:col-span-5">
            <h2 className="text-h3 font-light tracking-[-0.015em]">Vous préférez apprendre pas à pas ?</h2>
            <p className="mt-3 max-w-[46ch] text-body text-ink-2">La documentation répond à une question. IntrepidCore University vous accompagne du début à la fin d&apos;une manipulation.</p>
            <ButtonLink href="/university" variant="line" className="mt-6">
              Ouvrir IntrepidCore University
            </ButtonLink>
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-8">
            <h2 className="text-h3 font-light tracking-[-0.015em]">Télécharger</h2>
            <p className="mt-3 max-w-[46ch] text-body text-ink-2">
              LCPI se télécharge depuis l&apos;espace personnel des testeurs retenus. Le vérificateur ICES est en accès libre.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={EXTERNAL.icesRepo} variant="line" external>
                Vérificateur ICES
              </ButtonLink>
              <ButtonLink href={EXTERNAL.beta} variant="line" external>
                Candidater à la bêta
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
