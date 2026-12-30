/**
 * Données partagées du site : adresses externes, navigation, pied de page.
 * Une seule source pour chaque lien, pour qu'aucun lien ne parte dans le vide.
 */

export const SITE_URL = "https://intrepidcore.net";
export const SITE_NAME = "IntrepidCore";

export const EXTERNAL = {
  beta: "https://beta.intrepidcore.net",
  betaConditions: "https://beta.intrepidcore.net/conditions",
  linkedin: "https://www.linkedin.com/company/intrepidcore",
  facebook: "https://www.facebook.com/intrepidcore",
  x: "https://x.com/IntrepidCore",
  github: "https://github.com/intrepidcore",
  medium: "https://medium.com/@serge.tdjato",
  substack: "https://sergetabedjato.substack.com",
  icesRepo: "https://github.com/intrepidcore/intrepidcore-ices",
  whitepaper: "/whitepapers/ICES-whitepaper-v4-1.pdf",
} as const;

/** Bêta de LCPI V1 : ouverte le 3 janvier 2027 (date fixée le 30 décembre 2026). Changer la date ici, toutes les pages suivent. */
export const BETA = {
  places: 35,
  debut: "3 janvier 2027",
  periode: "du 3 janvier au 3 février 2027",
  bandeau: "Bêta de LCPI V1 le 3 janvier 2027",
  candidatures: "Les candidatures sont closes depuis le 26 décembre 2026",
} as const;

/** Nombre de pages du livre blanc servi, vérifié sur le fichier v4.1 le 29 décembre 2026. */
export const WHITEPAPER_PAGES = 41;

export type NavLink = { label: string; href: string; note?: string; external?: boolean; sous?: NavLink[] };
export type NavGroup = { id: string; title: string; texte: string; links: NavLink[] };

/**
 * Les quatre familles du site. La barre, le menu plein écran et le pied de page
 * lisent tous cette liste. Les rubriques qui attendent un premier contenu
 * (études de cas, carrières, événements, solutions) n'y figurent pas.
 * IgnisCore et Nenist ne figurent que sous « En développement ».
 */
export const NAV: NavGroup[] = [
  {
    id: "plateformes",
    title: "Plateformes",
    texte: "Un logiciel de calcul, un standard ouvert, et ce que nous étudions ensuite.",
    links: [
      {
        label: "LCPI",
        href: "/produits/lcpi",
        note: "Calcul et plateforme d'ingénierie",
        sous: [
          { label: "AEP", href: "/produits/lcpi/aep" },
          { label: "Structure", href: "/produits/lcpi/structure" },
          { label: "Assainissement", href: "/produits/lcpi/assainissement" },
        ],
      },
      { label: "ICES", href: "/produits/ices", note: "Standard ouvert de preuve de calcul" },
      { label: "Tarifs", href: "/tarifs", note: "Offres de LCPI, par poste" },
      { label: "En développement", href: "/en-developpement", note: "Initiatives à l'étude" },
    ],
  },
  {
    id: "ressources",
    title: "Ressources",
    texte: "Apprendre, retrouver une réponse, suivre nos travaux et l'évolution des produits.",
    links: [
      { label: "IntrepidCore Academy", href: "/academy", note: "Tutoriels et parcours techniques" },
      { label: "Guides de calcul", href: "/guides", note: "Méthodes, exemples et calculateurs" },
      { label: "Aide et documentation", href: "/documentation", note: "Installer, utiliser, dépanner" },
      { label: "Publications", href: "/publications", note: "Recherches et méthodes" },
      { label: "Nouveautés", href: "/nouveautes", note: "Ce qui change dans les produits" },
    ],
  },
  {
    id: "partenaires",
    title: "Partenaires",
    texte: "Écoles, bureaux d'études, laboratoires, institutions : construire un projet commun.",
    links: [
      { label: "Notre écosystème", href: "/partenaires", note: "Avec qui et comment nous travaillons" },
      { label: "Établissements d'enseignement", href: "/partenaires#enseignement", note: "Écoles et centres de formation" },
      { label: "Devenir partenaire", href: "/partenaires/devenir-partenaire", note: "Proposer une collaboration" },
    ],
  },
  {
    id: "entreprise",
    title: "Entreprise",
    texte: "Une équipe d'ingénieurs, sa méthode et sa manière de prouver.",
    links: [
      { label: "À propos", href: "/entreprise", note: "Vision, mission et principes" },
      { label: "Notre équipe", href: "/entreprise#equipe", note: "Les personnes derrière les produits" },
      { label: "Qualité et confiance", href: "/confiance", note: "Comment nous vérifions" },
      { label: "Contact", href: "/contact", note: "Nous écrire" },
    ],
  },
];

/** Groupe du pied de page qui n'apparaît pas dans la barre. */
export const INFORMATIONS: NavLink[] = [
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "Confidentialité", href: "/politique-confidentialite" },
  { label: "Cookies", href: "/politique-cookies" },
];

export const AILLEURS: NavLink[] = [
  { label: "LinkedIn", href: EXTERNAL.linkedin, external: true },
  { label: "Medium", href: EXTERNAL.medium, external: true },
  { label: "Substack", href: EXTERNAL.substack, external: true },
  { label: "Dépôt public d'ICES", href: EXTERNAL.icesRepo, external: true },
];

/** Une adresse est active quand on lit la page, ou l'une de ses sous-pages. Une ancre ne l'est jamais. */
export function estActif(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(href + "/");
}
