import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink, PageIntro, SectionHead, TextLink } from "@/components/ui/primitives";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "IntrepidCore conçoit à Lomé des logiciels de calcul pour l'ingénierie civile. Son laboratoire, IntrepidLab, met au point les méthodes et les prouve avant qu'elles entrent dans LCPI.",
  alternates: { canonical: "/entreprise" },
  openGraph: { images: [{ url: "/og/entreprise.png", width: 1200, height: 630, alt: "IntrepidCore" }] },
};

const REGLES = [
  ["Le protocole s'écrit avant le code", "Ce qu'on mesure, contre quoi et avec quelle tolérance est fixé avant la mesure."],
  ["Une capacité affronte trois références", "Une solution exacte, un cas publié et un logiciel de référence, avec une tolérance écrite à l'avance."],
  ["Un résultat parfait se vérifie deux fois", "Quand tout passe d'un coup, on vérifie d'abord que le juge était bien là."],
  ["Une erreur se mesure, se corrige et s'écrit", "Nos articles publient les fausses pistes, les échecs et les chiffres à refaire."],
];

/* Profils vérifiés le 18 décembre 2026 : LinkedIn depuis le compte du CEO (relation directe, poste chez
   IntrepidCore indiqué sur le profil), GitHub par les membres de l'organisation intrepidcore. */
const FONDATEURS: { nom: string; role: string; texte: string; liens: [string, string][] }[] = [
  {
    nom: "Serge TABE DJATO",
    role: "CEO, Lead Vision et Architecture",
    texte: "Signe les publications d'IntrepidCore et dirige la recherche d'IntrepidLab.",
    liens: [
      ["LinkedIn", "https://www.linkedin.com/in/sergetabedjato/"],
      ["GitHub", "https://github.com/prodeka"],
      ["Medium", EXTERNAL.medium],
      ["Substack", EXTERNAL.substack],
    ],
  },
  {
    nom: "Emmanuel Titchanda YAOUTIR",
    role: "CTO",
    texte: "Responsable du produit, de l'infrastructure de développement et de la mise en production.",
    liens: [
      ["LinkedIn", "https://www.linkedin.com/in/emmanuel-yaoutir-21513528b/"],
      ["GitHub", "https://github.com/kyojuro2005"],
    ],
  },
];

export default function EntreprisePage() {
  return (
    <>
      <PageIntro
        title="Une jeune équipe d'ingénieurs, à Lomé, qui construit ses propres moteurs de calcul"
        lede="IntrepidCore conçoit des logiciels de calcul pour l'ingénierie civile. Nous voulons des outils dont chaque capacité a un domaine de validité écrit, et une preuve qu'un tiers peut rejouer."
      />

      <section className="py-20 md:py-28">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 space-y-6 text-body text-ink-2 lg:col-span-6">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-ink text-balance">Pourquoi construire nos propres moteurs</h2>
            <p>
              Les ingénieurs qui dimensionnent un réseau d&apos;eau, un réseau d&apos;assainissement ou un bâtiment dépendent de logiciels dont ils ne
              peuvent pas vérifier les limites. Nous construisons LCPI pour que chaque résultat dise quelle capacité l&apos;a produit, et jusqu&apos;où
              cette capacité a été vérifiée.
            </p>
            <p>
              Les logiciels libres reconnus, EPANET, CalculiX, code_aster et Gmsh, restent nos références : nous comparons notre calcul au leur, et
              nous publions les écarts. Ils ne sont pas livrés dans l&apos;installation standard de LCPI ; ils servent à part, comme outils de
              contrôle.
            </p>
            <p>
              ICES, notre second produit, est un standard ouvert : il permet à un bailleur, un bureau de contrôle ou un régulateur de vérifier
              qu&apos;une note de calcul n&apos;a pas changé depuis sa signature, sans dépendre de la parole de son auteur.
            </p>
          </div>
          <figure className="col-span-12 lg:col-span-5 lg:col-start-8">
            <Image
              src="/lcpi/captures/structure-maillage-qualite.webp"
              width={1920}
              height={1032}
              alt="LCPI, panneau de qualité du maillage sur un complexe de tours d'essai."
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="h-auto w-full border border-line"
            />
            <figcaption className="mt-3 text-caption text-ink-3">Qualité du maillage dans LCPI, sur le modèle d&apos;essai du programme de structures.</figcaption>
          </figure>
        </div>
      </section>

      <section id="methode" className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="IntrepidLab, le laboratoire qui prouve avant que le logiciel promette">
            <p>
              IntrepidLab met au point les méthodes de calcul et les prouve ; LCPI ne les embarque qu&apos;ensuite. Le 31 octobre 2026, il a lancé
              deux programmes : Intrepid Hydraulic Intelligence pour les réseaux d&apos;eau et Intrepid Structural Mechanics pour les structures.
            </p>
          </SectionHead>
          <ul className="grid-12 gap-y-8">
            {REGLES.map(([t, d]) => (
              <li key={t} className="col-span-12 border-t border-line-strong pt-6 sm:col-span-6 lg:col-span-3 lg:pr-4">
                <h3 className="text-h4 font-normal">{t}</h3>
                <p className="mt-3 text-small text-ink-2">{d}</p>
              </li>
            ))}
          </ul>
          <p className="mt-12 max-w-[66ch] text-body text-ink-2">
            Le vocabulaire de nos statuts est fixe : une capacité est implémentée, testée, qualifiée, expérimentale, partielle ou prévue. Aucune
            n&apos;est encore approuvée : l&apos;approbation demande que nos mesures soient refaites par une autre personne, sur une autre machine.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Les fondateurs" id="fondateurs">
            <p>IntrepidCore est porté par deux cofondateurs, à Lomé.</p>
          </SectionHead>
          <ul className="grid-12 gap-y-8">
            {FONDATEURS.map((f) => (
              <li key={f.nom} className="col-span-12 border-t border-ink pt-6 md:col-span-6">
                <h3 className="text-h3 font-light tracking-[-0.015em]">{f.nom}</h3>
                <p className="mt-1 text-small text-ink-3">{f.role}</p>
                <p className="mt-4 max-w-[48ch] text-body text-ink-2">{f.texte}</p>
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2" aria-label={`Profils publics de ${f.nom}`}>
                  {f.liens.map(([label, href]) => (
                    <li key={href}>
                      <a href={href} target="_blank" rel="noopener noreferrer" className="link-trace text-small text-cyan-ink">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-paper-2 py-16 md:py-20">
        <div className="shell flex flex-wrap items-end justify-between gap-8">
          <div>
            <h2 className="text-h2 font-light tracking-[-0.02em]">Suivre notre travail</h2>
            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
              <TextLink href="/publications">Lire nos publications</TextLink>
              <TextLink href="/en-developpement">Ce que nous étudions</TextLink>
              <TextLink href={EXTERNAL.linkedin}>Page LinkedIn</TextLink>
            </div>
          </div>
          <ButtonLink href="/contact">Nous écrire</ButtonLink>
        </div>
      </section>
    </>
  );
}
