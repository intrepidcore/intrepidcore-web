import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink, ButtonPair, PageIntro, SectionHead, TextLink } from "@/components/ui/primitives";
import { SubNav } from "@/components/ui/SubNav";
import { FONDATEURS, MEMBRES, type Membre } from "@/content/equipe";
import { POSTES } from "@/lib/rubriques-futures";
import { EXTERNAL } from "@/lib/site";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "vision", label: "Vision" },
  { id: "principes", label: "Principes" },
  { id: "equipe", label: "Équipe" },
  { id: "travail", label: "Manière de travailler" },
  { id: "methode", label: "Recherche" },
  { id: "rejoindre", label: "Rejoindre l'équipe" },
];

export const metadata: Metadata = {
  title: "L'entreprise et son équipe d'ingénieurs",
  description:
    "L'équipe, la vision et les principes d'IntrepidCore, qui conçoit des logiciels de calcul pour l'ingénierie civile, et son laboratoire IntrepidLab.",
  alternates: { canonical: "/entreprise" },
  openGraph: { images: [{ url: "/og/entreprise.png", width: 1200, height: 630, alt: "IntrepidCore" }] },
};

const REGLES = [
  ["Le protocole s'écrit avant le code", "Ce qu'on mesure, contre quoi et avec quelle tolérance est fixé avant la mesure."],
  ["Une capacité affronte trois références", "Une solution exacte, un cas publié et un logiciel de référence, avec une tolérance écrite à l'avance."],
  ["Un résultat parfait se vérifie deux fois", "Quand tout passe d'un coup, on vérifie d'abord que le juge était bien là."],
  ["Une erreur se mesure, se corrige et s'écrit", "Nos articles publient les fausses pistes, les échecs et les chiffres à refaire."],
];

/** Monogramme : il remplace un portrait tant que la personne n'en a pas fourni et autorisé un. */
function Visage({ m, className }: { m: Membre; className?: string }) {
  if (m.portrait) return <Image src={m.portrait.src} alt={m.portrait.alt} width={800} height={1000} sizes="11rem" className={cn("aspect-[4/5] w-full object-cover", className)} />;
  return (
    <span aria-hidden className={cn("flex items-center justify-center bg-paper-3 font-light tracking-[-0.04em] text-ink-2", className)}>
      {m.initiales}
    </span>
  );
}

function Profils({ m }: { m: Membre }) {
  return m.liens.length ? (
    <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2" aria-label={`Profils publics de ${m.nom}`}>
      {m.liens.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-trace text-small text-cyan-ink">
            {l.nom}
          </a>
        </li>
      ))}
    </ul>
  ) : null;
}

const TRAVAIL = [
  ["Nous partons des conditions réelles", "Une eau distribuée par intermittence, des capteurs rares, un courant qui se coupe : un calcul qui ignore ces faits donne un résultat présentable et faux."],
  ["Rien n'est terminé sans preuve", "Une capacité n'est déclarée finie qu'avec ses essais, le résultat mesuré et la commande qui permet de le rejouer."],
  ["Nous publions aussi ce qui a raté", "Fausses pistes, comparaisons à refaire, recherche de fuites qui échoue : nos articles le racontent, avec les chiffres."],
];

export default function EntreprisePage() {
  return (
    <>
      <PageIntro
        title="Une jeune équipe d'ingénieurs qui construit ses propres moteurs de calcul"
        lede="IntrepidCore conçoit des logiciels de calcul pour l'ingénierie civile. Nous voulons des outils dont chaque capacité a un domaine de validité écrit, et une preuve qu'un tiers peut rejouer."
      />

      <SubNav items={SECTIONS} label="Sections de la page Entreprise" />

      <section id="vision" className="py-20 md:py-28">
        <div className="shell grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-7">
            <h2 className="text-small text-ink-3">Notre vision</h2>
            <p className="mt-4 text-h2 font-light tracking-[-0.02em] text-balance">
              Devenir la plateforme de référence de l&apos;ingénierie numérique en Afrique francophone, reconnue pour la qualité de ses outils.
            </p>
          </div>
          <div className="col-span-12 self-end border-t border-ink pt-6 lg:col-span-4 lg:col-start-9">
            <h2 className="text-small text-ink-3">Notre mission</h2>
            <p className="mt-4 text-lede text-ink-2">
              Donner aux ingénieurs et aux décideurs d&apos;Afrique de l&apos;Ouest des outils accessibles, pensés pour leur contexte, afin de concevoir,
              construire et gérer des infrastructures durables.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-20 md:py-28">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 space-y-6 text-body text-ink-2 lg:col-span-6">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-ink text-balance">Pourquoi construire nos propres moteurs</h2>
            <p>
              Les ingénieurs qui dimensionnent un réseau d&apos;eau, un réseau d&apos;assainissement ou un bâtiment dépendent de logiciels dont ils ne
              peuvent pas vérifier les limites. Nous construisons LCPI pour que chaque résultat dise quelle capacité l&apos;a produit, et jusqu&apos;où
              cette capacité a été vérifiée.
            </p>
            <p>
              Les logiciels libres reconnus, EPANET, CalculiX, code_aster et Gmsh, restent nos références : nous comparons notre calcul au leur, et
              nous publions les écarts. Ils ne sont pas livrés dans l&apos;installation standard de LCPI ; ils servent à part, comme outils de
              contrôle.
            </p>
            <p>
              ICES, notre second produit, est un standard ouvert : il permet à un bailleur, un bureau de contrôle ou un régulateur de vérifier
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

      <section id="principes" className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Nos principes d'ingénierie" frappe>
            <p>Quatre règles, les mêmes pour chaque module. Elles coûtent du temps et nous les gardons.</p>
          </SectionHead>
          <ol className="grid-12 gap-y-px">
            {REGLES.map(([t, d], i) => (
              <li key={t} className={cn("col-span-12 border-t border-line-strong py-8 md:col-span-6", i % 2 ? "md:pl-8" : "md:pr-8")}>
                <h3 className="text-h3 font-light tracking-[-0.015em] text-balance">{t}</h3>
                <p className="mt-3 max-w-[52ch] text-body text-ink-2">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="equipe" className="scroll-mt-12 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Les personnes qui construisent IntrepidCore" frappe>
            <p>Deux cofondateurs, une responsabilité technique et une responsabilité financière. Une petite équipe, où chacun répond de ce qu&apos;il livre.</p>
          </SectionHead>

          <h3 id="fondateurs" className="text-small text-ink-3">Les fondateurs</h3>
          <ul className="mt-5 grid-12 gap-y-14">
            {FONDATEURS.map((m, i) => (
              <li key={m.id} className={cn("col-span-12 grid gap-6 sm:grid-cols-[11rem_1fr] md:gap-8 lg:col-span-6", i ? "lg:pl-4" : "lg:pr-4")}>
                <Visage m={m} className="aspect-[4/5] w-36 text-h1 sm:w-full" />
                <div className="border-t border-ink pt-5">
                  <h4 className="text-h3 font-light tracking-[-0.015em] text-balance">{m.nom}</h4>
                  <p className="mt-2 text-small text-ink">Cofondateur</p>
                  <p className="text-small text-ink-3">{m.fonction}</p>
                  <p className="mt-4 text-body text-ink-2">{m.contribution}</p>
                  <Profils m={m} />
                </div>
              </li>
            ))}
          </ul>

          <h3 className="mt-20 text-small text-ink-3">L&apos;équipe</h3>
          <ul className="mt-5 border-t border-ink">
            {MEMBRES.map((m) => (
              <li key={m.id} className="grid-12 items-center gap-y-4 border-b border-line py-8">
                <div className="col-span-12 flex items-start gap-5 lg:col-span-5">
                  {m.nom ? <Visage m={m} className="aspect-[4/5] w-16 shrink-0 text-h4" /> : null}
                  <div>
                    <h4 className="text-h3 font-light tracking-[-0.015em] text-balance">{m.nom ?? m.fonction}</h4>
                    {m.nom ? <p className="mt-1 text-small text-ink-3">{m.fonction}</p> : null}
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-6 lg:col-start-7">
                  <p className="max-w-[56ch] text-body text-ink-2">{m.contribution}</p>
                  <Profils m={m} />
                </div>
              </li>
            ))}
          </ul>
          {MEMBRES.some((m) => !m.nom) ? (
            <p className="mt-5 max-w-[66ch] text-small text-ink-3">Nous publions un nom, un portrait ou un profil après l&apos;accord de la personne. En attendant, sa fonction est présentée seule.</p>
          ) : null}
        </div>
      </section>

      <section id="travail" className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-4">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance lg:sticky lg:top-[calc(var(--header-h)+5rem)]">Notre manière de travailler</h2>
          </div>
          <ul className="col-span-12 lg:col-span-7 lg:col-start-6">
            {TRAVAIL.map(([t, d]) => (
              <li key={t} className="border-t border-night-line py-8">
                <h3 className="text-h3 font-light tracking-[-0.015em] text-balance">{t}</h3>
                <p className="mt-3 max-w-[60ch] text-body text-night-ink-2">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="methode" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="IntrepidLab, le laboratoire qui prouve avant que le logiciel promette">
            <p>
              IntrepidLab met au point les méthodes de calcul et les prouve ; LCPI ne les embarque qu&apos;ensuite. Le 31 octobre 2026, il a lancé
              deux programmes : Intrepid Hydraulic Intelligence pour les réseaux d&apos;eau et Intrepid Structural Mechanics pour les structures.
            </p>
          </SectionHead>
          <div className="grid-12 gap-y-10">
            <p className="col-span-12 text-body text-ink-2 lg:col-span-6">
              Une méthode passe du laboratoire au logiciel avec son statut, jamais sans. Aucune n&apos;est encore approuvée : l&apos;approbation demande que
              nos mesures soient refaites par une autre personne, sur une autre machine.
            </p>
            <ul className="col-span-12 space-y-3 lg:col-span-4 lg:col-start-9">
              <li>
                <TextLink href="/confiance">Nos mesures et nos limites</TextLink>
              </li>
              <li>
                <TextLink href="/publications">Nos publications</TextLink>
              </li>
              <li>
                <TextLink href="/en-developpement">Ce que nous étudions</TextLink>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="rejoindre" className="border-t border-line bg-paper-2 py-20 md:py-28">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-6">
            <h2 className="text-h2 font-light tracking-[-0.02em]">Rejoindre l&apos;équipe</h2>
            {POSTES.length ? (
              <p className="mt-5 max-w-[52ch] text-body text-ink-2">
                {POSTES.length > 1 ? `${POSTES.length} postes sont ouverts.` : "Un poste est ouvert."} Chaque offre dit la mission, les conditions et les étapes.
              </p>
            ) : (
              <p className="mt-5 max-w-[52ch] text-body text-ink-2">
                Aucun poste n&apos;est ouvert aujourd&apos;hui. Les prochains seront annoncés ici et sur notre page LinkedIn, avec la mission et les conditions.
              </p>
            )}
          </div>
          <div className="col-span-12 self-end lg:col-span-5 lg:col-start-8">
            <ButtonPair>
              {POSTES.length ? <ButtonLink href="/carrieres">Voir les postes</ButtonLink> : <ButtonLink href={EXTERNAL.linkedin} external>Suivre sur LinkedIn</ButtonLink>}
              <ButtonLink href="/partenaires" variant="line">
                Travailler en partenariat
              </ButtonLink>
            </ButtonPair>
          </div>
        </div>
      </section>
    </>
  );
}
