import type { Metadata } from "next";
import { ModuleIntro } from "@/components/modules/ModuleIntro";
import { CaptureStory } from "@/components/story/CaptureStory";
import { StructureStory } from "@/components/story/DomainStories";
import { CtaBlocks, SectionHead, TextLink } from "@/components/ui/primitives";
import { STRUCTURE_CAPTURES } from "@/lib/recits";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "LCPI Structure, solveur par éléments finis",
  description:
    "Le module Structure de LCPI : ossatures, dalles, voiles et fondations en trois dimensions, mailleur dédié aux voiles, calcul parallèle, comportements non linéaires. Mesures et limites publiées.",
  alternates: { canonical: "/produits/lcpi/structure" },
  openGraph: { images: [{ url: "/lcpi/structure/ouverture-1600.webp", width: 1600, height: 900, alt: "LCPI Structure" }] },
};

export default function StructurePage() {
  return (
    <>
      <ModuleIntro slug="structure">
        <p>Modéliser un ouvrage, le charger, le calculer par éléments finis et le vérifier, avec pour chaque résultat la capacité qui l&apos;a produit.</p>
      </ModuleIntro>

      <section className="pt-16 md:pt-24" aria-labelledby="titre-recit-structure">
        <div className="shell">
          <SectionHead title="Du portique à la poutre." id="titre-recit-structure">
            <p>
              La caméra construit un portique, le maille, le charge, puis s&apos;approche d&apos;une poutre pour en montrer la déformée exacte. Les
              valeurs sont calculées dans votre navigateur par la résistance des matériaux.
            </p>
          </SectionHead>
        </div>
        <StructureStory />
      </section>

      <section className="py-20 md:py-28" aria-labelledby="titre-solveur">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-5">
            <h2 id="titre-solveur" data-reveal="title" className="text-h2 font-light tracking-[-0.02em] text-balance">
              Le solveur.
            </h2>
          </div>
          <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-6 lg:col-start-7">
            <p>
              Le solveur traite les ossatures, les dalles, les voiles et les fondations en trois dimensions. Il intègre un mailleur dédié aux
              voiles, le calcul parallèle des grands modèles et les comportements non linéaires : grands déplacements, plasticité de l&apos;acier
              et du sol, contact entre pièces.
            </p>
            <p>Les performances mesurées, les protocoles de comparaison et les limites encore identifiées sont détaillés plus bas.</p>
            <TextLink href="#mesures">Voir les mesures et les limites</TextLink>
          </div>
        </div>
      </section>

      <section className="bg-paper-2 pt-16 md:pt-24" aria-labelledby="titre-captures-structure">
        <div className="shell">
          <SectionHead title="Un ouvrage, de la saisie à la vérification." id="titre-captures-structure">
            <p>Cinq étapes, cinq captures de l&apos;application. La caméra cadre à chaque fois la zone qui porte l&apos;information.</p>
          </SectionHead>
        </div>
        <CaptureStory
          shots={STRUCTURE_CAPTURES}
          label="Récit sur captures : modèle, maillage, charges, résultats et vérification d'une structure dans LCPI"
          sceneSide="left"
          caption="Captures de LCPI, module Structure, décembre 2026."
        />
      </section>

      <section id="mesures" className="scroll-mt-24 py-20 md:py-28" aria-labelledby="titre-mesures">
        <div className="shell">
          <SectionHead title="Mesures et limites." id="titre-mesures">
            <p>Ce que nous avons mesuré pendant le développement, et ce qui manque encore avant l&apos;approbation.</p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            <dl className="col-span-12 grid grid-cols-1 gap-px self-start bg-line sm:grid-cols-3 lg:col-span-7">
              {[
                ["Maillage d'un complexe de 462 voiles", "8,5 s", "contre 46 s pour Gmsh, sur le même complexe"],
                ["Types d'analyse qualifiés techniquement", "12", "au 17 décembre 2026"],
                ["Fondation en sol frottant", "+40 %", "surestimation actuelle de la charge de ruine"],
              ].map(([k, v, d]) => (
                <div key={k} className="bg-paper p-6">
                  <dt className="text-caption text-ink-3">{k}</dt>
                  <dd className="mt-3 text-h2 font-light tracking-[-0.02em] tabular-nums">{v}</dd>
                  <dd className="mt-2 text-small text-ink-2">{d}</dd>
                </div>
              ))}
            </dl>
            <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-4 lg:col-start-9">
              <p>
                Le solveur découpe lui-même les voiles en éléments avec notre propre mailleur, et répartit les très gros modèles en morceaux calculés
                en parallèle.
              </p>
              <p className="border-l-2 border-line-strong pl-4 text-small">
                Ce qui manque avant l&apos;approbation : refaire les mesures sur une autre machine, par une autre personne, et faire tourner toute la
                qualification sur notre chaîne de tests automatique. Le calcul d&apos;une fondation en sol frottant surestime encore la charge de ruine
                de 40 %.
              </p>
              <div className="flex flex-col gap-3">
                <TextLink href="/publications/notre-solveur-de-structures-a-fini">Lire le bilan du programme de structures</TextLink>
                <TextLink href="/publications/remplacer-un-mailleur-de-reference">Lire le protocole de comparaison du mailleur</TextLink>
              </div>
            </div>
          </div>
        </div>
      </section>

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
