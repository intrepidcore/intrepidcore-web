import { FONDATEURS } from "@/content/equipe";
import { MODULES } from "@/lib/modules";
import { EXTERNAL, SITE_NAME, SITE_URL } from "@/lib/site";
import { OFFRES } from "@/lib/tarifs";

/**
 * Données structurées lues par les moteurs de recherche (schema.org).
 * Règle : elles ne disent rien que la page visible ne dise déjà. Ni note, ni
 * avis, ni partenaire, ni date de fondation tant que le site ne les publie pas.
 */
const ORGANISATION_ID = `${SITE_URL}/#organisation`;
const SITE_ID = `${SITE_URL}/#site`;
const LCPI_ID = `${SITE_URL}/produits/lcpi#logiciel`;

export const absolue = (chemin: string) => new URL(chemin, SITE_URL).toString();

const ORGANISATION = {
  "@type": "Organization",
  "@id": ORGANISATION_ID,
  name: SITE_NAME,
  alternateName: "Intrepid Core",
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: absolue("/brand/logo-recherche.png"), width: 512, height: 512 },
  description: "IntrepidCore conçoit des logiciels de calcul pour l'ingénierie civile : LCPI et le standard ouvert ICES.",
  address: { "@type": "PostalAddress", addressLocality: "Lomé", addressCountry: "TG" },
  founder: FONDATEURS.filter((m) => m.nom).map((m) => ({
    "@type": "Person",
    name: m.nom,
    jobTitle: m.fonction,
    sameAs: m.liens.map((l) => l.href),
  })),
  sameAs: [EXTERNAL.linkedin, EXTERNAL.facebook, EXTERNAL.x, EXTERNAL.github],
};

/** Accueil : qui nous sommes, et le nom du site à afficher dans les résultats. */
export const DONNEES_ACCUEIL = {
  "@graph": [
    ORGANISATION,
    { "@type": "WebSite", "@id": SITE_ID, name: SITE_NAME, alternateName: "Intrepid Core", url: SITE_URL, inLanguage: "fr", publisher: { "@id": ORGANISATION_ID } },
  ],
};

const LCPI = {
  "@type": "SoftwareApplication",
  "@id": LCPI_ID,
  name: "LCPI",
  alternateName: "Logiciel de Calcul et Plateforme d'Ingénierie",
  url: absolue("/produits/lcpi"),
  image: absolue("/og/lcpi.png"),
  applicationCategory: "DesignApplication",
  applicationSubCategory: "Génie civil",
  operatingSystem: "Windows",
  inLanguage: "fr",
  featureList: MODULES.map((m) => `${m.complet} : ${m.accroche}`),
  publisher: { "@type": "Organization", "@id": ORGANISATION_ID, name: SITE_NAME, url: SITE_URL },
};

export const DONNEES_LCPI = LCPI;

/** Les montants viennent de la grille affichée : une seule source pour la page et pour les moteurs. */
export const DONNEES_TARIFS = {
  ...LCPI,
  offers: OFFRES.filter((o) => o.annuel !== null).map((o) => ({
    "@type": "Offer",
    name: `LCPI ${o.nom}`,
    price: o.annuel,
    priceCurrency: "XOF",
    url: absolue("/tarifs"),
  })),
};

export type Etape = [nom: string, chemin: string];

/** Fil d'Ariane, de l'accueil à la page en cours. */
export function filAriane(...etapes: Etape[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Accueil", "/"] as Etape, ...etapes].map(([name, chemin], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolue(chemin) })),
  };
}

export const EDITEUR = {
  "@type": "Organization",
  "@id": ORGANISATION_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: absolue("/brand/logo-recherche.png") },
};

/** Description courte : coupée entre deux mots, à la longueur affichée par les moteurs. */
export function extrait(texte: string, max = 158) {
  const t = texte.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const coupe = t.slice(0, max - 1);
  return `${coupe.slice(0, coupe.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "")}…`;
}
