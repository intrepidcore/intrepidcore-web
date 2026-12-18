import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoopSolver } from "@/components/diagrams/LoopSolver";
import { ArticleCard } from "@/components/publications/ArticleCard";
import { ButtonLink, Screen, SectionHead, TextLink } from "@/components/ui/primitives";
import { ARTICLES } from "@/lib/publications";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "IntrepidCore, logiciels de calcul pour l'ingénierie civile" },
  alternates: { canonical: "/" },
};

const METHODE = [
  {
    titre: "Le protocole s'écrit avant le code",
    texte: "Ce qu'on mesure, contre quelle référence et avec quelle tolérance : tout est fixé avant de lancer la mesure, pour qu'un résultat ne puisse pas choisir son propre seuil.",
  },
  {
    titre: "Chaque capacité affronte une référence",
    texte: "Une solution exacte, un cas publié et un logiciel de référence reconnu : EPANET pour les réseaux d'eau, CalculiX et code_aster pour les structures, Gmsh pour le maillage.",
  },
  {
    titre: "Les écarts et les échecs sont publiés",
    texte: "Une capacité porte un statut écrit : implémentée, testée, qualifiée. Nos articles donnent les mesures, leurs dates et ce qui n'a pas marché.",
  },
  {
    titre: "Le logiciel ne promet que ce qui est prouvé",
    texte: "LCPI n'embarque une méthode qu'après sa démonstration par IntrepidLab, notre laboratoire. Un logiciel qui ne fait pas ce qu'on lui demande doit le dire.",
  },
];

export default function Home() {
  const [featured, ...rest] = ARTICLES.filter((a) => a.reproduced);
  return (
    <>
      {/* Ouverture : ce que nous faisons, et un calcul qui converge sous vos yeux. */}
      <section className="pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <div className="shell grid-12 gap-y-12 pb-16 md:pb-24">
          <h1 className="col-span-12 text-display font-light tracking-[-0.035em] text-balance lg:col-span-11">
            Des logiciels de calcul que l&apos;on peut vérifier.
          </h1>
          <div className="col-span-12 lg:col-span-5 lg:pt-4">
            <p className="max-w-[46ch] text-lede text-ink-2">
              IntrepidCore conçoit à Lomé LCPI, un logiciel de calcul et une plateforme d&apos;ingénierie pour l&apos;eau potable,
              l&apos;assainissement et les structures, et ICES, un standard ouvert qui permet de contrôler une note de calcul sans dépendre de la
              parole de son auteur.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/produits/lcpi">Découvrir LCPI</ButtonLink>
              <ButtonLink href={EXTERNAL.beta} variant="line" external>
                Rejoindre la bêta
              </ButtonLink>
            </div>
          </div>
          <figure className="col-span-12 border border-line bg-paper-2 p-5 md:p-7 lg:col-span-6 lg:col-start-7">
            <LoopSolver />
            <figcaption className="mt-4 border-t border-line pt-4 text-caption text-ink-3">
              Calcul exécuté dans votre navigateur : méthode de Hardy Cross sur la topologie publique à deux boucles d&apos;Alperovits et
              Shamir. Illustration du principe, pas le moteur de LCPI.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Ce que nous construisons. */}
      <section className="pb-20 md:pb-28">
        <div className="shell">
          <SectionHead title="Deux produits, une même exigence de preuve.">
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
                alt="LCPI, module Structure : vue 3D d'un complexe de tours d'essai avec la légende des déplacements nodaux."
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
              <div className="mt-6 flex items-baseline justify-between gap-6">
                <h3 className="text-h3 font-light tracking-[-0.015em] transition-colors group-hover:text-cyan-ink">LCPI</h3>
                <p className="text-small text-ink-3">Logiciel de Calcul et Plateforme d&apos;Ingénierie</p>
              </div>
              <p className="mt-3 max-w-[60ch] text-body text-ink-2">
                Eau potable, assainissement et structures dans un même projet, avec des moteurs de calcul qualifiés capacité par capacité.
              </p>
            </Link>
            <Link href="/produits/ices" className="group col-span-12 flex flex-col border border-line p-6 transition-colors hover:border-ink md:p-8 lg:col-span-4">
              <div className="flex items-center gap-3 text-small text-ink-3">
                <span>Calcul</span>
                <span aria-hidden className="h-px flex-1 bg-line" />
                <span>Sceau</span>
                <span aria-hidden className="h-px flex-1 bg-line" />
                <span>Vérification</span>
              </div>
              <h3 className="mt-auto pt-16 text-h3 font-light tracking-[-0.015em] transition-colors group-hover:text-cyan-ink">ICES</h3>
              <p className="mt-3 text-body text-ink-2">
                Un standard ouvert de preuve de calcul. Le sceau atteste l&apos;intégrité du dossier et son origine ; il ne prétend pas attester la
                justesse physique du modèle.
              </p>
              <p className="mt-6 text-small text-ink-3">Vérificateur de référence public depuis le 5 novembre 2026.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Méthode : une séquence réelle, donc numérotée. */}
      <section className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Une méthode avant le code." id="methode">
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
          <SectionHead title="LCPI au travail, sur un modèle d'essai de plus de cent mètres." tone="night">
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
                  alt="LCPI, module Structure : voiles et dalles maillés d'un complexe de tours, avec le panneau de politique de maillage."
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
                ["0", "capacité approuvée à ce jour : les mesures doivent encore être refaites par une autre personne, sur une autre machine."],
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

      {/* Publications. */}
      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Ce que nous publions.">
            <p>
              Nos articles racontent ce que le laboratoire a construit, mesuré et raté. Ils paraissent sur Medium et sur Substack, et sont repris
              ici en entier.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-12">
            <div className="col-span-12 lg:col-span-7">{featured ? <ArticleCard a={featured} size="large" /> : null}</div>
            <ul className="col-span-12 lg:col-span-4 lg:col-start-9">
              {rest.slice(0, 4).map((a) => (
                <li key={a.slug} className="border-t border-line py-6 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-6">
                  <ArticleCard a={a} />
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href="/publications">Toutes les publications</TextLink>
            <TextLink href="/en-developpement">Nos initiatives en développement</TextLink>
          </div>
        </div>
      </section>

      {/* Bêta. */}
      <section className="border-t border-line bg-paper-2 py-16 md:py-20">
        <div className="shell grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">Essayer LCPI V1 sur un vrai projet.</h2>
            <p className="mt-5 max-w-[60ch] text-body text-ink-2">
              Au plus 25 testeurs l&apos;utilisent du 28 décembre 2026 au 28 janvier 2027, sous Windows, en eau potable, en assainissement ou en
              structure. L&apos;équipe étudie chaque candidature et répond par courriel au plus tard le 26 décembre.
            </p>
          </div>
          <div className="col-span-12 flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <ButtonLink href={EXTERNAL.beta} external>
              Déposer une candidature
            </ButtonLink>
            <ButtonLink href={EXTERNAL.betaConditions} variant="line" external>
              Lire les conditions
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
