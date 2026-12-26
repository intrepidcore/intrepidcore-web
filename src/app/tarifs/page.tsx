import type { Metadata } from "next";
import { Comparatif } from "@/components/tarifs/Comparatif";
import { GrilleOffres } from "@/components/tarifs/GrilleOffres";
import { JsonLd } from "@/components/seo/JsonLd";
import { DONNEES_TARIFS, filAriane } from "@/lib/donnees-structurees";
import { CtaBlocks, PageIntro, SectionHead } from "@/components/ui/primitives";
import { ACTIONS, ENGAGEMENTS, ETABLISSEMENT, FAQ, FONDATRICE, PUBLIE, REGLES, fcfa } from "@/lib/tarifs";

export const metadata: Metadata = {
  title: "Tarifs de LCPI, logiciel de génie civil",
  description:
    "Quatre offres de LCPI en FCFA : Starter gratuit, Étudiant, Pro et Max. Un prix par poste, jamais par calcul, et le sceau ICES compris partout.",
  alternates: { canonical: "/tarifs" },
};

/** Bande Établissements : publiée seulement avec un montant et des conditions confirmés. */
function BandeEtablissement() {
  if (!PUBLIE.etablissement || ETABLISSEMENT.montant === null || ETABLISSEMENT.conditions.length === 0) return null;
  return (
    <section className="on-night bg-night py-20 text-night-ink md:py-28">
      <div className="shell grid-12 gap-y-8">
        <h2 className="col-span-12 text-h2 font-light tracking-[-0.02em] lg:col-span-6">Écoles et universités</h2>
        <div className="col-span-12 lg:col-span-5 lg:col-start-8">
          <p className="text-[clamp(2.4rem,3.4vw,3.2rem)] font-light tabular-nums">
            {fcfa(ETABLISSEMENT.montant)} <span className="text-small text-night-ink-2">FCFA par an</span>
          </p>
          <ul className="mt-6 space-y-2 text-small text-night-ink-2">
            {ETABLISSEMENT.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
            <li>{ETABLISSEMENT.regle}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Licence Fondatrice : publiée seulement une fois la décision D-9 tranchée. */
function LicenceFondatrice() {
  if (!PUBLIE.fondatrice || FONDATRICE.prix === null || FONDATRICE.places === null) return null;
  return (
    <section className="py-20 md:py-28">
      <div className="shell">
        <SectionHead title="Licence Fondatrice">
          <p>
            {fcfa(FONDATRICE.prix)} FCFA, {FONDATRICE.places} places.
          </p>
          <ul className="mt-4 space-y-2 text-small">
            {FONDATRICE.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </SectionHead>
      </div>
    </section>
  );
}

/** Récit de la licence (compte, poste, hors ligne) : publié une fois le mécanisme réalisé et validé. */
function RecitLicence() {
  if (!PUBLIE.recitLicence) return null;
  return null;
}

export default function TarifsPage() {
  const questions = FAQ.filter((q) => q.publie && q.r);
  return (
    <>
      <JsonLd donnees={{ "@graph": [DONNEES_TARIFS, filAriane(["Tarifs", "/tarifs"])] }} />
      <PageIntro
        kicker="Tarifs de LCPI"
        title="Un prix par poste, jamais par calcul"
        lede="Vous payez un poste de travail et un niveau de service. Le sceau ICES, la vérification d'un projet et la qualité numérique des calculs ne dépendent jamais de l'offre."
      />

      <section id="offres" className="py-14 md:py-20">
        <div className="shell">
          <GrilleOffres />
          <div className="mt-14 grid-12 gap-y-6 border-t border-line-strong pt-8 text-small text-ink-2">
            <div className="col-span-12 md:col-span-6">
              <h3 className="text-body text-ink">Essai d&apos;une offre payante</h3>
              <p className="mt-2 max-w-[60ch]">{REGLES.essai}</p>
            </div>
            <div className="col-span-12 md:col-span-6">
              <h3 className="text-body text-ink">Annuel ou mensuel</h3>
              <p className="mt-2 max-w-[60ch]">{REGLES.periode}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="engagements" className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Ce qui ne se paie jamais" frappe>
            <p>Trois règles valables pour toutes les offres, Starter gratuit compris.</p>
          </SectionHead>
          <ol className="grid-12 gap-y-12">
            {ENGAGEMENTS.map((e, i) => (
              <li key={e.titre} data-reveal="lift" style={{ transitionDelay: `${i * 90}ms` }} className="col-span-12 border-t border-ink pt-6 md:col-span-4">
                <span className="text-h3 font-light tabular-nums text-cyan-ink">{i + 1}</span>
                <h3 className="mt-4 text-h3 font-light leading-snug tracking-[-0.015em] text-balance">{e.titre}</h3>
                <p className="mt-4 max-w-[44ch] text-body text-ink-2">{e.texte}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="comparatif" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Le comparatif, ligne par ligne">
            <p>Les offres diffèrent par la taille des modèles, les livrables, l&apos;exploration, le travail en équipe et le support.</p>
          </SectionHead>
          <Comparatif />
        </div>
      </section>

      <BandeEtablissement />
      <LicenceFondatrice />
      <RecitLicence />

      <section id="paiement" className="bg-paper-2 py-16 md:py-20">
        <div className="shell grid-12 gap-y-6">
          <h2 className="col-span-12 text-h3 font-light tracking-[-0.015em] lg:col-span-5">Paiement</h2>
          <div className="col-span-12 space-y-3 text-body text-ink-2 lg:col-span-6 lg:col-start-7">
            <p>
              Par Mobile Money, à votre initiative : aucun prélèvement automatique. Le montant en francs CFA fait foi ; l&apos;euro est indiqué
              à titre de repère.
            </p>
            <p className="text-small text-ink-3">Le paiement ouvrira avec la souscription, après l&apos;immatriculation de la société.</p>
          </div>
        </div>
      </section>

      <section id="questions" className="py-20 md:py-28">
        <div className="shell grid-12 gap-y-8">
          <h2 className="col-span-12 text-h2 font-light tracking-[-0.02em] lg:col-span-4">Questions fréquentes</h2>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            {questions.map((q) => (
              <details key={q.q} className="group border-t border-line-strong last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-body [&::-webkit-details-marker]:hidden">
                  {q.q}
                  <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0 transition-transform duration-300 group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M8 2.5v11M2.5 8h11" />
                  </svg>
                </summary>
                <p className="max-w-[62ch] pb-6 text-body text-ink-2">{q.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 md:pb-28">
        <div className="shell">
          <CtaBlocks items={[ACTIONS.essai, ACTIONS.principale]} />
        </div>
      </section>
    </>
  );
}
