import type { Metadata } from "next";
import { LoopSolver } from "@/components/diagrams/LoopSolver";
import { GuidesDuModule } from "@/components/guides/GuidesDuModule";
import { ModuleIntro } from "@/components/modules/ModuleIntro";
import { MelodeStory } from "@/components/story/DomainStories";
import { CtaBlocks, Screen, SectionHead, TextLink } from "@/components/ui/primitives";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "LCPI AEP, logiciel de réseau d'eau potable",
  description:
    "Concevoir, calculer et optimiser un réseau d'eau potable maillé : import EPANET, gradient global, optimiseur HEO, calibration, alimentation intermittente.",
  alternates: { canonical: "/produits/lcpi/aep" },
  icons: { icon: [{ url: "/lcpi/aep/favicon.ico", sizes: "any" }], apple: "/lcpi/aep/icone-256.png" },
  openGraph: { images: [{ url: "/lcpi/aep/ouverture-1600.webp", width: 1600, height: 900, alt: "LCPI AEP" }] },
};

export default function AepPage() {
  return (
    <>
      <ModuleIntro slug="aep">
        <p>
          Concevoir, calculer et optimiser un réseau d&apos;eau potable maillé, en gardant la trace de l&apos;incertitude des données d&apos;entrée.
        </p>
      </ModuleIntro>

      <section className="pt-16 md:pt-24" aria-labelledby="titre-recit-aep">
        <div className="shell">
          <SectionHead title="Comprendre un réseau, conduite par conduite" id="titre-recit-aep">
            <p>
              Le récit suit un vrai fichier de modèle, celui du réseau pédagogique de notre formation. Rien n&apos;y est redessiné à la main : la
              géométrie vient du fichier, les débits et les pressions d&apos;une simulation EPANET.
            </p>
          </SectionHead>
        </div>
        <MelodeStory />
        <p className="shell mt-4 text-caption text-ink-3">
          Source : réseau pédagogique RP-01 de la ville fictive de Melode, support de formation IntrepidCore. Topologie et géométrie du fichier
          squelette ; débits et pressions simulés par EPANET 2.2 sur le modèle complet du même réseau, au deuxième jour de simulation.
        </p>
      </section>

      <section className="py-20 md:py-28" aria-labelledby="titre-moteur-aep">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-5">
            <h2 id="titre-moteur-aep" data-reveal="title" className="text-h2 font-light tracking-[-0.02em] text-ink text-balance">
              Le moteur et l&apos;optimiseur
            </h2>
            <p>
              LCPI AEP associe un moteur hydraulique fondé sur la méthode du gradient global, publiée par Todini et Pilati en 1988, à
              l&apos;optimiseur HEO. Celui-ci compare les plans de réseau selon leur coût et leur déficit de pression, avec l&apos;algorithme
              génétique NSGA-II, en tenant compte de l&apos;incertitude des données.
            </p>
            <p>
              Le module traite aussi la calibration, l&apos;estimation d&apos;état, la détection de fuites, le placement de capteurs,
              l&apos;alimentation intermittente et l&apos;équité entre abonnés.
            </p>
            <p className="border-l-2 border-line-strong pl-4 text-small">
              Sur le réseau public L-Town, notre calcul s&apos;écarte d&apos;EPANET de moins d&apos;un millimètre de charge en moyenne. La
              localisation des fuites, elle, a échoué : nous l&apos;avons publié.
            </p>
            <TextLink href="/publications/trois-defauts-deux-reseaux-publics">Lire l&apos;histoire de HEO</TextLink>
          </div>
          <div className="col-span-12 lg:col-span-7">
            <Screen
              src="/lcpi/captures/aep-reseau.webp"
              width={1920}
              height={1009}
              sizes="(min-width: 1024px) 56vw, 100vw"
              alt="LCPI, saisie d'un réseau d'eau potable sur un plan : jonctions et conduites posées."
              caption="Saisie d'un réseau sur plan dans LCPI : jonctions et conduites posées une à une, avec leurs propriétés."
            />
          </div>
        </div>
      </section>

      <section className="bg-paper-2 py-20 md:py-28" aria-labelledby="titre-principe-aep">
        <div className="shell grid-12 items-center gap-y-10">
          <div className="col-span-12 lg:col-span-5">
            <h2 id="titre-principe-aep" data-reveal="title" className="text-h2 font-light tracking-[-0.02em] text-balance">
              Le principe, en direct
            </h2>
            <p className="mt-6 max-w-[48ch] text-body text-ink-2">
              Un réseau à deux boucles, résolu par itérations jusqu&apos;à passer sous une tolérance fixée avant le calcul : une erreur mesurée,
              une limite écrite à l&apos;avance, un résultat qui dit s&apos;il l&apos;a atteinte.
            </p>
          </div>
          <figure className="col-span-12 border border-line bg-paper p-5 md:p-7 lg:col-span-6 lg:col-start-7">
            <LoopSolver />
            <figcaption className="mt-4 border-t border-line pt-4 text-caption text-ink-3">
              Calcul exécuté dans votre navigateur : méthode de Hardy Cross sur la topologie publique à deux boucles d&apos;Alperovits et Shamir.
              Illustration du principe, pas le moteur de LCPI.
            </figcaption>
          </figure>
        </div>
      </section>

      <GuidesDuModule metier="eau-potable" />

      <section className="py-16 md:py-20">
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
