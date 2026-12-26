import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import katex from "katex";
import { Marked } from "marked";

/**
 * Contenus éditoriaux : un fichier Markdown par contenu, rangé dans
 * src/content/<dossier>. Ajouter un fichier suffit à publier une page, une
 * nouveauté ou un tutoriel ; aucune interface n'est à modifier.
 *
 * L'en-tête, entre deux lignes « --- », contient des « clé: valeur » et des
 * listes (une ligne « - élément » par élément). Un contenu marqué
 * « brouillon: oui » ne sort jamais en ligne ; en local, la variable
 * APERCU_BROUILLONS=1 permet de le relire.
 */
export type Dossier = "documentation" | "tutoriels" | "nouveautes" | "etudes-de-cas" | "carrieres" | "evenements" | "guides" | "metiers";

export type Entete = Record<string, string | string[]>;

export type Contenu = {
  slug: string;
  entete: Entete;
  html: string;
  /** Titres de niveau 2, pour le sommaire et les chapitres. */
  titres: { id: string; texte: string }[];
  /** Texte brut, pour la recherche. */
  texte: string;
};

export const APERCU = process.env.APERCU_BROUILLONS === "1";

export const sansAccent = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const enSlug = (s: string) =>
  sansAccent(s)
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z0-9#]+;/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function lireEntete(brut: string, fichier: string): { entete: Entete; corps: string } {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(brut.replace(/\r\n/g, "\n"));
  if (!m) throw new Error(`En-tête absent : ${fichier}`);
  const entete: Entete = {};
  let cle = "";
  for (const ligne of m[1].split("\n")) {
    if (!ligne.trim()) continue;
    const element = /^\s*-\s+(.*)$/.exec(ligne);
    if (element && cle) {
      const liste = Array.isArray(entete[cle]) ? (entete[cle] as string[]) : [];
      entete[cle] = [...liste, element[1].trim()];
      continue;
    }
    const paire = /^([a-z_]+):\s*(.*)$/.exec(ligne);
    if (!paire) throw new Error(`Ligne d'en-tête illisible dans ${fichier} : ${ligne}`);
    cle = paire[1];
    entete[cle] = paire[2].trim();
  }
  return { entete, corps: m[2] };
}

/** Espaces insécables du français, hors du code et des balises : jamais de « : » seul en début de ligne. */
function insecables(html: string) {
  return html
    .split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<math[\s\S]*?<\/math>|<[^>]+>)/)
    .map((m, i) => (i % 2 ? m : m.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (%|[mck]?m\b|ha\b|kN|[Mk]Pa|L\/|kW|minutes\b|Go\b|bits\b)/g, "$1\u00a0$2")))
    .join("");
}

/**
 * Formule LaTeX rendue en MathML à la compilation : aucun script ni police à
 * charger, et une formule lisible par les lecteurs d'écran.
 */
const lisible = (tex: string) =>
  tex
    .trim()
    .replace(/[\u202f\u00a0]/g, "\\,")
    .replace(/(\d),(?=\d)/g, "$1{,}")
    // Un indice de plusieurs lettres est un mot : il s'écrit droit.
    .replace(/_\{([A-Za-zÀ-ÿ]{2,})\}/g, "_{\\text{$1}}");

function formule(tex: string, displayMode: boolean) {
  return katex
    .renderToString(lisible(tex), { output: "mathml", displayMode, throwOnError: true, strict: "ignore" })
    .replace(/<annotation[\s\S]*?<\/annotation>/g, "");
}

function rendre(corps: string) {
  const titres: Contenu["titres"] = [];
  const md = new Marked({
    gfm: true,
    extensions: [
      {
        name: "formule",
        level: "inline",
        start: (src: string) => src.indexOf("$"),
        tokenizer(src: string) {
          const m = /^\$([^$\n]+)\$/.exec(src);
          return m ? { type: "formule", raw: m[0], tex: m[1] } : undefined;
        },
        renderer: (t) => formule(t.tex, false),
      },
    ],
    renderer: {
      code({ text, lang }) {
        if (lang === "math") return `<div class="formule">${text.trim().split("\n").map((l) => formule(l, true)).join("")}</div>\n`;
        return `<pre><code>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</code></pre>\n`;
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const texte = html.replace(/<[^>]+>/g, "");
        const id = enSlug(texte);
        if (depth === 2) titres.push({ id, texte: decoder(texte) });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      link({ href, tokens }) {
        const html = this.parser.parseInline(tokens);
        const dehors = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${href}"${dehors}>${html}</a>`;
      },
    },
  });
  const html = insecables(md.parse(corps, { async: false }));
  return { html, titres, texte: decoder(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() };
}

function decoder(s: string) {
  return s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

const cache = new Map<Dossier, Contenu[]>();

/** « preparer » complète le texte avant sa mise en forme (les nombres calculés des guides). */
export function lireDossier(dossier: Dossier, preparer: (corps: string, entete: Entete, slug: string) => string = (c) => c): Contenu[] {
  const deja = cache.get(dossier);
  if (deja) return deja;
  const racine = path.join(process.cwd(), "src", "content", dossier);
  const liste = (existsSync(racine) ? readdirSync(racine) : [])
    // Un nom qui commence par un tiret bas est un modèle à copier, jamais un contenu.
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => {
      const { entete, corps } = lireEntete(readFileSync(path.join(racine, f), "utf8"), `${dossier}/${f}`);
      const slug = f.replace(/\.md$/, "");
      return { slug, entete, ...rendre(preparer(corps, entete, slug)) };
    })
    .filter((c) => APERCU || c.entete.brouillon !== "oui");
  cache.set(dossier, liste);
  return liste;
}

/** Champ obligatoire : la compilation s'arrête plutôt que de publier un contenu incomplet. */
export function champ(c: Contenu, cle: string): string {
  const v = c.entete[cle];
  if (typeof v !== "string" || !v) throw new Error(`Champ « ${cle} » manquant dans ${c.slug}`);
  return v;
}

export function champParmi<T extends string>(c: Contenu, cle: string, permis: readonly T[]): T {
  const v = champ(c, cle);
  if (!permis.includes(v as T)) throw new Error(`Valeur « ${v} » inconnue pour « ${cle} » dans ${c.slug} (attendu : ${permis.join(", ")})`);
  return v as T;
}

export function optionnel(c: Contenu, cle: string): string | undefined {
  const v = c.entete[cle];
  return typeof v === "string" && v ? v : undefined;
}

export function liste(c: Contenu, cle: string): string[] {
  const v = c.entete[cle];
  return Array.isArray(v) ? v : typeof v === "string" && v ? [v] : [];
}

/** Date au format AAAA-MM-JJ, contrôlée. */
export function date(c: Contenu, cle: string): string {
  const v = champ(c, cle);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) throw new Error(`Date « ${v} » invalide dans ${c.slug}`);
  return v;
}
