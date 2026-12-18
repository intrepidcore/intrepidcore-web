import type { Metadata } from "next";
import { ButtonLink, PageIntro, SectionHead, TextLink, ButtonPair } from "@/components/ui/primitives";
import { EXTERNAL, WHITEPAPER_PAGES } from "@/lib/site";

export const metadata: Metadata = {
  title: "ICES, standard ouvert de preuve de calcul",
  description:
    "ICES lie une note de calcul d'ingénierie à ses entrées et à son auteur. Gratuit, ouvert, vérifiable hors ligne. Trois garanties explicitement bornées.",
  alternates: { canonical: "/produits/ices" },
  openGraph: { images: [{ url: "/og/ices.png", width: 1200, height: 630, alt: "ICES" }] },
};

const TRANSITIONS = [
  { de: "Étude", a: "Exécution", risque: "Altération silencieuse du coefficient de rugosité ou du diamètre." },
  { de: "Exécution", a: "Chantier", risque: "Substitution de classe de pression, contrefaçon de matériaux." },
  { de: "Chantier", a: "Réception", risque: "Le dossier de récolement recopie les plans initiaux, sans les déviations réelles." },
];

const GARANTIES = [
  {
    nom: "Intégrité du calcul",
    force: "Absolue",
    texte: "Le résultat scellé provient de ces entrées, via ce moteur, sans altération depuis la signature.",
    note: "SHA3-256 et Ed25519, standards publics éprouvés depuis plus d'une décennie.",
    niveau: 3,
  },
  {
    nom: "Attribution",
    force: "Conditionnelle",
    texte: "Un acteur identifié, à une clé enrôlée par une autorité reconnue, a produit cette signature à un instant donné.",
    note: "Dépend de la gouvernance du registre de confiance, cédée par phases.",
    niveau: 2,
  },
  {
    nom: "Véracité physique",
    force: "Nulle par construction",
    texte: "Le contenu scellé correspond à l'état réel de l'ouvrage sur le terrain.",
    note: "Aucun mécanisme cryptographique ne peut établir ce lien : il relève d'un témoin tiers indépendant, pas des mathématiques.",
    niveau: 0,
  },
];

const PHASES = [
  { nom: "Standard bien public", texte: "Spécification, vecteurs de test et vérificateur de référence (Python et Rust, en ligne de commande) publiés sous licence ouverte, dans une première version bornée.", fait: true },
  { nom: "Ingénierie conventionnelle", texte: "ICES scelle des calculs déterministes normatifs, indépendamment de la validation du moteur stochastique.", fait: false },
  { nom: "Attribution", texte: "Clés à durée de vie courte, horodatage en deux paliers, révocation asynchrone.", fait: false },
  { nom: "Responsabilité et confiance publique", texte: "Chaîne de garde, co-signature du bureau de contrôle technique, transfert du registre vers une autorité publique.", fait: false },
  { nom: "Solveur payant", texte: "Le moteur stochastique de LCPI devient le produit commercial, superposé au sceau gratuit.", fait: false },
  { nom: "Standard sectoriel", texte: "Gouvernance élargie, audit indépendant publié, entrée dans les dossiers d'appel d'offres par la clause « ou équivalent ».", fait: false },
];

export default function IcesPage() {
  return (
    <>
      <PageIntro
        kicker="Standard ouvert, version 4.0 du livre blanc"
        title="ICES lie chaque note de calcul à ses entrées et à son auteur."
        lede="Gratuit à produire et à vérifier, contrôlable hors ligne avec un outil public. ICES dit précisément ce qu'il garantit, et ce qu'il ne garantit pas."
        aside={
          <ButtonPair className="mt-8">
            <ButtonLink href={EXTERNAL.whitepaper}>Livre blanc ({WHITEPAPER_PAGES} pages, PDF)</ButtonLink>
            <ButtonLink href={EXTERNAL.icesRepo} variant="line" external>
              Vérificateur sur GitHub
            </ButtonLink>
          </ButtonPair>
        }
      />

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Entre l'étude et la réception, une note de calcul peut changer sans laisser de trace.">
            <p>
              Une note de calcul hydraulique fixe le diamètre d&apos;une conduite et la pression qu&apos;elle doit supporter. Avant la mise en
              service, ce document traverse trois transitions où son contenu peut être remplacé sans trace exploitable.
            </p>
          </SectionHead>
          <ol className="grid-12 gap-y-8">
            {TRANSITIONS.map((t, i) => (
              <li key={t.de} data-reveal="lift" style={{ transitionDelay: `${i * 90}ms` }} className="col-span-12 md:col-span-4">
                <div className="flex items-center gap-3 text-small">
                  <span className="border border-ink px-2 py-1">{t.de}</span>
                  <span aria-hidden className="h-px flex-1 bg-ink" />
                  <span className="border border-ink px-2 py-1">{t.a}</span>
                </div>
                <p className="mt-5 text-body text-ink-2">{t.risque}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper-2 py-20 md:py-28" id="doctrine">
        <div className="shell">
          <SectionHead title="Trois garanties, explicitement bornées.">
            <p>
              ICES ne prétend pas empêcher la fraude physique. Il refuse qu&apos;une garantie forte prête sa crédibilité à des garanties
              qu&apos;elle ne peut pas fournir.
            </p>
          </SectionHead>
          <ul>
            {GARANTIES.map((g) => (
              <li key={g.nom} className="grid-12 gap-y-4 border-t border-line-strong py-8">
                <h3 className="col-span-12 text-h3 font-light tracking-[-0.015em] md:col-span-4">{g.nom}</h3>
                <div className="col-span-12 md:col-span-5">
                  <p className="text-body">{g.texte}</p>
                  <p className="mt-3 text-small text-ink-3">{g.note}</p>
                </div>
                <div className="col-span-12 md:col-span-3 md:text-right">
                  <p className="text-small text-ink-2">{g.force}</p>
                  <div className="mt-3 flex gap-1 md:justify-end" aria-label={`Force : ${g.force}`}>
                    {[1, 2, 3].map((k) => (
                      <span key={k} className={`h-1.5 w-10 ${k <= g.niveau ? "bg-ink" : "bg-line-strong"}`} />
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead title="Vérifiable par n'importe qui, gratuitement, hors ligne." tone="night">
            <p>
              Un sceau valide atteste l&apos;intégrité du dossier et son origine. Il n&apos;atteste pas que le modèle est physiquement correct. Le
              vérificateur de référence est public depuis le 5 novembre 2026, en ligne de commande ; son horodatage reprend la date déclarée par
              l&apos;émetteur.
            </p>
          </SectionHead>
          <ol className="grid-12 gap-y-10">
            {[
              ["Calcul", "Un logiciel de calcul produit une note, déterministe ou stochastique."],
              ["Sceau", "ICES scelle le résultat : empreinte SHA3-256, signature Ed25519 déterministe."],
              ["Vérification", "Bailleur, bureau de contrôle, régulateur : contrôle local, sans réseau, sans compte."],
            ].map(([t, d], i) => (
              <li key={t} className="col-span-12 md:col-span-4">
                <div className="flex items-center gap-4">
                  <span className="grid h-10 w-10 place-items-center border border-cyan text-small text-cyan tabular-nums">{i + 1}</span>
                  {i < 2 ? <span aria-hidden className="h-px flex-1 bg-night-line" /> : null}
                </div>
                <h3 className="mt-6 text-h3 font-light">{t}</h3>
                <p className="mt-3 text-small text-night-ink-2">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Le sceau ne se vend pas.">
            <p>
              Un standard dont la vérification serait payante cesserait d&apos;être un standard de confiance neutre. ICES reste gratuit à produire
              et à vérifier : un bureau d&apos;études l&apos;utilise sans acheter de licence commerciale.
            </p>
          </SectionHead>
        </div>
      </section>

      <section id="gouvernance" className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Une gouvernance cédée par phases.">
            <p>
              Un format qu&apos;IntrepidCore contrôle seule reste, en droit, un format propriétaire. La légitimité du standard suppose de céder son
              contrôle, sur des jalons d&apos;adoption définis. Seule la phase 0 est atteinte, dans une première version bornée.
            </p>
          </SectionHead>
          <ol>
            {PHASES.map((p, i) => (
              <li key={p.nom} className="grid-12 gap-y-3 border-t border-line-strong py-6">
                <span className="col-span-2 text-h4 font-light tabular-nums text-ink-3 md:col-span-1">{i}</span>
                <h3 className="col-span-10 text-h4 font-normal md:col-span-4">{p.nom}</h3>
                <p className="col-span-12 text-small text-ink-2 md:col-span-5">{p.texte}</p>
                <p className={`col-span-12 text-small md:col-span-2 md:text-right ${p.fait ? "text-cyan-ink" : "text-ink-3"}`}>
                  {p.fait ? "Publiée" : "À venir"}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href={EXTERNAL.icesRepo}>Dépôt public du vérificateur</TextLink>
            <TextLink href="/publications/trois-questions-a-poser-avant-de">Trois questions à poser avant de vous fier à une note de calcul</TextLink>
          </div>
        </div>
      </section>

      <section id="bailleurs" className="py-20 md:py-28">
        <div className="shell grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">Pour les bailleurs, les régulateurs et les bureaux de contrôle.</h2>
            <p className="mt-5 max-w-[62ch] text-body text-ink-2">
              Le livre blanc technique complet, avec la spécification, les limites explicites et la doctrine de gouvernance, s&apos;adresse aux
              équipes techniques et juridiques qui évaluent l&apos;adoption d&apos;ICES dans un dossier d&apos;appel d&apos;offres.
            </p>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:text-right">
            <ButtonLink href={EXTERNAL.whitepaper}>Télécharger le livre blanc ({WHITEPAPER_PAGES} pages)</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
