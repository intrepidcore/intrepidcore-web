import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulairePartenariat } from "@/components/partenaires/FormulairePartenariat";
import { PageIntro, TextLink } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Devenir partenaire",
  description:
    "Proposez une collaboration à IntrepidCore : enseignement, bureaux d'études, recherche, institutions, technologie, formation ou distribution.",
  alternates: { canonical: "/partenaires/devenir-partenaire" },
  openGraph: { images: [{ url: "/og/partenaires.png", width: 1200, height: 630, alt: "Devenir partenaire d'IntrepidCore" }] },
};

const SUITE = [
  ["Votre proposition est enregistrée", "Vous recevez une référence à l'écran, à citer dans nos échanges."],
  ["L'équipe la lit", "Les fondateurs regardent l'objet, les moyens de chacun et ce qui pourrait bloquer."],
  ["Nous vous répondons", "Par courriel : une question, un rendez-vous, ou un refus motivé."],
  ["Un accord écrit", "Objet, durée, engagements et règles de publication, avant tout travail commun et toute annonce."],
];

export default function DevenirPartenairePage() {
  return (
    <>
      <PageIntro
        title="Développons de nouvelles possibilités ensemble"
        lede="Dites-nous ce que vous voulez construire. Une idée précise, même modeste, vaut mieux qu'une intention générale."
      />
      <section className="py-14 md:py-20">
        <div className="shell grid-12 gap-y-16">
          <div className="col-span-12 lg:order-2 lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <h2 className="text-h4 font-normal">Ce qui se passe ensuite</h2>
              <ol className="mt-5 border-l border-line-strong">
                {SUITE.map(([t, d], i) => (
                  <li key={t} className="relative pb-7 pl-6 last:pb-0">
                    <span aria-hidden className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 ${i === 0 ? "bg-cyan" : "border border-ink-3 bg-paper"}`} />
                    <p className="text-body text-ink">{t}</p>
                    <p className="mt-1 text-small text-ink-2">{d}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-10 border-t border-line pt-6">
                <p className="text-small text-ink-2">Pour essayer LCPI ou poser une question, ce formulaire n&apos;est pas le bon endroit.</p>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                  <TextLink href="/contact">Page Contact</TextLink>
                  <TextLink href="/documentation">Aide et documentation</TextLink>
                </div>
              </div>
            </div>
          </div>
          <div className="col-span-12 lg:order-1 lg:col-span-7">
            <Suspense fallback={<p className="text-body text-ink-2">Chargement du formulaire…</p>}>
              <FormulairePartenariat />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
