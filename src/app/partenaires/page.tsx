import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink, ButtonPair, PageIntro, SectionHead, TextLink } from "@/components/ui/primitives";
import { FAMILLES, PARTENAIRES } from "@/content/partenaires";
import { FORMES } from "@/lib/partenariat";

export const metadata: Metadata = {
  title: "Collaborer : écoles, bureaux d'études, laboratoires",
  description:
    "Comment IntrepidCore travaille avec les écoles, les bureaux d'études, les laboratoires et les institutions, et comment proposer une collaboration.",
  alternates: { canonical: "/partenaires" },
  openGraph: { images: [{ url: "/og/partenaires.png", width: 1200, height: 630, alt: "Partenaires d'IntrepidCore" }] },
};

const REGLES = [
  ["Un objet précis", "Un cours, une mesure, un échange de fichiers : un partenariat commence par un travail que l'on peut montrer."],
  ["Un accord écrit", "Chacun sait ce qu'il donne, ce qu'il reçoit et combien de temps. Rien n'est annoncé avant."],
  ["Des résultats publiés avec leurs limites", "Un écart ou un échec s'écrit aussi. C'est la règle que nous suivons pour nos propres calculs."],
  ["Un standard qui reste ouvert", "La spécification d'ICES et ses vérificateurs sont publics. Un partenaire n'achète pas d'exclusivité dessus."],
];

const ENSEIGNEMENT = [
  ["Dès aujourd'hui", "Suivre en classe les tutoriels d'IntrepidCore Academy sur la preuve de calcul : les fichiers sont publics et chaque étudiant peut refaire la manipulation.", "/academy", "Ouvrir Academy"],
  ["Pour les étudiants", "L'offre Étudiant de LCPI est présentée sur la page des tarifs, avec ses conditions. Elle s'adresse à l'étudiant lui-même.", "/tarifs", "Voir l'offre"],
  ["Avec votre équipe", "Construire un travail pratique, accompagner les enseignants, écrire un exercice à partir d'un cas local. C'est l'objet d'un partenariat.", "/partenaires/devenir-partenaire?type=enseignement", "Proposer un projet"],
];

export default function PartenairesPage() {
  const familles = Object.entries(FAMILLES) as [keyof typeof FAMILLES, string][];
  return (
    <>
      <PageIntro
        title="Construisons ensemble"
        lede="Un logiciel de calcul gagne la confiance quand d'autres que ses auteurs l'enseignent, l'essaient et refont ses mesures. C'est ce que nous cherchons chez un partenaire."
        aside={
          <div className="mt-8">
            <ButtonLink href="/partenaires/devenir-partenaire">Devenir partenaire</ButtonLink>
          </div>
        }
      />

      <section id="nos-partenaires" className="py-20 md:py-28">
        <div className="shell">
          {PARTENAIRES.length ? (
            <>
              <SectionHead title="Nos partenaires" frappe>
                <p>Chaque organisation citée ici a donné son accord écrit.</p>
              </SectionHead>
              {familles
                .filter(([id]) => PARTENAIRES.some((p) => p.famille === id))
                .map(([id, nom]) => (
                  <div key={id} className="grid-12 gap-y-6 border-t border-ink py-10">
                    <h3 className="col-span-12 text-h4 font-normal lg:col-span-4">{nom}</h3>
                    <ul className="col-span-12 lg:col-span-8">
                      {PARTENAIRES.filter((p) => p.famille === id).map((p) => (
                        <li key={p.id} className="grid gap-4 border-b border-line py-6 first:pt-0 sm:grid-cols-[10rem_1fr]">
                          {p.logo ? <Image src={p.logo.src} width={p.logo.width} height={p.logo.height} alt={p.nom} className="h-12 w-auto object-contain object-left" /> : <p className="text-h4">{p.nom}</p>}
                          <div>
                            <p className="text-small text-ink-3">
                              {p.activite}, depuis {p.depuis}
                            </p>
                            <p className="mt-2 text-body text-ink-2">{p.collaboration}</p>
                            <TextLink href={p.site} className="mt-3 inline-block">
                              Site de {p.nom}
                            </TextLink>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </>
          ) : (
            <div className="grid-12 gap-y-10 border-t border-ink pt-8">
              <div className="col-span-12 lg:col-span-6">
                <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">Cette liste est encore vide, et nous préférons le dire</h2>
              </div>
              <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-5 lg:col-start-8">
                <p>
                  Nous présenterons ici chaque partenaire après un accord écrit des deux côtés, avec la nature exacte du travail commun. Citer un
                  logiciel de référence dans nos mesures ne fait pas de son éditeur un partenaire.
                </p>
                <p>Cinq familles structureront cette page : partenaires technologiques, académiques, scientifiques, institutionnels, et de distribution.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="bg-paper-2 py-20 md:py-28">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-4">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance lg:sticky lg:top-[calc(var(--header-h)+2rem)]">Nos règles de collaboration</h2>
          </div>
          <dl className="col-span-12 lg:col-span-7 lg:col-start-6">
            {REGLES.map(([t, d]) => (
              <div key={t} className="grid gap-2 border-t border-line-strong py-7 sm:grid-cols-[14rem_1fr] sm:gap-8">
                <dt className="text-h4 font-normal text-balance">{t}</dt>
                <dd className="text-body text-ink-2">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="enseignement" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Écoles, universités et centres de formation" frappe>
            <p>
              Un ingénieur qui a appris à vérifier un calcul à l&apos;école ne signera pas une note qu&apos;il ne comprend pas. Voici ce qui est
              possible maintenant, et ce que nous voulons construire avec vous.
            </p>
          </SectionHead>
          <ol className="grid-12 gap-y-10">
            {ENSEIGNEMENT.map(([t, d, href, lien], i) => (
              <li key={t} className={`col-span-12 flex flex-col border-t pt-6 md:col-span-4 ${i === 2 ? "border-cyan" : "border-line-strong"}`}>
                <h3 className="text-h3 font-light tracking-[-0.015em]">{t}</h3>
                <p className="mb-6 mt-4 text-body text-ink-2">{d}</p>
                <TextLink href={href} className="mt-auto self-start">
                  {lien}
                </TextLink>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="formes" className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead title="Sept manières de travailler avec nous" tone="night" frappe>
            <p>Choisissez la plus proche de votre idée : le formulaire s&apos;ouvre avec ce choix.</p>
          </SectionHead>
          <ul className="border-t border-night-line">
            {FORMES.map((f) => (
              <li key={f.id} className="border-b border-night-line">
                <Link href={`/partenaires/devenir-partenaire?type=${f.id}`} className="group grid-12 items-baseline gap-y-2 py-7">
                  <span className="col-span-12 text-h3 font-light tracking-[-0.015em] text-balance transition-colors group-hover:text-cyan lg:col-span-5">{f.nom}</span>
                  <span className="col-span-12 text-body text-night-ink-2 lg:col-span-6">
                    {f.texte} <span className="block text-small">{f.ensemble}</span>
                  </span>
                  <svg aria-hidden viewBox="0 0 24 24" className="hidden h-6 w-6 justify-self-end transition-transform group-hover:translate-x-1 lg:block" fill="none" stroke="currentColor" strokeWidth={1.2}>
                    <path d="M3 12h17M14 6l6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell grid-12 items-end gap-y-10">
          <h2 className="col-span-12 text-h2 font-light tracking-[-0.02em] text-balance lg:col-span-6">Développons de nouvelles possibilités ensemble</h2>
          <ButtonPair className="col-span-12 lg:col-span-5 lg:col-start-8">
            <ButtonLink href="/partenaires/devenir-partenaire">Proposer un partenariat</ButtonLink>
            <ButtonLink href="/confiance" variant="line">
              Comment nous vérifions
            </ButtonLink>
          </ButtonPair>
        </div>
      </section>
    </>
  );
}
