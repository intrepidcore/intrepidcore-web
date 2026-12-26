import type { Metadata } from "next";
import { GuidesDuModule } from "@/components/guides/GuidesDuModule";
import { ModuleIntro } from "@/components/modules/ModuleIntro";
import { AppSequence, type SequenceStep } from "@/components/story/AppSequence";
import { StructureStory } from "@/components/story/DomainStories";
import { CtaBlocks, SectionHead, TextLink } from "@/components/ui/primitives";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "LCPI Structure, logiciel de calcul de structures",
  description:
    "Calcul de structures par éléments finis : ossatures, dalles, voiles et fondations en 3D, comportements non linéaires. Mesures et limites publiées.",
  alternates: { canonical: "/produits/lcpi/structure" },
  openGraph: { images: [{ url: "/lcpi/structure/ouverture-1600.webp", width: 1600, height: 900, alt: "LCPI Structure" }] },
};

/* Débuts d'étape dans la séquence à 25 images par seconde (index du montage). */
const SEQUENCE_IMAGES = 3890;
/* Vues fixes disponibles (dossier vues/) : le début de chaque étape, puis une toutes les trois secondes. */
const SEQUENCE_VUES = [
  0, 75, 114, 150, 225, 300, 361, 450, 536, 600, 675, 750, 825, 861, 900, 975, 1090, 1125, 1200, 1275, 1371, 1425, 1500, 1575, 1650, 1725, 1800, 1875, 1950, 2017, 2100, 2175, 2250, 2325, 2400, 2475, 2550, 2625, 2717, 2775, 2850, 2925, 3000, 3075, 3150, 3225, 3300, 3375, 3420, 3450, 3525, 3600, 3675, 3738, 3825, 3889,
];
const SEQUENCE: SequenceStep[] = [
  { debut: 0, repere: 0, titre: "Ouvrir l'atelier Structure", texte: "Depuis LCPI, le modèle de démarrage Béton armé ouvre l'assistant de projet Structure.", cadrage: [0, 0.02, 0.62, 0.5] },
  {
    debut: 114, repere: 225,
    titre: "Décrire l'ouvrage",
    texte: "Bâtiment multi-étagé, Eurocode 2, béton C25/30, trame de deux travées de 5 m sur deux de 4 m, niveaux et emplacement du fichier.",
    cadrage: [0, 0.02, 0.62, 0.62],
  },
  { debut: 361, repere: 450, titre: "Poser les poteaux", texte: "L'outil Poteau s'accroche aux intersections de la trame ; chaque poteau reçoit la section et le béton choisis.", cadrage: [0.3, 0.22, 0.78, 0.82] },
  {
    debut: 536, repere: 675,
    titre: "Tracer les poutres",
    texte: "Les poutres 30 × 50 se tracent en chaîne continue. Une opération qui touche plusieurs objets demande une confirmation explicite.",
    cadrage: [0.3, 0.22, 0.78, 0.82],
  },
  {
    debut: 861, repere: 1125,
    titre: "Fermer les planchers",
    texte: "Dalles de 20 cm créées d'un geste dans les quatre mailles, puis l'étage R+1 monté de la même façon.",
    cadrage: [0.3, 0.22, 0.78, 0.82],
  },
  { debut: 1371, repere: 1725, titre: "Contrôler l'ouvrage en 3D", texte: "La maquette tourne sous la souris. Une poutre choisie dans l'explorateur montre sa section et son matériau.", cadrage: [0.2, 0.2, 0.85, 0.95] },
  {
    debut: 2017, repere: 2400,
    titre: "Appliquer les charges",
    texte: "Poids propre pesé à partir de la géométrie et des matériaux, puis 1,5 kN/m² d'exploitation sur le plancher du premier étage.",
    cadrage: [0.28, 0.18, 0.82, 0.92],
  },
  {
    debut: 2717, repere: 3075,
    titre: "Mailler et calculer",
    texte: "Combinaisons EN 1990 générées, dalles maillées en quadrangles, étude statique linéaire calculée.",
    cadrage: [0.3, 0.17, 0.82, 0.9],
  },
  { debut: 3420, repere: 3600, titre: "Lire les résultats", texte: "Déplacements des nœuds, puis moments dans les barres, avec la légende de l'analyse qui les a produits.", cadrage: [0.2, 0.2, 0.88, 0.95] },
  {
    debut: 3738, repere: 3889,
    titre: "Vérifier l'équilibre",
    texte: "Le cheminement des charges compare actions et réactions : 686,82 kN appliqués, 686,82 kN repris par les appuis, résidu nul.",
    cadrage: [0.55, 0.17, 0.82, 0.95],
  },
];

export default function StructurePage() {
  return (
    <>
      <ModuleIntro slug="structure">
        <p>Modéliser un ouvrage, le charger, le calculer par éléments finis et le vérifier, avec pour chaque résultat la capacité qui l&apos;a produit.</p>
      </ModuleIntro>

      <section className="pt-16 md:pt-24" aria-labelledby="titre-recit-structure">
        <div className="shell">
          <SectionHead title="Du portique à la poutre" id="titre-recit-structure">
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
              Le solveur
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

      <section className="pt-16 md:pt-24" aria-labelledby="titre-sequence-structure">
        <div className="shell pb-10 md:pb-14">
          <SectionHead title="Un ouvrage, de la saisie à la vérification" id="titre-sequence-structure">
            <p>
              Un immeuble R+1 construit dans LCPI, de l&apos;assistant de projet jusqu&apos;au bilan d&apos;équilibre. Faites défiler : chaque
              image est un état réel de l&apos;application.
            </p>
          </SectionHead>
        </div>
        <AppSequence base="/lcpi/structure/sequence/structure" images={SEQUENCE_IMAGES} vues={SEQUENCE_VUES} steps={SEQUENCE} label="Séquence enregistrée dans LCPI Structure : construire, charger, calculer et vérifier un immeuble R+1" />
        <p className="shell mt-4 text-caption text-ink-3">
          Séquence enregistrée dans l&apos;application LCPI native le 18 décembre 2026, à 25 images par seconde, sur un projet de démonstration.
          Montage par extraits successifs, sans accélération ni image ajoutée : chaque image est un état de l&apos;écran.
        </p>
      </section>

      <section id="mesures" className="scroll-mt-24 py-20 md:py-28" aria-labelledby="titre-mesures">
        <div className="shell">
          <SectionHead title="Mesures et limites" id="titre-mesures">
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

      <GuidesDuModule metier="structures" />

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
