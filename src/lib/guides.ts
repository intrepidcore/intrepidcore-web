import { afficher, CALCULATEURS, exemple, type CalculateurId } from "@/lib/calculateurs";
import { champ, champParmi, date, lireDossier, liste, optionnel, type Contenu, type Entete } from "@/lib/contenu";

/**
 * Guides de calcul : une page par métier, qui donne la suite des étapes, et
 * des guides qui traitent chacun un calcul avec un exemple chiffré.
 *
 * Dans le texte, {{nom}} est remplacé par le résultat du calculateur du guide
 * et {{e.nom}} par une donnée de son exemple. Un nom inconnu arrête la
 * compilation : aucun nombre d'exemple n'est recopié à la main.
 */
export const METIERS = [
  { id: "eau-potable", nom: "Eau potable", module: { nom: "LCPI AEP", href: "/produits/lcpi/aep" } },
  { id: "structures", nom: "Structures", module: { nom: "LCPI Structure", href: "/produits/lcpi/structure" } },
  { id: "assainissement", nom: "Assainissement pluvial", module: { nom: "LCPI Assainissement", href: "/produits/lcpi/assainissement" } },
  { id: "controle", nom: "Contrôle des calculs", module: { nom: "ICES", href: "/produits/ices" } },
] as const;

export type MetierId = (typeof METIERS)[number]["id"];
const IDS = METIERS.map((m) => m.id);
const CALCULS = Object.keys(CALCULATEURS) as CalculateurId[];

function preparer(corps: string, entete: Entete, slug: string) {
  const id = entete.calculateur as CalculateurId | undefined;
  if (!id) return corps;
  const ex = exemple(id);
  return corps.replace(/\{\{(e\.)?([a-z0-9]+)\}\}/g, (_, donnee, nom) => {
    if (donnee) {
      const c = ex.champs.find((x) => x.id === nom);
      if (c) return c.defaut.toLocaleString("fr-FR", { maximumFractionDigits: 3 });
    } else {
      const s = ex.sorties.find((x) => x.id === nom);
      if (s) return afficher(s);
    }
    throw new Error(`Valeur « ${nom} » inconnue dans le guide ${slug}`);
  });
}

export type Metier = { id: MetierId; nom: string; module: { nom: string; href: string }; titre: string; titreMoteur: string; resume: string; maj: string; href: string; contenu: Contenu };

export const PAGES_METIER: Metier[] = METIERS.map((m) => {
  const c = lireDossier("metiers").find((x) => x.slug === m.id);
  if (!c) throw new Error(`Page métier absente : ${m.id}`);
  return { ...m, titre: champ(c, "titre"), titreMoteur: champ(c, "titre_moteur"), resume: champ(c, "resume"), maj: date(c, "maj"), href: `/guides/${m.id}`, contenu: c };
});

export type Guide = {
  slug: string;
  titre: string;
  titreMoteur: string;
  resume: string;
  metier: MetierId;
  ordre: number;
  maj: string;
  calculateur: CalculateurId;
  /** Démonstration animée ajoutée sous le texte. */
  demo?: string;
  sources: string[];
  href: string;
  contenu: Contenu;
};

export const GUIDES: Guide[] = lireDossier("guides", preparer)
  .map((c) => {
    const metier = champParmi(c, "metier", IDS);
    return {
      slug: c.slug,
      titre: champ(c, "titre"),
      titreMoteur: champ(c, "titre_moteur"),
      resume: champ(c, "resume"),
      metier,
      ordre: Number(champ(c, "ordre")),
      maj: date(c, "maj"),
      calculateur: champParmi(c, "calculateur", CALCULS),
      demo: optionnel(c, "demo"),
      sources: liste(c, "sources"),
      href: `/guides/${metier}/${c.slug}`,
      contenu: c,
    };
  })
  .sort((a, b) => IDS.indexOf(a.metier) - IDS.indexOf(b.metier) || a.ordre - b.ordre);

export const guidesDuMetier = (id: MetierId) => GUIDES.filter((g) => g.metier === id);
export const metierParId = (id: string) => PAGES_METIER.find((m) => m.id === id);
