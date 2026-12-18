/**
 * Données partagées du site : adresses externes, navigation, pied de page.
 * Une seule source pour chaque lien, pour qu'aucun lien ne parte dans le vide.
 */

export const SITE_URL = "https://intrepidcore-web.vercel.app";
export const SITE_NAME = "IntrepidCore";

export const EXTERNAL = {
  beta: "https://lcpi-beta.vercel.app",
  betaConditions: "https://lcpi-beta.vercel.app/conditions",
  linkedin: "https://www.linkedin.com/company/intrepidcore",
  medium: "https://medium.com/@serge.tdjato",
  substack: "https://sergetabedjato.substack.com",
  icesRepo: "https://github.com/intrepidcore/intrepidcore-ices",
  whitepaper: "/whitepapers/ICES-whitepaper-v4.pdf",
} as const;

/** Nombre de pages du livre blanc servi, vérifié sur le fichier le 18 décembre 2026. */
export const WHITEPAPER_PAGES = 41;

export type NavLink = { label: string; href: string; note?: string; external?: boolean };
export type NavGroup = { title: string; links: NavLink[] };

/** Menu principal. IgnisCore et Nenist ne figurent que sous « En développement ». */
export const NAV: NavGroup[] = [
  {
    title: "Produits",
    links: [
      { label: "LCPI", href: "/produits/lcpi", note: "Calcul et plateforme d'ingénierie" },
      { label: "ICES", href: "/produits/ices", note: "Standard ouvert de preuve de calcul" },
      { label: "Tarifs", href: "/tarifs", note: "Offres de LCPI, par poste" },
    ],
  },
  {
    title: "Recherche",
    links: [
      { label: "Publications", href: "/publications", note: "Articles de Medium et de Substack" },
      { label: "En développement", href: "/en-developpement", note: "Initiatives à l'étude" },
      { label: "Méthode IntrepidLab", href: "/entreprise#methode", note: "Comment une capacité est prouvée" },
    ],
  },
  {
    title: "Entreprise",
    links: [
      { label: "À propos", href: "/entreprise" },
      { label: "Contact", href: "/contact" },
      { label: "Bêta de LCPI", href: EXTERNAL.beta, external: true },
    ],
  },
];

/** Entrées visibles dans la barre (ordinateur). */
export const PRIMARY = [
  { label: "LCPI", href: "/produits/lcpi" },
  { label: "ICES", href: "/produits/ices" },
  { label: "Tarifs", href: "/tarifs" },
  { label: "Publications", href: "/publications" },
  { label: "En développement", href: "/en-developpement" },
  { label: "Entreprise", href: "/entreprise" },
];

export const FOOTER: NavGroup[] = [
  {
    title: "Produits",
    links: [
      { label: "LCPI", href: "/produits/lcpi" },
      { label: "ICES", href: "/produits/ices" },
      { label: "Tarifs de LCPI", href: "/tarifs" },
      { label: "Livre blanc ICES (PDF)", href: EXTERNAL.whitepaper, external: true },
      { label: "Vérificateur ICES (GitHub)", href: EXTERNAL.icesRepo, external: true },
    ],
  },
  {
    title: "Recherche",
    links: [
      { label: "Publications", href: "/publications" },
      { label: "En développement", href: "/en-developpement" },
      { label: "Medium", href: EXTERNAL.medium, external: true },
      { label: "Substack", href: EXTERNAL.substack, external: true },
    ],
  },
  {
    title: "Entreprise",
    links: [
      { label: "À propos", href: "/entreprise" },
      { label: "Contact", href: "/contact" },
      { label: "LinkedIn", href: EXTERNAL.linkedin, external: true },
      { label: "Bêta de LCPI", href: EXTERNAL.beta, external: true },
    ],
  },
  {
    title: "Informations",
    links: [
      { label: "Mentions légales", href: "/mentions-legales" },
      { label: "Confidentialité", href: "/politique-confidentialite" },
      { label: "Cookies", href: "/politique-cookies" },
    ],
  },
];
