import type { Metadata } from "next";
import Link from "next/link";
import { Catalogue } from "@/components/recherche/Catalogue";
import { ButtonLink, ButtonPair, SectionHead, TextLink } from "@/components/ui/primitives";
import { TypeText } from "@/components/motion/TypeText";
import { LIEN_PRODUIT, NOM_PRODUIT } from "@/lib/produits";
import { CATALOGUE, NIVEAUX, PARCOURS, TUTORIELS } from "@/lib/university";

export const metadata: Metadata = {
  title: { absolute: "IntrepidCore University, tutoriels et parcours techniques" },
  description: "L'espace d'apprentissage technique d'IntrepidCore : tutoriels, parcours et lectures pour apprendre LCPI, ICES et les méthodes de calcul qui les portent.",
  alternates: { canonical: "/university" },
  openGraph: { images: [{ url: "/og/university.png", width: 1200, height: 630, alt: "IntrepidCore University" }] },
};

/** Un parcours dessiné comme une conduite : une station par thème, pleine quand un tutoriel existe. */
function Parcours({ p }: { p: (typeof PARCOURS)[number] }) {
  const tutos = TUTORIELS.filter((t) => t.parcours === p.id);
  return (
    <li className="grid-12 gap-y-6 border-t border-night-line py-10">
      <div className="col-span-12 lg:col-span-4">
        <h3 className="text-h3 font-light tracking-[-0.015em]">{p.nom}</h3>
        <p className="mt-3 max-w-[40ch] text-small text-night-ink-2">{p.but}</p>
        <p className="mt-4 text-caption text-night-ink-2">
          {tutos.length ? `${tutos.length} ${tutos.length > 1 ? "tutoriels en ligne" : "tutoriel en ligne"}, la suite est en préparation` : "En préparation, aucun tutoriel publié"}
        </p>
      </div>
      <ol className="col-span-12 grid gap-x-0 sm:grid-cols-2 lg:col-span-8 lg:flex">
        {p.themes.map((theme) => {
          const ici = tutos.filter((t) => t.domaine === theme);
          return (
            <li key={theme} className="relative pb-6 pl-6 lg:flex-1 lg:pb-0 lg:pl-0 lg:pr-4 lg:pt-7">
              <span aria-hidden className="absolute bottom-0 left-[5px] top-0 w-px bg-night-line lg:bottom-auto lg:left-0 lg:right-0 lg:top-[5px] lg:h-px lg:w-auto" />
              <span aria-hidden className={`absolute left-0 top-1.5 h-[11px] w-[11px] lg:top-0 ${ici.length ? "bg-cyan" : "border border-night-ink-2 bg-night"}`} />
              <p className="text-small text-night-ink">{theme}</p>
              {ici.map((t) => (
                <Link key={t.slug} href={`/university/${t.slug}`} className="mt-1 block py-1 text-small text-cyan underline underline-offset-4">
                  {t.titre}
                </Link>
              ))}
            </li>
          );
        })}
      </ol>
    </li>
  );
}

export default function UniversityPage() {
  const premier = TUTORIELS[0];
  return (
    <>
      <section className="pt-[calc(var(--header-h)+3.5rem)] md:pt-[calc(var(--header-h)+6rem)]">
        <div className="shell grid-12 gap-y-10 pb-16 md:pb-20">
          <div className="col-span-12 lg:col-span-8">
            <TypeText as="h1" cadence="titre" text="IntrepidCore University" className="block text-h1 font-light tracking-[-0.03em] text-balance" />
            <p className="mt-8 max-w-[52ch] text-lede text-ink-2">
              Notre espace d&apos;apprentissage technique. On y apprend à utiliser nos logiciels, et surtout à comprendre les calculs qu&apos;ils font.
            </p>
            <ButtonPair className="mt-10">
              {premier ? <ButtonLink href={`/university/${premier.slug}`}>Commencer un tutoriel</ButtonLink> : null}
              <ButtonLink href="#catalogue" variant="line">
                Parcourir le catalogue
              </ButtonLink>
            </ButtonPair>
          </div>
          <div className="col-span-12 self-end lg:col-span-3 lg:col-start-10">
            <dl className="divide-y divide-line border-y border-line">
              {[
                [String(TUTORIELS.length), TUTORIELS.length > 1 ? "tutoriels à suivre" : "tutoriel à suivre"],
                [String(CATALOGUE.length - TUTORIELS.length), "lectures scientifiques"],
                [String(PARCOURS.length), "parcours prévus"],
              ].map(([n, t]) => (
                <div key={t} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-small text-ink-2">{t}</dt>
                  <dd className="text-h4 font-light tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="parcours" className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead title="Quatre parcours, publiés étape par étape" tone="night" frappe>
            <p>
              Un carré plein marque un tutoriel en ligne, un carré vide un thème prévu. Les tutoriels LCPI paraîtront progressivement, une fois
              rejoués sur la version distribuée.
            </p>
          </SectionHead>
          <ul>
            {PARCOURS.map((p) => (
              <Parcours key={p.id} p={p} />
            ))}
          </ul>
        </div>
      </section>

      <section id="catalogue" className="scroll-mt-10 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Le catalogue">
            <p>Les tutoriels se suivent clavier en main. Les lectures sont nos articles : elles expliquent la méthode et ses limites.</p>
          </SectionHead>
          <Catalogue ressources={CATALOGUE} niveaux={NIVEAUX} />
        </div>
      </section>

      <section className="bg-paper-2 py-20 md:py-28">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">Comment un tutoriel entre dans ce catalogue</h2>
          </div>
          <ul className="col-span-12 space-y-6 text-body text-ink-2 lg:col-span-6 lg:col-start-7">
            <li className="border-t border-line-strong pt-5">La manipulation est refaite du début à la fin sur la version indiquée, avec des fichiers que vous pouvez ouvrir.</li>
            <li className="border-t border-line-strong pt-5">La page dit le niveau, la durée, ce qu&apos;il faut savoir avant, et ce que vous saurez faire après.</li>
            <li className="border-t border-line-strong pt-5">
              Quand le logiciel change, la date et la version changent aussi. Les changements sont suivis dans <TextLink href="/nouveautes" className="text-body">Nouveautés</TextLink>.
            </li>
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 md:col-span-6 lg:col-span-5">
            <h2 className="text-h3 font-light tracking-[-0.015em]">Ce que University n&apos;est pas</h2>
            <p className="mt-3 max-w-[50ch] text-body text-ink-2">
              IntrepidCore University n&apos;est pas un établissement universitaire. Elle ne délivre ni diplôme, ni certification reconnue par un État.
              C&apos;est un espace de formation ouvert, porté par l&apos;équipe qui écrit les logiciels.
            </p>
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-8">
            <h2 className="text-h3 font-light tracking-[-0.015em]">Vous enseignez ?</h2>
            <p className="mt-3 max-w-[50ch] text-body text-ink-2">Nous cherchons des écoles et des centres de formation pour écrire des exercices à partir de cas locaux.</p>
            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
              <TextLink href="/partenaires#enseignement">Écoles et centres de formation</TextLink>
              {(["aep", "structure", "assainissement"] as const).map((p) => (
                <TextLink key={p} href={LIEN_PRODUIT[p]}>
                  {NOM_PRODUIT[p]}
                </TextLink>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
