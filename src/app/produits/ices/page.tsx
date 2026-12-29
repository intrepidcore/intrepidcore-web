import type { Metadata } from "next";
import {
  ButtonLink,
  PageIntro,
  SectionHead,
  TextLink,
  ButtonPair,
} from "@/components/ui/primitives";
import { EXTERNAL, WHITEPAPER_PAGES } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { filAriane } from "@/lib/donnees-structurees";
import { IcesStory } from "@/components/story/IcesStory";
import {
  ForceBars,
  ScrollItem,
  ScrollLine,
} from "@/components/story/ScrollLine";

export const metadata: Metadata = {
  title: "ICES, standard ouvert de preuve de calcul",
  description:
    "ICES lie une note de calcul d'ingénierie à ses entrées et à son auteur. Gratuit, ouvert, vérifiable hors ligne. Trois garanties explicitement bornées.",
  alternates: { canonical: "/produits/ices" },
  openGraph: {
    images: [{ url: "/og/ices.png", width: 1200, height: 630, alt: "ICES" }],
  },
};

const TRANSITIONS = [
  {
    de: "Étude",
    a: "Exécution",
    risque: "Altération silencieuse du coefficient de rugosité ou du diamètre.",
  },
  {
    de: "Exécution",
    a: "Chantier",
    risque: "Substitution de classe de pression, contrefaçon de matériaux.",
  },
  {
    de: "Chantier",
    a: "Réception",
    risque:
      "Le dossier de récolement recopie les plans initiaux, sans les déviations réelles.",
  },
];

const GARANTIES = [
  {
    nom: "Intégrité du calcul",
    force: "Forte",
    texte:
      "Le résultat scellé provient de ces entrées, via ce moteur, sans altération depuis la signature.",
    note: "Deux signatures de familles mathématiques différentes, Ed25519 et SLH-DSA. La garantie tient tant que l'une des deux et l'empreinte SHA3-256 résistent.",
    niveau: 3,
  },
  {
    nom: "Attribution",
    force: "Conditionnelle",
    texte:
      "Un acteur identifié, à une clé enrôlée par une autorité reconnue, a produit cette signature. Un registre daté peut prouver qu'elle existait avant une date.",
    note: "Dépend de la gouvernance du registre de confiance, cédée par phases.",
    niveau: 2,
  },
  {
    nom: "Véracité physique",
    force: "Nulle par construction",
    texte:
      "Le contenu scellé correspond à l'état réel de l'ouvrage sur le terrain.",
    note: "Aucun mécanisme cryptographique ne peut établir ce lien : il relève d'un témoin tiers indépendant, pas des mathématiques.",
    niveau: 0,
  },
];

const CORRECTIONS = [
  {
    nom: "La date et le projet sont signés",
    avant: "On pouvait changer la date affichée ou le nom du projet sans casser le sceau.",
    apres: "Tout le document est signé. Le moindre changement fait refuser le sceau.",
  },
  {
    nom: "Une clé volée ne sert plus à antidater",
    avant: "Une clé révoquée passait encore si l'on reculait la date.",
    apres:
      "Elle est refusée, sauf si un registre daté prouve que le sceau existait avant la révocation.",
  },
  {
    nom: "Deux familles de maths au lieu d'une",
    avant: "Toute la preuve reposait sur un seul algorithme de signature.",
    apres:
      "Deux signatures sont exigées, et la preuve se renouvelle avant qu'un algorithme vieillisse.",
  },
];

const PHASES = [
  {
    nom: "Standard bien public",
    texte:
      "Spécification, vecteurs de test et vérificateur de référence (Python et Rust, en ligne de commande) publiés sous licence ouverte. Le format 0.2 est public depuis le 29 décembre 2026.",
    fait: true,
  },
  {
    nom: "Ingénierie conventionnelle",
    texte:
      "ICES scelle des calculs déterministes normatifs, indépendamment de la validation du moteur stochastique.",
    fait: false,
  },
  {
    nom: "Attribution",
    texte:
      "Clés à durée de vie courte et registre public tenu par plusieurs organismes. Le format et l'outil sont prêts, le registre reste à ouvrir.",
    fait: false,
  },
  {
    nom: "Responsabilité et confiance publique",
    texte:
      "Chaîne de garde, co-signature du bureau de contrôle technique, transfert du registre vers une autorité publique.",
    fait: false,
  },
  {
    nom: "Solveur payant",
    texte:
      "Le moteur stochastique de LCPI devient le produit commercial, superposé au sceau gratuit.",
    fait: false,
  },
  {
    nom: "Standard sectoriel",
    texte:
      "Gouvernance élargie, audit indépendant publié, entrée dans les dossiers d'appel d'offres par la clause « ou équivalent ».",
    fait: false,
  },
];

export default function IcesPage() {
  return (
    <>
      <JsonLd donnees={filAriane(["ICES", "/produits/ices"])} />
      <PageIntro
        kicker="Standard ouvert, format 0.2, livre blanc 4.1"
        title="ICES lie chaque note de calcul à ses entrées et à son auteur"
        lede="Gratuit à produire et à vérifier, contrôlable hors ligne avec un outil public. ICES dit précisément ce qu'il garantit, et ce qu'il ne garantit pas."
        aside={
          <ButtonPair className="mt-8">
            <ButtonLink href={EXTERNAL.whitepaper}>
              Livre blanc ({WHITEPAPER_PAGES} pages, PDF)
            </ButtonLink>
            <ButtonLink href={EXTERNAL.icesRepo} variant="line" external>
              Vérificateur sur GitHub
            </ButtonLink>
          </ButtonPair>
        }
      />

      <section className="pt-20 md:pt-28">
        <div className="shell">
          <SectionHead title="Entre l'étude et la réception, une note de calcul peut changer sans laisser de trace">
            <p>
              Une note de calcul hydraulique fixe le diamètre d&apos;une
              conduite et la pression qu&apos;elle doit supporter. Avant la mise
              en service, ce document traverse trois transitions où son contenu
              peut être remplacé sans trace exploitable.
            </p>
          </SectionHead>
          <ol className="grid-12 gap-y-6 pb-6">
            {TRANSITIONS.map((t, k) => (
              <li
                key={t.de}
                data-reveal="lift"
                style={{ transitionDelay: `${k * 90}ms` }}
                className="col-span-12 border-t border-line pt-4 md:col-span-4"
              >
                <p className="text-small text-ink">
                  {t.de} vers {t.a}
                </p>
                <p className="mt-2 text-small text-ink-2">{t.risque}</p>
              </li>
            ))}
          </ol>
        </div>
        <IcesStory />
        <p className="shell mt-4 pb-20 text-caption text-ink-3 md:pb-28">
          Démonstration calculée pour cette page : empreintes SHA3-256 réelles
          d&apos;un petit dossier, signatures Ed25519 et SLH-DSA produites avec des
          clés de démonstration non enrôlées. Le format est simplifié pour
          l&apos;illustration ; le format ICES est décrit dans le livre blanc.
        </p>
      </section>

      <section className="bg-paper-2 py-20 md:py-28" id="doctrine">
        <div className="shell">
          <SectionHead title="Trois garanties, explicitement bornées">
            <p>
              ICES ne prétend pas empêcher la fraude physique. Il refuse
              qu&apos;une garantie forte prête sa crédibilité à des garanties
              qu&apos;elle ne peut pas fournir.
            </p>
          </SectionHead>
          <ul>
            {GARANTIES.map((g) => (
              <li
                key={g.nom}
                data-reveal="lift"
                className="grid-12 gap-y-4 border-t border-line-strong py-8"
              >
                <h3 className="col-span-12 text-h3 font-light tracking-[-0.015em] md:col-span-4">
                  {g.nom}
                </h3>
                <div className="col-span-12 md:col-span-5">
                  <p className="text-body">{g.texte}</p>
                  <p className="mt-3 text-small text-ink-3">{g.note}</p>
                </div>
                <div className="col-span-12 md:col-span-3 md:text-right">
                  <p className="text-small text-ink-2">{g.force}</p>
                  <ForceBars niveau={g.niveau} label={`Force : ${g.force}`} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead
            title="Vérifiable par n'importe qui, gratuitement, hors ligne"
            tone="night"
          >
            <p>
              Un sceau valide atteste l&apos;intégrité du dossier et son
              origine. Il n&apos;atteste pas que le modèle est physiquement
              correct. Le vérificateur est public, en ligne de commande. Il
              distingue la date déclarée par le signataire et la date prouvée
              par un registre.
            </p>
          </SectionHead>
          <ScrollLine tone="night" className="pt-0">
            <ol className="grid-12 gap-y-10">
              {[
                [
                  "Calcul",
                  "Un logiciel de calcul produit une note, déterministe ou stochastique.",
                ],
                [
                  "Sceau",
                  "ICES scelle le document entier : empreinte SHA3-256 et deux signatures, Ed25519 et SLH-DSA.",
                ],
                [
                  "Vérification",
                  "Bailleur, bureau de contrôle, régulateur : contrôle local, sans réseau, sans compte.",
                ],
              ].map(([t, d], i) => (
                <ScrollItem
                  key={t}
                  i={i}
                  n={3}
                  className="col-span-12 md:col-span-4"
                >
                  <span className="relative grid h-10 w-10 place-items-center border border-cyan bg-night text-small text-cyan tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="mt-6 text-h3 font-light">{t}</h3>
                  <p className="mt-3 text-small text-night-ink-2">{d}</p>
                </ScrollItem>
              ))}
            </ol>
          </ScrollLine>
        </div>
      </section>

      <section id="version-0-2" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Trois faiblesses trouvées par nous, corrigées dans le format 0.2">
            <p>
              Fin décembre 2026, nous avons attaqué notre propre format. Voici ce
              que la première version laissait passer, et ce que fait la
              nouvelle.
            </p>
          </SectionHead>
          <ul>
            {CORRECTIONS.map((c) => (
              <li
                key={c.nom}
                data-reveal="lift"
                className="grid-12 gap-y-4 border-t border-line-strong py-8"
              >
                <h3 className="col-span-12 text-h4 font-normal md:col-span-4">
                  {c.nom}
                </h3>
                <p className="col-span-12 text-small text-ink-3 md:col-span-4">
                  <span className="block text-ink-2">Format 0.1</span>
                  {c.avant}
                </p>
                <p className="col-span-12 text-small text-ink md:col-span-4">
                  <span className="block text-cyan-ink">Format 0.2</span>
                  {c.apres}
                </p>
              </li>
            ))}
          </ul>
          <div className="border-t border-line-strong pt-8">
          <p className="max-w-[70ch] text-small text-ink-2">
            Un sceau 0.1 garde sa valeur pour les entrées, les résultats et les
            contrôles. Il ne doit pas servir à établir une date ni un projet.
            Deux points restent ouverts : aucun registre public n&apos;est encore
            en service, et aucun cryptographe indépendant n&apos;a audité
            l&apos;ensemble.
          </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href="/publications/conduite-et-signature">
              Pourquoi une signature peut vieillir plus vite qu&apos;une conduite
            </TextLink>
          </div>
        </div>
      </section>

      <section className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Le sceau ne se vend pas">
            <p>
              Un standard dont la vérification serait payante cesserait
              d&apos;être un standard de confiance neutre. ICES reste gratuit à
              produire et à vérifier : un bureau d&apos;études l&apos;utilise
              sans acheter de licence commerciale.
            </p>
          </SectionHead>
        </div>
      </section>

      <section id="gouvernance" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Une gouvernance cédée par phases">
            <p>
              Un format qu&apos;IntrepidCore contrôle seule reste, en droit, un
              format propriétaire. La légitimité du standard suppose de céder
              son contrôle, sur des jalons d&apos;adoption définis. Seule la
              phase 0 est atteinte, dans une première version bornée.
            </p>
          </SectionHead>
          <ScrollLine sens="vertical" cible={0.5 / PHASES.length}>
            <ol className="pl-8">
              {PHASES.map((p, i) => (
                <ScrollItem
                  key={p.nom}
                  i={i}
                  n={PHASES.length}
                  className="grid-12 gap-y-3 border-t border-line-strong py-6"
                >
                  <span className="col-span-2 text-h4 font-light tabular-nums text-ink-3 md:col-span-1">
                    {i}
                  </span>
                  <h3 className="col-span-10 text-h4 font-normal md:col-span-4">
                    {p.nom}
                  </h3>
                  <p className="col-span-12 text-small text-ink-2 md:col-span-5">
                    {p.texte}
                  </p>
                  <p
                    className={`col-span-12 text-small md:col-span-2 md:text-right ${p.fait ? "text-cyan-ink" : "text-ink-3"}`}
                  >
                    {p.fait ? "Publiée" : "À venir"}
                  </p>
                </ScrollItem>
              ))}
            </ol>
          </ScrollLine>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href={EXTERNAL.icesRepo}>
              Dépôt public du vérificateur
            </TextLink>
            <TextLink href="/publications/trois-questions-a-poser-avant-de">
              Trois questions à poser avant de vous fier à une note de calcul
            </TextLink>
          </div>
        </div>
      </section>

      <section id="bailleurs" className="bg-paper-2 py-20 md:py-28">
        <div className="shell grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">
              Pour les bailleurs, les régulateurs et les bureaux de contrôle
            </h2>
            <p className="mt-5 max-w-[62ch] text-body text-ink-2">
              Le livre blanc technique complet, avec la spécification, les
              limites explicites et la doctrine de gouvernance, s&apos;adresse
              aux équipes techniques et juridiques qui évaluent l&apos;adoption
              d&apos;ICES dans un dossier d&apos;appel d&apos;offres.
            </p>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:text-right">
            <ButtonLink href={EXTERNAL.whitepaper}>
              Télécharger le livre blanc ({WHITEPAPER_PAGES} pages)
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
