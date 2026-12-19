import { champ, champParmi, date, lireDossier, liste, optionnel, sansAccent, type Contenu } from "@/lib/contenu";
import { NOM_PRODUIT, PRODUITS, type Produit } from "@/lib/produits";
import { ARTICLES, formatDate } from "@/lib/publications";

export const NIVEAUX = ["Découverte", "Intermédiaire", "Avancé"] as const;
export type Niveau = (typeof NIVEAUX)[number];

/**
 * Les parcours et leurs thèmes. Un thème n'est pas un tutoriel : il dit ce que
 * le parcours couvrira. Il devient un lien quand un tutoriel publié porte le
 * même domaine et le même parcours.
 */
export const PARCOURS: { id: "aep" | "structure" | "assainissement" | "ices"; nom: string; but: string; themes: string[] }[] = [
  {
    id: "aep",
    nom: "Eau potable avec LCPI AEP",
    but: "Passer d'un plan et d'une population à un réseau dimensionné et contrôlé.",
    themes: ["Découverte du module", "Modélisation d'un réseau", "Configuration hydraulique", "Simulation", "Optimisation", "Interprétation des résultats"],
  },
  {
    id: "structure",
    nom: "Structures avec LCPI Structure",
    but: "Modéliser un bâtiment, le calculer et savoir si le résultat tient debout.",
    themes: ["Découverte de l'environnement", "Modélisation des ouvrages", "Gestion des charges", "Calcul structurel", "Vérification", "Lecture des résultats"],
  },
  {
    id: "assainissement",
    nom: "Réseaux gravitaires avec LCPI Assainissement",
    but: "Partir du terrain et de la pluie pour arriver à un réseau qui s'écoule.",
    themes: ["Préparation des données", "Délimitation des bassins versants", "Construction des réseaux", "Modélisation hydraulique", "Dimensionnement et vérification"],
  },
  {
    id: "ices",
    nom: "Preuve de calcul avec ICES",
    but: "Contrôler soi-même qu'un document de calcul est intact et savoir qui l'a signé.",
    themes: ["Vérification des calculs", "Méthodes de calcul et empreinte", "Utilisation des outils", "Bonnes pratiques de confiance"],
  },
];

export type Fichier = { nom: string; href: string };

export type Tutoriel = {
  slug: string;
  titre: string;
  resume: string;
  logiciel: Produit;
  domaine: string;
  niveau: Niveau;
  duree: number;
  maj: string;
  version: string;
  parcours: string;
  ordre: number;
  prerequis: string[];
  objectifs: string[];
  fichiers: Fichier[];
  video?: string;
  sousTitres?: string;
  contenu: Contenu;
};

export const TUTORIELS: Tutoriel[] = lireDossier("tutoriels")
  .map((c) => ({
    slug: c.slug,
    titre: champ(c, "titre"),
    resume: champ(c, "resume"),
    logiciel: champParmi(c, "logiciel", PRODUITS),
    domaine: champ(c, "domaine"),
    niveau: champParmi(c, "niveau", NIVEAUX),
    duree: Number(champ(c, "duree")),
    maj: date(c, "maj"),
    version: champ(c, "version"),
    parcours: champParmi(c, "parcours", PARCOURS.map((p) => p.id)),
    ordre: Number(champ(c, "ordre")),
    prerequis: liste(c, "prerequis"),
    objectifs: liste(c, "objectifs"),
    fichiers: liste(c, "fichiers").map((l) => {
      const [nom, href] = l.split("|").map((x) => x.trim());
      if (!href) throw new Error(`Fichier sans adresse dans ${c.slug} : ${l}`);
      return { nom, href };
    }),
    video: optionnel(c, "video"),
    sousTitres: optionnel(c, "sous_titres"),
    contenu: c,
  }))
  .sort((a, b) => a.parcours.localeCompare(b.parcours) || a.ordre - b.ordre);

export const tutorielParSlug = (slug: string) => TUTORIELS.find((t) => t.slug === slug);

/** Une ressource du catalogue : un tutoriel à suivre, ou un article à lire. */
export type Ressource = {
  href: string;
  genre: "Tutoriel" | "Lecture";
  titre: string;
  resume: string;
  logiciel: Produit;
  domaine: string;
  niveau: Niveau | null;
  minutes: number | null;
  dateLabel: string;
  cle: string;
  corps: string;
};

const PRODUIT_DU_THEME: Record<string, Produit> = { Structures: "structure", Hydraulique: "aep", Fiabilité: "aep", Vérification: "ices" };

export const CATALOGUE: Ressource[] = [
  ...TUTORIELS.map((t) => ({
    href: `/university/${t.slug}`,
    genre: "Tutoriel" as const,
    titre: t.titre,
    resume: t.resume,
    logiciel: t.logiciel,
    domaine: t.domaine,
    niveau: t.niveau,
    minutes: t.duree,
    dateLabel: formatDate(t.maj),
    cle: sansAccent([t.titre, t.resume, t.domaine, NOM_PRODUIT[t.logiciel], ...t.objectifs].join(" ")),
    corps: sansAccent(t.contenu.texte),
  })),
  // Les articles repris sur le site servent d'explications scientifiques ; leur genre le dit.
  ...ARTICLES.filter((a) => a.reproduced).map((a) => ({
    href: `/publications/${a.slug}`,
    genre: "Lecture" as const,
    titre: a.title,
    resume: a.subtitle,
    logiciel: PRODUIT_DU_THEME[a.category] ?? ("lcpi" as Produit),
    domaine: a.category,
    niveau: null,
    minutes: a.readingMinutes,
    dateLabel: formatDate(a.date),
    cle: sansAccent([a.title, a.subtitle, a.category].join(" ")),
    corps: "",
  })),
];
