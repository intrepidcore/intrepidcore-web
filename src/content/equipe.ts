import { EXTERNAL } from "@/lib/site";

/**
 * L'équipe d'IntrepidCore.
 *
 * Règle : ce dépôt est public. Un nom, un portrait ou un profil ne s'écrit ici
 * qu'après l'accord de la personne, dont l'origine et la date s'inscrivent dans
 * « accord ». Sans accord, la fonction est présentée sans nom.
 */
export type Membre = {
  id: string;
  fondateur: boolean;
  /** Fonction opérationnelle, distincte de la qualité de cofondateur. */
  fonction: string;
  contribution: string;
  nom?: string;
  initiales?: string;
  /** Origine de l'accord de publication. Obligatoire dès que « nom » est rempli ; jamais affiché. */
  accord?: string;
  /** Portrait au format 4/5, placé dans public/equipe, avec l'accord de la personne. */
  portrait?: { src: string; alt: string };
  liens: { nom: string; href: string }[];
};

/* Profils vérifiés le 18 décembre 2026. Les deux cofondateurs figurent déjà sur la page publiée. */
export const EQUIPE: Membre[] = [
  {
    id: "serge-tabe-djato",
    fondateur: true,
    nom: "Serge TABE DJATO",
    initiales: "ST",
    accord: "Cofondateur, nom déjà public dans les conditions de la bêta ; portrait remis par Serge TABE DJATO le 20 décembre 2026",
    fonction: "Lead Vision et Architecture, ingénieur",
    contribution: "Conçoit l'architecture de LCPI et d'ICES, dirige la recherche d'IntrepidLab et signe les publications.",
    portrait: { src: "/equipe/serge-tabe-djato.webp", alt: "Portrait de Serge TABE DJATO." },
    liens: [
      { nom: "LinkedIn", href: "https://www.linkedin.com/in/sergetabedjato/" },
      { nom: "GitHub", href: "https://github.com/prodeka" },
      { nom: "Medium", href: EXTERNAL.medium },
      { nom: "Substack", href: EXTERNAL.substack },
    ],
  },
  {
    id: "emmanuel-titchanda-yaoutir",
    fondateur: true,
    nom: "Emmanuel Titchanda YAOUTIR",
    initiales: "EY",
    accord: "Cofondateur, nom déjà public dans les conditions de la bêta ; portrait remis par Serge TABE DJATO le 20 décembre 2026",
    fonction: "CTO",
    contribution: "Responsable du produit, de l'infrastructure de développement et de la mise en production.",
    portrait: { src: "/equipe/emmanuel-titchanda-yaoutir.webp", alt: "Portrait d'Emmanuel Titchanda YAOUTIR." },
    liens: [
      { nom: "LinkedIn", href: "https://www.linkedin.com/in/emmanuel-yaoutir-21513528b/" },
      { nom: "GitHub", href: "https://github.com/kyojuro2005" },
    ],
  },
  {
    id: "essossussoh-elie-tagba",
    fondateur: false,
    nom: "Essossussoh Elie TAGBA",
    initiales: "ET",
    accord: "Accord de la personne, transmis par Serge TABE DJATO le 19 décembre 2026",
    fonction: "Head of Engineering",
    contribution: "Conduit l'exécution technique et fait respecter les règles de qualité : revue des modifications, tests et traçabilité.",
    liens: [],
  },
  {
    id: "rafiyatou-tchagole",
    fondateur: false,
    nom: "Rafiyatou TCHAGOLE",
    initiales: "RT",
    accord: "Accord de la personne, transmis par Serge TABE DJATO le 19 décembre 2026",
    fonction: "Directrice Finance et Opérations",
    contribution: "Prépare le budget, suit les dépenses et organise l'administration de l'entreprise.",
    liens: [],
  },
];

for (const m of EQUIPE) {
  if ((m.nom || m.portrait || m.liens.length) && !m.accord) throw new Error(`Équipe : accord de publication manquant pour ${m.id}`);
}

export const FONDATEURS = EQUIPE.filter((m) => m.fondateur);
export const MEMBRES = EQUIPE.filter((m) => !m.fondateur);
