import type { Metadata } from "next";
import { ButtonLink, PageIntro } from "@/components/ui/primitives";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Écrire à l'équipe d'IntrepidCore, candidater à la bêta de LCPI ou suivre nos publications.",
  alternates: { canonical: "/contact" },
};

const CANAUX = [
  {
    titre: "Écrire à l'équipe",
    texte: "Une question générale sur LCPI, sur ICES ou sur l'entreprise : envoyez un message à la page LinkedIn d'IntrepidCore.",
    action: "Ouvrir la page LinkedIn",
    href: EXTERNAL.linkedin,
  },
  {
    titre: "Proposer un partenariat",
    texte: "École, bureau d'études, laboratoire, institution ou entreprise : un formulaire enregistre votre proposition et vous donne une référence.",
    action: "Remplir le formulaire",
    href: "/partenaires/devenir-partenaire",
  },
  {
    titre: "Trouver une réponse",
    texte: "Installation, licence, import d'un réseau, message d'erreur : la documentation se consulte sans compte.",
    action: "Ouvrir la documentation",
    href: "/documentation",
  },
  {
    titre: "Essayer LCPI",
    texte: "La bêta de LCPI V1 se déroule du 28 décembre 2026 au 28 janvier 2027, avec au plus 25 testeurs. Les candidatures passent par un questionnaire de cinq minutes.",
    action: "Déposer une candidature",
    href: EXTERNAL.beta,
  },
  {
    titre: "Vérifier un sceau ICES",
    texte: "Le vérificateur de référence, la spécification et les vecteurs de test sont publics. Les questions techniques peuvent être posées dans le dépôt.",
    action: "Ouvrir le dépôt public",
    href: EXTERNAL.icesRepo,
  },
  {
    titre: "Réagir à un article",
    texte: "Chaque article reste ouvert aux commentaires sur sa plateforme d'origine, Medium ou Substack.",
    action: "Voir la Substack",
    href: EXTERNAL.substack,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageIntro
        title="Nous écrire"
        lede="Choisissez le canal qui correspond à votre demande. Nous répondons depuis Lomé."
      />
      <section className="py-14 md:py-20">
        <div className="shell">
          <ul className="grid-12 gap-y-px bg-line">
            {CANAUX.map((c) => (
              <li key={c.titre} className="col-span-12 bg-paper p-6 md:col-span-6 md:p-10">
                <h2 className="text-h3 font-light tracking-[-0.015em]">{c.titre}</h2>
                <p className="mt-4 max-w-[48ch] text-body text-ink-2">{c.texte}</p>
                <ButtonLink href={c.href} variant="line" className="mt-8 px-5">
                  {c.action}
                </ButtonLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
