import { champ, champParmi, date, lireDossier, liste, sansAccent, type Contenu } from "@/lib/contenu";
import { NOM_PRODUIT, PRODUITS, type Produit } from "@/lib/produits";

/**
 * Les rubriques du centre d'aide. « aVenir » liste les sujets qui manquent
 * encore : ils s'affichent comme tels, sans lien ni fausse page.
 */
export const RUBRIQUES = [
  { id: "demarrer", nom: "Bien démarrer", texte: "Créer ou ouvrir un premier projet.", aVenir: [] },
  { id: "installation", nom: "Installation", texte: "Installer, mettre à jour, désinstaller.", aVenir: ["Configuration matérielle conseillée par taille de modèle"] },
  { id: "licences", nom: "Comptes et licences", texte: "Enregistrer une licence et comprendre son échéance.", aVenir: ["Compte en ligne et transfert d'un poste à l'autre"] },
  { id: "guides", nom: "Guides LCPI", texte: "Les opérations courantes, module par module.", aVenir: ["Produire une note de calcul", "Publier un dossier de plans", "Comparer des scénarios"] },
  { id: "ices", nom: "Documentation ICES", texte: "Contrôler un document scellé et lire le verdict.", aVenir: [] },
  { id: "depannage", nom: "Dépannage", texte: "Les messages rencontrés et leur solution.", aVenir: [] },
  { id: "versions", nom: "Versions et compatibilité", texte: "Formats lus et écrits, moteurs, version distribuée.", aVenir: ["Formats d'échange du module Structure"] },
  { id: "questions", nom: "Questions fréquentes", texte: "Les réponses courtes.", aVenir: [] },
  { id: "support", nom: "Support", texte: "Signaler un problème et nous joindre.", aVenir: [] },
] as const;

export type RubriqueId = (typeof RUBRIQUES)[number]["id"];

export type Fiche = {
  slug: string;
  titre: string;
  resume: string;
  rubrique: RubriqueId;
  produit: Produit;
  ordre: number;
  maj: string;
  version: string;
  contenu: Contenu;
};

const IDS = RUBRIQUES.map((r) => r.id);

export const FICHES: Fiche[] = lireDossier("documentation")
  .map((c) => ({
    slug: c.slug,
    titre: champ(c, "titre"),
    resume: champ(c, "resume"),
    rubrique: champParmi(c, "rubrique", IDS),
    produit: champParmi(c, "produit", PRODUITS),
    ordre: Number(champ(c, "ordre")),
    maj: date(c, "maj"),
    version: champ(c, "version"),
    contenu: c,
  }))
  .sort((a, b) => IDS.indexOf(a.rubrique) - IDS.indexOf(b.rubrique) || a.ordre - b.ordre);

/** Index de recherche envoyé au navigateur : le texte y est sans accent, en minuscules. */
export type EntreeIndex = { href: string; titre: string; resume: string; groupe: string; produit: Produit; cle: string; corps: string };

export const INDEX_DOCUMENTATION: EntreeIndex[] = FICHES.map((f) => ({
  href: `/documentation/${f.slug}`,
  titre: f.titre,
  resume: f.resume,
  groupe: RUBRIQUES.find((r) => r.id === f.rubrique)!.nom,
  produit: f.produit,
  cle: sansAccent([f.titre, f.resume, NOM_PRODUIT[f.produit], ...f.contenu.titres.map((t) => t.texte), ...liste(f.contenu, "mots")].join(" ")),
  corps: sansAccent(f.contenu.texte),
}));

export const ficheParSlug = (slug: string) => FICHES.find((f) => f.slug === slug);
