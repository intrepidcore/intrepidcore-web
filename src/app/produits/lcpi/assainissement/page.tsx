import type { Metadata } from "next";
import { GuidesDuModule } from "@/components/guides/GuidesDuModule";
import { ModuleIntro } from "@/components/modules/ModuleIntro";
import { DrainageStory } from "@/components/story/DomainStories";
import { CtaBlocks, Screen, SectionHead } from "@/components/ui/primitives";
import { EXTERNAL } from "@/lib/site";
import { MANNING_N } from "@/lib/drainage";
import { fr } from "@/lib/demo-calc";

export const metadata: Metadata = {
  title: "LCPI, logiciel d'assainissement gravitaire",
  description:
    "Module Assainissement de LCPI, expérimental : réseaux d'eaux usées gravitaires sur un modèle de type SWMM, et anatomie d'un réseau pluvial urbain.",
  alternates: { canonical: "/produits/lcpi/assainissement" },
  openGraph: { images: [{ url: "/lcpi/assainissement/ouverture-1600.webp", width: 1600, height: 900, alt: "LCPI Assainissement" }] },
};

export default function AssainissementPage() {
  return (
    <>
      <ModuleIntro slug="assainissement">
        <p>Modéliser des réseaux gravitaires, de la surface qui ruisselle jusqu&apos;aux ouvrages enterrés qui retiennent et restituent l&apos;eau.</p>
      </ModuleIntro>

      <section className="pt-16 md:pt-24" aria-labelledby="titre-anatomie">
        <div className="shell">
          <SectionHead title="Anatomie d'un réseau pluvial urbain" id="titre-anatomie">
            <p>
              De la ville au cœur des ouvrages : la caméra descend sous la chaussée, entre dans un regard, suit le collecteur jusqu&apos;à
              l&apos;ouvrage de régulation, puis compare deux scénarios soumis au même orage.
            </p>
          </SectionHead>
        </div>
        <DrainageStory />
        <div className="shell mt-4 grid-12 gap-y-3 text-caption text-ink-3">
          <p className="col-span-12 lg:col-span-6">
            Cas d&apos;étude calculé par IntrepidCore, pas un réseau existant : la géométrie du quartier et les profondeurs sont illustratives.
            Hydrogramme de projet triangulaire, pointe de 1,2 m³/s à 30 minutes, réparti à 75 % et 25 % entre les deux sous-bassins.
          </p>
          <p className="col-span-12 lg:col-span-6">
            Écoulement uniforme de Manning-Strickler, coefficient n = {fr(MANNING_N, 3)}. Laminage du bassin de 1 500 m² par bilan de volume au
            pas de 10 secondes. Débordement du scénario A estimé pour un regard de 2,5 m au-dessus de la conduite. Ce récit illustre des principes
            de calcul ; il ne décrit pas une fonction qualifiée du module.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-28" aria-labelledby="titre-module-assainissement">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-5">
            <h2 id="titre-module-assainissement" data-reveal="title" className="text-h2 font-light tracking-[-0.02em] text-ink text-balance">
              Ce que fait le module aujourd&apos;hui
            </h2>
            <p>
              Le module modélise des réseaux d&apos;eaux usées gravitaires sur un modèle de type SWMM, avec un assistant dédié qui crée le projet.
            </p>
            <p className="border-l-2 border-line-strong pl-4 text-small">
              Il est marqué expérimental dans l&apos;application. Nous n&apos;avons encore publié aucune mesure de qualification pour ce module :
              il entre dans la bêta comme tel.
            </p>
          </div>
          <div className="col-span-12 lg:col-span-7">
            <Screen
              src="/lcpi/captures/accueil-modules.webp"
              width={1920}
              height={1009}
              sizes="(min-width: 1024px) 56vw, 100vw"
              alt="Écran d'accueil de LCPI : modèles de démarrage AEP, Assainissement (marqué expérimental) et Béton armé."
              caption="Écran d'accueil de LCPI, capture du 11 novembre 2026 : le modèle de démarrage Assainissement porte la mention Expérimental."
            />
          </div>
        </div>
      </section>

      <GuidesDuModule metier="assainissement" />

      <section className="pb-16 md:pb-20">
        <div className="shell">
          <CtaBlocks
            items={[
              { label: "Revenir à LCPI", href: "/produits/lcpi", note: "Les trois modules, le parcours d'un calcul, l'espace de travail" },
              { label: "Rejoindre la bêta", href: EXTERNAL.beta, external: true, note: "LCPI V1, du 28 décembre 2026 au 28 janvier 2027" },
            ]}
          />
        </div>
      </section>
    </>
  );
}
