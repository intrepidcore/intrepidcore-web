import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro, SectionHead, Status, TextLink } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "En développement",
  description:
    "Les initiatives qu'IntrepidCore étudie sans les proposer encore : Nenist, supervision des réseaux d'eau, et IgnisCore, valorisation énergétique de la biomasse. Aucune n'est disponible.",
  alternates: { canonical: "/en-developpement" },
  openGraph: { images: [{ url: "/og/en-developpement.png", width: 1200, height: 630, alt: "En développement" }] },
};

function Initiative({
  id,
  nom,
  domaine,
  statut,
  photo,
  credit,
  children,
  questions,
  reverse,
}: {
  id: string;
  nom: string;
  domaine: string;
  statut: string;
  photo: { src: string; w: number; h: number; alt: string };
  credit: React.ReactNode;
  children: React.ReactNode;
  questions: string[];
  reverse?: boolean;
}) {
  return (
    <article id={id} className="py-20 md:py-28">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-ink pt-8">
          <div>
            <p className="text-small text-ink-3">{domaine}</p>
            <h2 className="mt-2 text-h1 font-light tracking-[-0.03em]">{nom}</h2>
          </div>
          <Status tone="pending">{statut}</Status>
        </div>
        <div className={`grid-12 mt-12 gap-y-10 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
          <figure className="col-span-12 lg:col-span-6">
            <Image src={photo.src} width={photo.w} height={photo.h} alt={photo.alt} sizes="(min-width: 1024px) 50vw, 100vw" className="h-auto w-full" />
            <figcaption className="mt-3 text-caption text-ink-3">{credit}</figcaption>
          </figure>
          <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-5 lg:col-start-8">
            {children}
            <div className="border-t border-line pt-6">
              <h3 className="text-small text-ink-3">Questions ouvertes</h3>
              <ul className="mt-4 space-y-3">
                {questions.map((q) => (
                  <li key={q} className="flex gap-3 text-small text-ink">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 bg-cyan" />
                    {q}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function EnDeveloppementPage() {
  return (
    <>
      <PageIntro
        title="Ce que nous étudions, sans le proposer encore."
        lede="Deux initiatives au stade de la conception. Elles ne sont ni disponibles, ni datées : nous les présentons pour montrer où mène notre travail, et ce qu'il reste à prouver."
      />

      <section className="bg-paper-2 py-14">
        <div className="shell grid-12 gap-y-6">
          <p className="col-span-12 text-body text-ink-2 lg:col-span-7">
            Une initiative ne devient un produit qu&apos;après avoir suivi la même règle que LCPI : un protocole écrit avant le code, des
            références publiques, des résultats publiés avec leurs limites. Tant que ce n&apos;est pas fait, nous n&apos;annonçons ni capacité, ni
            date de sortie.
          </p>
          <nav aria-label="Initiatives" className="col-span-12 flex flex-wrap gap-x-8 gap-y-3 lg:col-span-4 lg:col-start-9 lg:justify-end">
            <TextLink href="#nenist">Nenist</TextLink>
            <TextLink href="#igniscore">IgnisCore</TextLink>
            <TextLink href="#axes">Axes de recherche de LCPI</TextLink>
          </nav>
        </div>
      </section>

      <Initiative
        id="nenist"
        nom="Nenist"
        domaine="Supervision des réseaux de distribution d'eau"
        statut="Conception et spécification"
        photo={{ src: "/photos/chateau-eau-kara.webp", w: 1800, h: 1350, alt: "Château d'eau d'un hôpital à Kara, au Togo." }}
        credit={
          <>
            Château d&apos;eau à Kara, au Togo. Photographie de Tchamdjad,{" "}
            <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_d%27eau_%C3%A0_kara_au_Togo.jpg" target="_blank" rel="noopener noreferrer">
              Wikimedia Commons
            </a>
            , licence{" "}
            <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">
              CC BY-SA 4.0
            </a>
            , redimensionnée.
          </>
        }
        questions={[
          "Comment représenter un réseau, ses capteurs et ses interventions de façon que chaque donnée garde sa provenance ?",
          "Quelles mesures de terrain suffisent pour estimer l'état d'un réseau là où il n'y a pas de capteur ?",
          "Comment confier à LCPI les calculs lourds sans dupliquer ses moteurs ?",
        ]}
      >
        <p>
          Nenist est pensé pour les exploitants de réseaux d&apos;eau potable : relier les mesures de terrain, capteurs et télégestion, à un
          modèle vivant du réseau, et confier à LCPI les calculs que ce suivi demande.
        </p>
        <p>
          L&apos;initiative est au stade de la conception. Aucun développement de production n&apos;est engagé : il attend que LCPI ait franchi ses
          prochaines étapes de qualification, puisque Nenist en dépendrait pour calculer.
        </p>
      </Initiative>

      <div className="shell">
        <div className="rule" />
      </div>

      <Initiative
        id="igniscore"
        nom="IgnisCore"
        domaine="Valorisation énergétique de la biomasse"
        statut="En pause"
        reverse
        photo={{ src: "/photos/briquettes-biomasse.webp", w: 1800, h: 1200, alt: "Briquettes de bois compressé issues de biomasse arbustive." }}
        credit={
          <>
            Briquettes de biomasse compressée, Namibie. Photographie du projet Bush Control and Biomass Utilisation de la GIZ,{" "}
            <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Compressed_wood_briquettes_from_bush_biomass_Namibia.jpg" target="_blank" rel="noopener noreferrer">
              Wikimedia Commons
            </a>
            , licence{" "}
            <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">
              CC BY-SA 4.0
            </a>
            , redimensionnée.
          </>
        }
        questions={[
          "Quelles données de caractérisation des biomasses locales sont publiques et fiables ?",
          "Quelles installations de conversion, séchage, carbonisation ou méthanisation, méritent un outil de dimensionnement dédié ?",
        ]}
      >
        <p>
          IgnisCore part d&apos;une question d&apos;ingénieur : à partir de résidus agricoles et forestiers disponibles localement, quelle
          installation de conversion dimensionner, et pour quelle énergie ?
        </p>
        <p>
          L&apos;initiative est en pause. L&apos;équipe concentre ses moyens sur LCPI et sur ICES ; aucun travail de développement n&apos;est en cours
          sur IgnisCore, et nous n&apos;annonçons aucun calendrier.
        </p>
      </Initiative>

      <section id="axes" className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead title="Les axes de recherche qui nourrissent LCPI." tone="night">
            <p>
              Ces travaux d&apos;IntrepidLab ne sont pas encore intégrés au logiciel. Chacun est décrit dans un article, avec son statut exact.
            </p>
          </SectionHead>
          <ul className="grid-12 gap-y-10">
            {[
              ["Fiabilité des réseaux d'eau", "Spécifiée, implémentation à faire", "Réduire le nombre de calculs exacts qu'exige une probabilité de défaillance faible. Sur un prototype et un réseau d'essai public, 34 calculs ont suffi au lieu de 50 000 ; rien n'est encore qualifié.", "/publications/apprentissage-actif-fiabilite-hydraulique"],
              ["Coupures d'électricité", "Programme de recherche", "Dimensionner réservoirs et pompes pour des réseaux dont l'alimentation électrique s'interrompt.", "/publications/nexus-eau-energie-intermittence"],
            ].map(([t, s, d, href]) => (
              <li key={t} className="col-span-12 border-t border-night-line pt-6 md:col-span-6">
                <p className="text-caption text-night-ink-2">{s}</p>
                <h3 className="mt-3 text-h3 font-light">{t}</h3>
                <p className="mt-3 max-w-[52ch] text-small text-night-ink-2">{d}</p>
                <a href={href} className="mt-5 inline-block text-small text-cyan underline underline-offset-4">
                  Lire l&apos;article
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
