/* eslint-disable @next/next/no-img-element -- images WebP déjà déclinées en 900, 1600 et 2400 px, servies avec srcset et chargement différé. */
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, ButtonPair, CtaBlocks, Screen, SectionHead, Status, TextLink } from "@/components/ui/primitives";
import { SubNav } from "@/components/ui/SubNav";
import { CaptureStory } from "@/components/story/CaptureStory";
import { WorkspaceExplorer } from "@/components/story/WorkspaceExplorer";
import { ESPACE, PARCOURS } from "@/lib/recits";
import { MODULES, type ModuleSlug } from "@/lib/modules";
import { JsonLd } from "@/components/seo/JsonLd";
import { DONNEES_LCPI, filAriane } from "@/lib/donnees-structurees";
import { TypeText } from "@/components/motion/TypeText";
import { BETA, EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "LCPI, logiciel de calcul pour le génie civil",
  description:
    "Logiciel de Calcul et Plateforme d'Ingénierie : eau potable, assainissement et structures dans un même projet, avec un statut de preuve par capacité.",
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

/** Résumés des modules : courts, avec un lien vers le détail, sans retirer une information scientifique. */
const RESUMES: Record<ModuleSlug, React.ReactNode> = {
  aep: (
    <>
      <p>
        Un moteur hydraulique fondé sur la méthode du gradient global, associé à l&apos;optimiseur HEO, qui compare les plans de réseau selon leur
        coût et leur qualité de service en tenant compte de l&apos;incertitude des données. Le module traite aussi la calibration,
        l&apos;estimation d&apos;état, la détection de fuites, le placement de capteurs et l&apos;alimentation intermittente.
      </p>
      <p className="text-small">
        Sur L-Town, l&apos;écart moyen de charge avec EPANET reste sous le millimètre ; l&apos;échec de la localisation des fuites est publié.{" "}
        <TextLink href="/publications/trois-defauts-deux-reseaux-publics">Lire l&apos;histoire de HEO</TextLink>
      </p>
    </>
  ),
  structure: (
    <>
      <p>
        Le solveur traite les ossatures, les dalles, les voiles et les fondations en trois dimensions. Il intègre un mailleur dédié aux voiles, le
        calcul parallèle des grands modèles et les comportements non linéaires.
      </p>
      <p className="text-small">
        Douze types d&apos;analyse qualifiés techniquement le 17 décembre 2026. Mesures, protocoles et limites connues :{" "}
        <TextLink href="/produits/lcpi/structure#mesures">voir les mesures et les limites</TextLink>
      </p>
    </>
  ),
  assainissement: (
    <>
      <p>
        Des réseaux d&apos;eaux usées gravitaires sur un modèle de type SWMM, avec un assistant dédié qui crée le projet.
      </p>
      <p className="text-small">Aucune mesure de qualification publiée : le module entre dans la bêta marqué expérimental.</p>
    </>
  ),
};

export default function LcpiPage() {
  return (
    <>
      <JsonLd donnees={{ "@graph": [DONNEES_LCPI, filAriane(["LCPI", "/produits/lcpi"])] }} />
      <section className="pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <div className="shell grid-12 gap-y-10 pb-14 md:pb-20">
          <div className="col-span-12 lg:col-span-5">
            <h1>
              <span className="block text-small text-ink-3">Logiciel de Calcul et Plateforme d&apos;Ingénierie </span>
              <TypeText text="LCPI" className="mt-4 block text-display font-light tracking-[-0.04em]" />
            </h1>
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
            <nav aria-label="Modules de LCPI" className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-line pt-6">
              {MODULES.map((m) => (
                <Link key={m.slug} href={`/produits/lcpi/${m.slug}`} className="group flex items-center gap-3 text-small text-ink-2 hover:text-ink">
                  <span className="grid h-10 w-12 place-items-center">
                    <img src={m.logo.src} alt="" width={m.logo.w} height={m.logo.h} className="max-h-full w-auto object-contain" />
                  </span>
                  <span className="link-trace">{m.nom}</span>
                </Link>
              ))}
            </nav>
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
          <SectionHead title="Un projet, trois disciplines">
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

      <section id="parcours" className="bg-paper-2 pt-20 md:pt-28">
        <div className="shell">
          <SectionHead title="Du modèle au résultat, sans boîte noire">
            <p>
              Un résultat n&apos;a de valeur que par la vérification qui le porte. Six étapes, six captures de l&apos;application : à chaque étape,
              ce que LCPI montre à l&apos;ingénieur.
            </p>
          </SectionHead>
        </div>
        <CaptureStory
          shots={PARCOURS}
          rail
          label="Récit sur captures : le parcours d'un calcul dans LCPI, du modèle à la traçabilité"
          caption="Captures de LCPI, module Structure, novembre et décembre 2026."
        />
      </section>

      <section id="espace" className="pt-20 md:pt-28">
        <div className="shell grid-12 gap-y-6 pb-10">
          <h2 data-reveal="title" className="col-span-12 text-h2 font-light tracking-[-0.02em] text-balance lg:col-span-6">
            Un espace de travail d&apos;ingénieur
          </h2>
          <p className="col-span-12 text-body text-ink-2 lg:col-span-5 lg:col-start-8">
            Une seule fenêtre : le ruban pour avancer dans l&apos;étude, l&apos;explorateur et les vues pour désigner un objet, les propriétés pour
            le décrire, le tableau pour les comparer, la preuve pour savoir d&apos;où vient un résultat. Choisissez une zone pour la voir sur la capture.
          </p>
        </div>
        <WorkspaceExplorer shots={ESPACE} caption="Capture de LCPI, projet d'essai CT-STR-01, plan du niveau R+1." />
      </section>

      <section id="modules" className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Trois modules, trois niveaux de preuve">
            <p>
              Le statut de chaque module est celui que nous avons publié. Aucune capacité n&apos;est encore approuvée par le laboratoire : nous
              écrivons « qualifiée techniquement » quand une capacité a passé notre qualification, et rien de plus.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-px bg-line">
            {MODULES.map((m) => (
              <article key={m.slug} id={m.slug} data-rejouer className="module-rangee col-span-12 grid-12 scroll-mt-28 gap-y-6 bg-paper-2 py-10 md:py-12">
                <div className="col-span-12 flex items-center gap-5 lg:col-span-4">
                  <span className="module-rangee-logo grid h-14 w-16 shrink-0 place-items-center">
                    <img src={m.logo.src} alt="" width={m.logo.w} height={m.logo.h} className="max-h-full w-auto object-contain" loading="lazy" />
                  </span>
                  <div>
                    <TypeText as="h3" text={m.nom} rejouerAuSurvol className="module-rangee-nom whitespace-nowrap text-[clamp(1.9rem,2.7vw,2.6rem)] font-light leading-tight tracking-[-0.02em]" />
                    <p className="mt-1 text-small text-ink-3">{m.complet}</p>
                  </div>
                </div>
                <div className="col-span-12 space-y-4 text-body text-ink-2 lg:col-span-5">{RESUMES[m.slug]}</div>
                <div className="col-span-12 flex flex-col items-start gap-4 lg:col-span-3 lg:items-end">
                  <Status tone={m.ton}>{m.statut}</Status>
                  <ButtonLink href={`/produits/lcpi/${m.slug}`} variant="line">
                    Découvrir LCPI {m.nom}
                  </ButtonLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="verification" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Un logiciel qui dit ce qu'il ne sait pas faire">
            <p>
              Avant chaque calcul, le diagnostic sépare ce qui bloque de ce qui avertit. Quand aucun moteur qualifié ne couvre une étude, LCPI le
              dit au lieu de rendre un résultat qui aurait l&apos;air normal.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            <ul className="col-span-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {[
                ["Un juge présent, pas seulement prévu", "Une comparaison ne compte que si le calcul de référence a produit un résultat et que l'écart a été mesuré sous la tolérance. Il en manque une : le contrôle passe au rouge."],
                ["Une empreinte pour chaque résultat", "L'empreinte du fichier d'entrée est notée avec chaque résultat, pour qu'une mesure puisse être rejouée sur la même donnée."],
                ["Un maillage certifié ou marqué", "Hors du domaine éprouvé, sans Gmsh pour arbitrer, le maillage natif est conservé et marqué comme non certifié."],
              ].map(([t, d]) => (
                <li key={t} data-reveal="lift" className="border-t border-line pt-5">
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
          <SectionHead title="Derrière LCPI, un laboratoire" tone="night">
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
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">La bêta de LCPI V1 est reportée</h2>
            <p className="mt-6 text-body text-ink-2">
              Elle devait commencer le 28 décembre 2026, et nous nous excusons de ce report. Il nous reste à contrôler les trois modules ensemble,
              comme un ingénieur s&apos;en servira. {BETA.places}{" "}testeurs au plus essaieront ensuite LCPI pendant un mois, sur un projet réel ou
              d&apos;école.
            </p>

          </div>
          <dl className="col-span-12 grid grid-cols-2 gap-px self-start bg-line lg:col-span-5 lg:col-start-8">
            {[
              ["Testeurs", `${BETA.places} au plus`],
              ["Période", "un mois, nouvelle date bientôt"],
              ["Système", "Windows"],
              ["Candidatures", "closes le 26 décembre"],
            ].map(([k, v]) => (
              <div key={k} className="bg-paper p-5">
                <dt className="text-caption text-ink-3">{k}</dt>
                <dd className="mt-2 text-body">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="shell mt-8">
          <TextLink href="/tarifs">Voir les tarifs : Starter gratuit, Étudiant, Pro et Max</TextLink>
        </div>
        <div className="shell mt-10">
          <CtaBlocks
            items={[
              { label: "Découvrir ICES", href: "/produits/ices", note: "Le standard ouvert qui scelle une note de calcul" },
              { label: "Suivre la bêta", href: EXTERNAL.beta, external: true, note: BETA.candidatures },
            ]}
          />
        </div>
      </section>
    </>
  );
}
