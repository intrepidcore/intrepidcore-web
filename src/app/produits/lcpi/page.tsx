import type { Metadata } from "next";
import Image from "next/image";
import { CalcPipeline } from "@/components/diagrams/CalcPipeline";
import { ButtonLink, ButtonPair, Screen, SectionHead, Status, TextLink } from "@/components/ui/primitives";
import { SubNav } from "@/components/ui/SubNav";
import { AepStory, SewerStory, StructureStory } from "@/components/story/DomainStories";
import { TypeText } from "@/components/motion/TypeText";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "LCPI, Logiciel de Calcul et Plateforme d'Ingénierie",
  description:
    "LCPI réunit l'eau potable, l'assainissement et les structures dans un même projet. Moteurs de calcul natifs, contrôle avant calcul, références tenues à part, statut de preuve publié pour chaque capacité.",
  alternates: { canonical: "/produits/lcpi" },
  openGraph: { images: [{ url: "/og/lcpi.png", width: 1200, height: 630, alt: "LCPI" }] },
};

const SECTIONS = [
  { id: "vue-ensemble", label: "Vue d'ensemble" },
  { id: "parcours", label: "Parcours d'un calcul" },
  { id: "espace", label: "Espace de travail" },
  { id: "modules", label: "Modules" },
  { id: "verification", label: "Vérification" },
  { id: "laboratoire", label: "Laboratoire" },
  { id: "disponibilite", label: "Disponibilité" },
];

function ModuleHead({
  logo,
  name,
  full,
  status,
  tone,
}: {
  logo: React.ReactNode;
  name: string;
  full: string;
  status: string;
  tone: "ok" | "neutral" | "pending";
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 border-t border-ink pt-8">
      <div className="flex items-center gap-6">
        <div className="grid h-20 w-28 shrink-0 place-items-center">{logo}</div>
        <div>
          <TypeText as="h3" text={name} className="text-h2 font-light tracking-[-0.02em]" />
          <p className="mt-1 text-small text-ink-3">{full}</p>
        </div>
      </div>
      <Status tone={tone}>{status}</Status>
    </div>
  );
}

export default function LcpiPage() {
  return (
    <>
      <section className="pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <div className="shell grid-12 gap-y-10 pb-14 md:pb-20">
          <div className="col-span-12 lg:col-span-5">
            <p className="text-small text-ink-3">Logiciel de Calcul et Plateforme d&apos;Ingénierie</p>
            <TypeText as="h1" text="LCPI" className="mt-4 block text-display font-light tracking-[-0.04em]" />
            <p className="mt-8 text-lede text-ink-2">
              L&apos;eau potable, l&apos;assainissement et les structures dans un même projet, calculés par nos propres moteurs, avec pour chaque
              résultat la capacité qui l&apos;a produit et jusqu&apos;où elle a été vérifiée.
            </p>
            <ButtonPair className="mt-10">
              <ButtonLink href={EXTERNAL.beta} external>
                Rejoindre la bêta de LCPI V1
              </ButtonLink>
              <ButtonLink href="#parcours" variant="line">
                Voir le parcours d&apos;un calcul
              </ButtonLink>
            </ButtonPair>
            <div className="mt-12 flex items-center gap-8 border-t border-line pt-6">
              <Image src="/lcpi/modules/aep-symbole.svg" alt="Logo du module AEP" width={64} height={64} className="h-12 w-auto" />
              <Image src="/lcpi/modules/structure-embleme.webp" alt="Emblème du module Structure" width={900} height={352} className="h-10 w-auto" />
              <Image
                src="/lcpi/modules/assainissement-embleme.webp"
                alt="Emblème du module Assainissement"
                width={900}
                height={572}
                className="h-12 w-auto"
              />
            </div>
          </div>
          <div className="col-span-12 lg:col-span-7">
            <Screen
              src="/lcpi/captures/structure-3d-deplacements.webp"
              width={1920}
              height={1032}
              priority
              sizes="(min-width: 1024px) 56vw, 100vw"
              alt="LCPI, module Structure : vue 3D d'un complexe de tours d'essai, légende des déplacements nodaux et propriétés du projet."
              caption="Module Structure, complexe de tours d'essai : 2 902 nœuds, 5 874 barres, 1 794 panneaux, norme BAEL 91 révisé 99. Le bandeau signale que le résultat affiché est périmé, car le modèle a changé depuis le calcul."
            />
          </div>
        </div>
      </section>

      <SubNav items={SECTIONS} label="Sections de la page LCPI" />

      <section id="vue-ensemble" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Un projet, trois disciplines.">
            <p>
              Un réseau d&apos;eau potable, un réseau d&apos;assainissement et la structure d&apos;un bâtiment se modélisent dans le même projet.
              LCPI fonctionne en local, sur le poste de l&apos;ingénieur, et chaque module garde ses propres moteurs et ses propres règles de
              vérification.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            <div className="col-span-12 lg:col-span-7">
              <Screen
                src="/lcpi/captures/accueil-modules.webp"
                width={1920}
                height={1009}
                alt="Écran d'accueil de LCPI : création d'un projet, modèles de démarrage AEP, Assainissement et Béton armé, modules annoncés en construction métallique et bois."
                caption="Écran d'accueil de l'application, capture du 11 novembre 2026. Chaque modèle de démarrage crée un projet et active son module ; l'état de chaque module y est affiché."
              />
            </div>
            <dl className="col-span-12 grid grid-cols-1 gap-px self-start bg-line sm:grid-cols-2 lg:col-span-4 lg:col-start-9 lg:grid-cols-1">
              {[
                ["Eau potable", "Réseaux maillés, optimisation des diamètres et prise en compte de l'incertitude des entrées."],
                ["Assainissement", "Réseaux d'eaux usées gravitaires, sur un modèle de type SWMM."],
                ["Structures", "Ossatures, dalles, voiles et fondations par éléments finis, dimensionnement réglementaire."],
              ].map(([k, v]) => (
                <div key={k} className="bg-paper p-6">
                  <dt className="text-h4 font-normal">{k}</dt>
                  <dd className="mt-2 text-small text-ink-2">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="parcours" className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Du modèle au résultat, sans boîte noire.">
            <p>
              Un résultat n&apos;a de valeur que par la vérification qui le porte. Voici le chemin que suit un calcul dans LCPI, tel que nous le
              décrivons dans nos publications.
            </p>
          </SectionHead>
          <CalcPipeline />
        </div>
      </section>

      <section id="espace" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Un espace de travail d'ingénieur.">
            <p>
              Le ruban suit l&apos;ordre d&apos;une étude : projet, modèle, données, charges, scénarios, calcul, résultats, dimensionnement et
              livrables. Les vues plan, élévation et 3D partagent la même sélection que l&apos;explorateur et le tableau des objets.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-12">
            <Screen
              className="col-span-12 lg:col-span-8"
              src="/lcpi/captures/structure-dimensionnement.webp"
              width={1920}
              height={1032}
              alt="LCPI, studio de dimensionnement : vue 3D de poutres et poteaux, panneau des études surfaciques."
              caption="Studio de dimensionnement : les panneaux du modèle sont listés avec leur rôle (voile, dalle) et leur formulation (coque, plaque)."
            />
            <div className="col-span-12 space-y-12 lg:col-span-4">
              <Screen
                src="/lcpi/captures/graphe-projet.webp"
                width={1920}
                height={1032}
                sizes="(min-width: 1024px) 30vw, 100vw"
                alt="LCPI, graphe du projet : plan d'un niveau et tableau des sections."
                caption="Le graphe du projet relie chaque objet à ce dont il dépend, pour mesurer l'impact d'une modification."
              />
              <Screen
                src="/lcpi/captures/structure-charges.webp"
                width={863}
                height={582}
                sizes="(min-width: 1024px) 30vw, 100vw"
                alt="LCPI, vue 3D des charges appliquées sur le modèle d'essai, en kilonewtons."
                caption="Charges appliquées, affichées en kilonewtons sur la vue 3D, avec la légende des déplacements nodaux."
              />
            </div>
          </div>
        </div>
      </section>

      <section id="modules" className="bg-paper-2 pb-20 pt-20 md:pb-28 md:pt-28">
        <div className="shell">
          <SectionHead title="Trois modules, trois niveaux de preuve.">
            <p>
              Le statut de chaque module est celui que nous avons publié. Aucune capacité n&apos;est encore approuvée par le laboratoire : nous
              écrivons « qualifiée techniquement » quand une capacité a passé notre qualification, et rien de plus.
            </p>
          </SectionHead>
        </div>

          <article id="structure" className="pt-16 md:pt-24">
            <div className="shell">
              <ModuleHead
                logo={<Image src="/lcpi/modules/structure-embleme.webp" alt="" width={900} height={352} className="h-auto w-full" />}
                name="Structure"
                full="Solveur de structures par éléments finis, écrit en Rust"
                status="Douze types d'analyse qualifiés techniquement, 17 décembre 2026"
                tone="ok"
              />
            </div>
            <div className="mt-8">
              <StructureStory />
            </div>
            <div className="shell pb-8 pt-12 md:pt-16">
              <div className="grid-12 gap-y-10">
                <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-5">
                  <p>
                    Le solveur calcule des ossatures de barres, des dalles et des voiles, des massifs de fondation en trois dimensions, des
                    structures qui tournent beaucoup avant de céder, l&apos;acier et le sol qui plastifient, et deux pièces qui se touchent sans se
                    traverser.
                  </p>
                  <p>
                    Il découpe lui-même les voiles en éléments avec notre propre mailleur, et répartit les très gros modèles en morceaux calculés
                    en parallèle. Sur un complexe de 462 voiles, notre mailleur a produit le maillage en 8,5 secondes, contre 46 secondes pour
                    Gmsh.
                  </p>
                  <p className="border-l-2 border-line-strong pl-4 text-small">
                    Ce qui manque avant l&apos;approbation : refaire les mesures sur une autre machine, par une autre personne, et faire tourner
                    toute la qualification sur notre chaîne de tests automatique. Le calcul d&apos;une fondation en sol frottant surestime encore la
                    charge de ruine de 40 %.
                  </p>
                  <TextLink href="/publications/notre-solveur-de-structures-a-fini">Lire le bilan du programme de structures</TextLink>
                </div>
                <div className="col-span-12 grid gap-8 lg:col-span-7">
                  <Screen
                    src="/lcpi/captures/structure-maillage-qualite.webp"
                    width={1920}
                    height={1032}
                    sizes="(min-width: 1024px) 56vw, 100vw"
                    alt="LCPI, panneau de qualité du maillage d'un complexe de tours."
                    caption="Qualité du maillage : la politique de qualité est fixée avant la génération, et l'application dit ce qui a réellement servi."
                  />
                  <Screen
                    src="/lcpi/captures/structure-scenarios.webp"
                    width={1920}
                    height={1032}
                    sizes="(min-width: 1024px) 56vw, 100vw"
                    alt="LCPI, studio des scénarios : treillis métallique en vue rapprochée, propriétés d'une poutre H300 soudée en acier S235."
                    caption="Studio des scénarios, vue rapprochée d'un treillis : section H300 soudée, acier S235, source du matériau indiquée."
                  />
                </div>
              </div>
            </div>
          </article>
          <article id="aep" className="pt-16 md:pt-24">
            <div className="shell">
              <ModuleHead
                logo={<Image src="/lcpi/modules/aep-symbole.svg" alt="" width={64} height={64} className="h-16 w-auto" />}
                name="AEP"
                full="Alimentation en eau potable"
                status="Capacités implémentées et testées, aucune encore qualifiée"
                tone="neutral"
              />
            </div>
            <div className="mt-8">
              <AepStory />
            </div>
            <div className="shell pb-8 pt-12 md:pt-16">
              <div className="grid-12 gap-y-10">
                <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-5">
                  <p>
                    Le moteur hydraulique repose sur la méthode du gradient global publiée par Todini et Pilati en 1988. Son optimiseur, HEO,
                    l&apos;associe à l&apos;algorithme génétique NSGA-II pour juger chaque plan de réseau sur son coût et son déficit de pression,
                    en tenant compte de l&apos;incertitude des entrées.
                  </p>
                  <p>
                    Autour de l&apos;optimisation, le module traite la calibration sur des mesures, l&apos;estimation de l&apos;état sans capteur, la
                    détection de fuites, le placement des capteurs, l&apos;alimentation intermittente avec ses cuves privées et l&apos;équité entre
                    abonnés.
                  </p>
                  <p className="border-l-2 border-line-strong pl-4 text-small">
                    Nous comparons notre calcul à EPANET sur des réseaux publics. Sur L-Town, l&apos;écart de charge reste sous le millimètre en
                    moyenne, mais la localisation des fuites a échoué : nous l&apos;avons publié.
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
                    caption="Saisie d'un réseau sur plan : jonctions et conduites posées une à une, avec leurs propriétés."
                  />
                </div>
              </div>
            </div>
          </article>
          <article id="assainissement" className="pt-16 md:pt-24">
            <div className="shell">
              <ModuleHead
                logo={<Image src="/lcpi/modules/assainissement-embleme.webp" alt="" width={900} height={572} className="h-auto w-full" />}
                name="Assainissement"
                full="Réseaux d'eaux usées gravitaires"
                status="Marqué expérimental dans l'application"
                tone="pending"
              />
            </div>
            <div className="mt-8">
              <SewerStory />
            </div>
            <div className="shell pb-8 pt-12 md:pt-16">
              <div className="grid-12 gap-y-6">
                <p className="col-span-12 text-body text-ink-2 lg:col-span-6">
                  Le module modélise des réseaux gravitaires sur un modèle de type SWMM, avec un assistant dédié qui crée le projet. Nous
                  n&apos;avons encore publié aucune mesure de qualification pour ce module : il entre dans la bêta comme tel.
                </p>
                <p className="col-span-12 text-small text-ink-3 lg:col-span-6">
                  Le récit animé illustre le principe d&apos;un bassin de rétention pluvial, calculé par un simple bilan de volume. Il ne décrit pas
                  une fonction qualifiée du module.
                </p>
              </div>
            </div>
          </article>
      </section>

      <section id="verification" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Un logiciel qui dit ce qu'il ne sait pas faire.">
            <p>
              Avant chaque calcul, le diagnostic sépare ce qui bloque de ce qui avertit. Quand aucun moteur qualifié ne couvre une étude, LCPI le
              dit au lieu de rendre un résultat qui aurait l&apos;air normal.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            <Screen
              className="col-span-12 lg:col-span-8"
              src="/lcpi/captures/diagnostic-problemes.webp"
              width={1920}
              height={1032}
              alt="LCPI, diagnostic de l'analyse : deux points bloquants (solveur, compatibilité) et un avertissement de maillage."
              caption="Diagnostic de l'analyse sur un plan de niveau : « Aucun solveur qualifié ne couvre cette étude » apparaît comme point bloquant, et 1 794 panneaux sans maillage sont signalés."
            />
            <ul className="col-span-12 space-y-8 lg:col-span-4">
              {[
                ["Un juge présent, pas seulement prévu", "Une comparaison ne compte que si le calcul de référence a produit un résultat et que l'écart a été mesuré sous la tolérance. Il en manque une : le contrôle passe au rouge."],
                ["Une empreinte pour chaque résultat", "L'empreinte du fichier d'entrée est notée avec chaque résultat, pour qu'une mesure puisse être rejouée sur la même donnée."],
                ["Un maillage certifié ou marqué", "Hors du domaine éprouvé, sans Gmsh pour arbitrer, le maillage natif est conservé et marqué comme non certifié."],
              ].map(([t, d]) => (
                <li key={t} className="border-t border-line pt-5">
                  <h3 className="text-h4 font-normal">{t}</h3>
                  <p className="mt-2 text-small text-ink-2">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="laboratoire" className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead title="Derrière LCPI, un laboratoire." tone="night">
            <p>
              IntrepidLab met au point les méthodes de calcul et les prouve ; LCPI ne les embarque qu&apos;ensuite. Deux programmes ont été lancés
              le 31 octobre 2026 : Intrepid Hydraulic Intelligence pour les réseaux d&apos;eau, Intrepid Structural Mechanics pour les structures.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            {[
              ["Fiabilité hydraulique", "Spécifiée, implémentation à faire", "Apprentissage actif et modèle de substitution pour estimer une probabilité de défaillance avec peu de calculs exacts.", "/publications/cent-mille-calculs-pour-une-seule"],
              ["Coupures d'électricité", "Programme de recherche, non intégré à LCPI", "Dimensionner réservoirs et pompes pour des réseaux alimentés par intermittence.", "/publications/quand-lelectricite-se-coupe-votre"],
              ["Maillage natif", "En production, Gmsh comme arbitre", "Une borne de validité écrite avant la mesure, et le meilleur des deux maillages conservé hors de la borne.", "/publications/remplacer-un-mailleur-de-reference"],
            ].map(([t, s, d, href]) => (
              <a key={t} href={href} className="group col-span-12 border-t border-night-line pt-6 md:col-span-4">
                <p className="text-caption text-night-ink-2">{s}</p>
                <h3 className="mt-3 text-h3 font-light tracking-[-0.015em] transition-colors group-hover:text-cyan">{t}</h3>
                <p className="mt-3 text-small text-night-ink-2">{d}</p>
                <span className="mt-5 inline-block text-small text-cyan underline underline-offset-4">Lire l&apos;article</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="disponibilite" className="py-20 md:py-28">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-6">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">LCPI V1 entre en bêta le 28 décembre 2026.</h2>
            <p className="mt-6 text-body text-ink-2">
              Au plus 25 testeurs l&apos;utilisent jusqu&apos;au 28 janvier 2027, sous Windows, sur un projet réel ou d&apos;école en eau potable,
              en assainissement ou en structure. Chaque candidature est étudiée ; la réponse arrive par courriel au plus tard le 26 décembre.
            </p>
            <ButtonPair className="mt-8">
              <ButtonLink href={EXTERNAL.beta} external>
                Déposer une candidature
              </ButtonLink>
              <ButtonLink href="/produits/ices" variant="line">
                Découvrir ICES
              </ButtonLink>
            </ButtonPair>
          </div>
          <dl className="col-span-12 grid grid-cols-2 gap-px self-start bg-line lg:col-span-5 lg:col-start-8">
            {[
              ["Testeurs", "25 au plus"],
              ["Période", "28 déc. 2026 au 28 janv. 2027"],
              ["Système", "Windows"],
              ["Réponse", "au plus tard le 26 décembre"],
            ].map(([k, v]) => (
              <div key={k} className="bg-paper p-5">
                <dt className="text-caption text-ink-3">{k}</dt>
                <dd className="mt-2 text-body">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
