import data from "@/content/publications/articles.json";

export type Block =
  | { type: "h2" | "h3"; text: string }
  | { type: "p" | "quote"; html: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "code"; text: string }
  | { type: "rule" }
  | { type: "figure"; src: string; width: number; height: number; alt: string; caption: string; origin: string };

export type Article = {
  slug: string;
  source: "medium" | "substack" | "intrepidcore";
  title: string;
  subtitle: string;
  date: string;
  url: string;
  author: string;
  category: string;
  readingMinutes: number | null;
  reproduced: boolean;
  note: string;
  cover: string | null;
  blocks: Block[];
};

export const ARTICLES = (data as Article[]).slice().sort((a, b) => b.date.localeCompare(a.date));

export const CATEGORIES = ["Structures", "Hydraulique", "Fiabilité", "Vérification"] as const;

export const SOURCE_LABEL: Record<Article["source"], string> = {
  medium: "Medium",
  substack: "Substack",
  intrepidcore: "intrepidcore.net",
};

/**
 * Titres affichés par les moteurs de recherche quand le titre publié dépasse la
 * longueur qu'ils montrent. Le titre de l'article, sur la page, ne change pas.
 */
const TITRES_COURTS: Record<string, string> = {
  "conduite-et-signature": "Signature numérique : la preuve doit durer autant que l'ouvrage",
  "savoir-verifier-un-resultat-compte": "Vérifier un résultat compte plus que manier le logiciel",
  "notre-solveur-de-structures-a-fini": "Notre solveur de structures est développé, pas encore approuvé",
  "remplacer-un-mailleur-de-reference": "Remplacer un mailleur de référence, cas par cas",
  "pourquoi-le-plus-petit-de-nos-modeles": "L'histoire de notre solveur de structures par éléments finis",
  "trois-defauts-deux-reseaux-publics": "HEO, l'histoire d'un optimiseur de réseaux d'eau potable",
  "nexus-eau-energie-intermittence": "Nexus eau-énergie en Afrique : réseaux d'eau et coupures",
  "cent-mille-calculs-pour-une-seule": "Probabilité de défaillance : éviter cent mille calculs",
  "apprentissage-actif-fiabilite-hydraulique": "Fiabilité hydraulique d'un réseau d'eau et apprentissage actif",
};

export const titreRecherche = (a: Article) => TITRES_COURTS[a.slug] ?? a.title;

export function getArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}

export function formatDate(iso: string) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

/** Texte brut d'un bloc HTML restreint (pour les descriptions et le comptage). */
export function plain(html: string) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** Chapô : sous-titre publié, sinon premier paragraphe. */
export function lede(a: Article) {
  if (a.subtitle) return a.subtitle;
  const p = a.blocks.find((b) => b.type === "p") as { html: string } | undefined;
  return p ? plain(p.html) : "";
}

export function neighbours(slug: string) {
  const i = ARTICLES.findIndex((a) => a.slug === slug);
  return { newer: i > 0 ? ARTICLES[i - 1] : undefined, older: i >= 0 && i < ARTICLES.length - 1 ? ARTICLES[i + 1] : undefined };
}

export function related(a: Article, n = 3) {
  const same = ARTICLES.filter((x) => x.slug !== a.slug && x.category === a.category && x.reproduced);
  const other = ARTICLES.filter((x) => x.slug !== a.slug && x.category !== a.category && x.reproduced);
  return [...same, ...other].slice(0, n);
}
