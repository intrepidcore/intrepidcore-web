import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FeatureCarousel } from "@/components/publications/FeatureCarousel";
import { HeroMedia } from "@/components/hero/HeroMedia";
import { IcesSeal } from "@/components/diagrams/IcesSeal";
import { JsonLd } from "@/components/seo/JsonLd";
import { DONNEES_ACCUEIL } from "@/lib/donnees-structurees";
import { TypeText } from "@/components/motion/TypeText";
import { ModuleCards } from "@/components/modules/ModuleCards";
import { ButtonLink, CtaBlocks, IndexRow, Screen, SectionHead, TextLink, ButtonPair } from "@/components/ui/primitives";
import { ARTICLES, formatDate } from "@/lib/publications";
import { BETA, EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "IntrepidCore, logiciels de calcul pour le génie civil" },
  alternates: { canonical: "/" },
};

// Intitulés courts des onglets du carrousel.
const SHORT: Record<string, string> = {
  "notre-solveur-de-structures-a-fini": "Solveur de structures",
  "remplacer-un-mailleur-de-reference": "Mailleur natif",
  "pourquoi-le-plus-petit-de-nos-modeles": "Fichier de projet",
  "trois-defauts-deux-reseaux-publics": "HEO",
  "quand-lelectricite-se-coupe-votre": "Coupures d'électricité",
  "nexus-eau-energie-intermittence": "Nexus eau-énergie",
  "cent-mille-calculs-pour-une-seule": "Fiabilité",
  "apprentissage-actif-fiabilite-hydraulique": "Apprentissage actif",
  "trois-questions-a-poser-avant-de": "Note de calcul",
};
const CAROUSEL = ARTICLES.filter((a) => a.reproduced).map((a) => ({
  slug: a.slug,
  label: SHORT[a.slug] ?? a.category,
  title: a.title,
  category: a.category,
  dateLabel: formatDate(a.date),
  cover: a.cover,
}));

const METHODE = [
  {
    titre: "Le protocole s'écrit avant le code",
    texte: "Ce qu'on mesure, contre quelle référence et avec quelle tolérance : tout est fixé avant de lancer la mesure, pour qu'un résultat ne puisse pas choisir son propre seuil.",
  },
  {
    titre: "Chaque capacité affronte une référence",
    texte: "Une solution exacte, un cas publié et un logiciel de référence reconnu : EPANET pour les réseaux d'eau, CalculiX et code_aster pour les structures, Gmsh pour le maillage.",
  },
  {
    titre: "Les écarts et les échecs sont publiés",
    texte: "Une capacité porte un statut écrit : implémentée, testée, qualifiée. Nos articles donnent les mesures, leurs dates et ce qui n'a pas marché.",
  },
  {
    titre: "Le logiciel ne promet que ce qui est prouvé",
    texte: "LCPI n'embarque une méthode qu'après sa démonstration par IntrepidLab, notre laboratoire. Un logiciel qui ne fait pas ce qu'on lui demande doit le dire.",
  },
];

export default function Home() {
  return (
    <>
      <JsonLd donnees={DONNEES_ACCUEIL} />
      {/* Ouverture : l'image vivante occupe tout l'écran ; elle accueillera la vidéo commandée. */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
        <HeroMedia image="/hero/ouverture-2400.webp" texture="/hero/ouverture-texture.jpg" alt="" />
        {/* Voile : vertical et léger sur téléphone, où le texte couvre toute la largeur ; horizontal ensuite. */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-paper/60 via-paper/45 to-paper/20 md:bg-gradient-to-r md:from-paper/85 md:via-paper/45 md:to-paper/0" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper to-paper/0" />
        <div className="shell relative grid-12 gap-y-8 pb-20 pt-[calc(var(--header-h)+4rem)] md:pb-28">
          <TypeText
            as="h1"
            cadence="titre"
            text="Des logiciels de calcul que l'on peut vérifier"
            className="col-span-12 block text-display font-light tracking-[-0.035em] text-balance lg:col-span-9"
          />
          <div className="col-span-12 lg:col-span-6">
            <p className="max-w-[46ch] text-lede text-ink-2">
              IntrepidCore conçoit LCPI, un logiciel de calcul et une plateforme d&apos;ingénierie pour l&apos;eau potable,
              l&apos;assainissement et les structures, et ICES, un standard ouvert qui permet de contrôler une note de calcul sans dépendre de la
              parole de son auteur.
            </p>
            <ButtonPair className="mt-10">
              <ButtonLink href="/produits/lcpi">Découvrir LCPI</ButtonLink>
              <ButtonLink href={EXTERNAL.beta} variant="line" external>
                Rejoindre la bêta
              </ButtonLink>
            </ButtonPair>
          </div>
        </div>
      </section>

      {/* Les trois modules de LCPI : logo au repos, image au survol, une page par module. */}
      <section className="pb-20 pt-4 md:pb-28" aria-labelledby="titre-modules">
        <div className="shell flex flex-wrap items-end justify-between gap-6 pb-10 md:pb-14">
          <TypeText as="h2" cadence="titre" id="titre-modules" text="Les modules de LCPI" className="block text-h2 font-light tracking-[-0.02em] text-balance" />
          <p className="max-w-[44ch] text-small text-ink-2">
            Trois disciplines dans un même projet, chacune avec ses moteurs et son statut de preuve publié. Choisissez un module pour le
            découvrir.
          </p>
        </div>
        <ModuleCards />
      </section>

      {/* Ce que nous construisons. */}
      <section className="pb-20 md:pb-28">
        <div className="shell">
          <SectionHead title="Deux produits, une même exigence de preuve" frappe>
            <p>
              LCPI calcule. ICES permet à n&apos;importe qui de vérifier, hors ligne et gratuitement, qu&apos;un résultat n&apos;a pas changé depuis sa
              signature. Les deux reposent sur les méthodes que notre laboratoire, IntrepidLab, met au point et prouve.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            <Link href="/produits/lcpi" className="group col-span-12 lg:col-span-8">
              <Screen
                src="/lcpi/captures/structure-3d-deplacements.webp"
                width={1920}
                height={1032}
                alt="LCPI, module Structure : vue 3D d'un complexe de tours d'essai avec la légende des déplacements nodaux."
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
              <div className="mt-6 flex items-baseline justify-between gap-6">
                <TypeText as="h3" text="LCPI" className="text-h3 font-light tracking-[-0.015em] transition-colors group-hover:text-cyan-ink" />
                <p className="text-small text-ink-3">Logiciel de Calcul et Plateforme d&apos;Ingénierie</p>
              </div>
              <p className="mt-3 max-w-[60ch] text-body text-ink-2">
                Eau potable, assainissement et structures dans un même projet, avec des moteurs de calcul qualifiés capacité par capacité.
              </p>
            </Link>
            <div className="col-span-12 flex flex-col border border-line p-6 md:p-8 lg:col-span-4">
              <div className="min-h-[340px] flex-1">
                <IcesSeal />
              </div>
              <Link href="/produits/ices" className="group mt-8 block border-t border-line pt-6">
                <TypeText as="h3" text="ICES" className="text-h3 font-light tracking-[-0.015em] transition-colors group-hover:text-cyan-ink" />
                <p className="mt-3 text-body text-ink-2">
                  Un standard ouvert de preuve de calcul. Le sceau atteste l&apos;intégrité du dossier et son origine ; il ne prétend pas attester la
                  justesse physique du modèle.
                </p>
                <p className="mt-4 text-small text-ink-3">Vérificateur de référence public depuis le 5 novembre 2026.</p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Méthode : une séquence réelle, donc numérotée. */}
      <section className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Une méthode avant le code" frappe id="methode">
            <p>
              Notre laboratoire, IntrepidLab, a lancé le 31 octobre 2026 deux programmes de recherche, l&apos;un sur les réseaux d&apos;eau,
              l&apos;autre sur les structures, avec une règle commune.
            </p>
          </SectionHead>
          <ol className="grid-12 gap-y-px">
            {METHODE.map((m, i) => (
              <li key={m.titre} data-reveal="lift" style={{ transitionDelay: `${i * 70}ms` }} className="col-span-12 border-t border-line-strong pt-6 sm:col-span-6 lg:col-span-3 lg:pr-6">
                <span className="text-small text-ink-3 tabular-nums">Étape {i + 1}</span>
                <h3 className="mt-3 text-h4 font-normal">{m.titre}</h3>
                <p className="mt-3 pb-8 text-small text-ink-2">{m.texte}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* LCPI au travail : bande sombre, capture réelle, faits datés. */}
      <section className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead title="LCPI au travail, sur un modèle d'essai de plus de cent mètres" frappe tone="night">
            <p>
              Le solveur de structures a terminé son développement le 13 décembre 2026. Douze types d&apos;analyse ont passé notre qualification
              technique. Deux vérifications restent à faire avant que le laboratoire l&apos;approuve.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            <figure className="col-span-12 lg:col-span-8">
              <div className="overflow-hidden border border-night-line">
                <Image
                  src="/lcpi/captures/structure-maillage.webp"
                  width={1920}
                  height={1032}
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  alt="LCPI, module Structure : voiles et dalles maillés d'un complexe de tours, avec le panneau de politique de maillage."
                  className="block h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 text-caption text-night-ink-2">
                Maillage des voiles et des dalles du modèle d&apos;essai, avec le panneau qui indique le générateur utilisé et la politique de
                qualité.
              </figcaption>
            </figure>
            <dl className="col-span-12 space-y-8 lg:col-span-4">
              {[
                ["12", "types d'analyse qualifiés techniquement, contre 4 début novembre."],
                ["151 / 162", "géométries de voiles où notre mailleur fait au moins aussi bien que Gmsh, l'arbitre de référence."],
                ["0", "capacité approuvée à ce jour : les mesures doivent encore être refaites par une autre personne, sur une autre machine."],
              ].map(([v, t]) => (
                <div key={v} className="border-t border-night-line pt-5">
                  <dt className="text-h2 font-light tabular-nums tracking-[-0.02em]">{v}</dt>
                  <dd className="mt-2 text-small text-night-ink-2">{t}</dd>
                </div>
              ))}
              <p className="text-caption text-night-ink-2">Mesures publiées les 16 et 17 décembre 2026, sur un poste de travail sous Windows.</p>
            </dl>
          </div>
          <div className="mt-12">
            <TextLink href="/produits/lcpi" className="text-cyan">
              Voir comment LCPI est construit
            </TextLink>
          </div>
        </div>
      </section>

      {/* Publications : carrousel dont la durée se lit dans les intitulés. */}
      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Ce que nous publions" frappe>
            <p>
              Nos articles racontent ce que le laboratoire a construit, mesuré et raté. Ils paraissent sur Medium et sur Substack, et sont repris
              ici en entier.
            </p>
          </SectionHead>
          <FeatureCarousel items={CAROUSEL} />
          <div className="mt-10">
            <TextLink href="/en-developpement">Nos initiatives en développement</TextLink>
          </div>
        </div>
      </section>

      {/* Ressources : ce que l'on peut faire ici sans attendre la bêta. */}
      <section className="border-t border-line py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Apprendre, vérifier, construire avec nous" frappe>
            <p>Un logiciel de calcul se juge aussi à ce qu&apos;il explique, à ce qu&apos;il prouve et à ceux qui travaillent avec lui.</p>
          </SectionHead>
          <ul className="border-t border-ink">
            <IndexRow href="/academy" title="IntrepidCore Academy" desc="Des tutoriels à suivre clavier en main, et des lectures pour comprendre les méthodes." meta="Apprendre" />
            <IndexRow href="/documentation" title="Aide et documentation" desc="Installer, créer un projet, lancer un calcul, comprendre un message." meta="Utiliser" />
            <IndexRow href="/confiance" title="Qualité et confiance" desc="Nos écarts avec les logiciels de référence, nos limites et ce qui manque encore." meta="Vérifier" />
            <IndexRow href="/partenaires" title="Partenaires" desc="Écoles, bureaux d'études, laboratoires, institutions : proposer un travail commun." meta="Collaborer" />
          </ul>
        </div>
      </section>

      {/* Bêta. */}
      <section className="border-t border-line bg-paper-2 py-16 md:py-20">
        <div className="shell grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <TypeText as="h2" cadence="titre" text="Essayer LCPI V1 sur un vrai projet" className="block text-h2 font-light tracking-[-0.02em] text-balance" />
            <p className="mt-5 max-w-[60ch] text-body text-ink-2">
              La bêta devait commencer le 28 décembre 2026. Elle est reportée, et nous nous en excusons : il nous reste à contrôler les trois
              modules ensemble. {BETA.places}{" "}testeurs au plus essaieront ensuite LCPI pendant un mois, sous Windows, en eau potable, en
              assainissement ou en structure.
            </p>
          </div>
          <CtaBlocks
            className="col-span-12"
            items={[
              { label: "Lire les conditions", href: EXTERNAL.betaConditions, external: true, note: "Périmètre et engagements de la bêta" },
              { label: "Suivre la bêta", href: EXTERNAL.beta, external: true, note: BETA.candidatures },
            ]}
          />
        </div>
      </section>
    </>
  );
}
