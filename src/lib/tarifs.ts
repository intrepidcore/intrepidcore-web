/**
 * Données de la page Tarifs. Source unique des règles : note « Paliers et prix de LCPI »,
 * version 0.7 du 14 décembre 2026 (ce fichier ne contredit jamais cette note). Conception de la
 * page : référence de conception v0.1 du 18 décembre 2026.
 *
 * Deux états commandés par ETAT, sans changement d'architecture. Les blocs dont la décision n'est
 * pas prise existent avec un drapeau à faux ; ils ne s'affichent que si le drapeau est vrai ET si
 * leur contenu validé est renseigné (aucun montant d'hypothèse ne figure ici).
 */
import { EXTERNAL } from "@/lib/site";

export type Etat = "precommercialisation" | "commercialisation";
export const ETAT = "precommercialisation" as Etat;

/** Adresse de souscription sur le compte : inexistante tant que le mécanisme de compte n'est pas réalisé. */
export const COMPTE_URL: string | null = null;

export const PUBLIE = {
  /** Plan Établissement : montant et conditions non confirmés. */
  etablissement: false,
  /** Licence Fondatrice : décision D-9 non tranchée. */
  fondatrice: false,
  /** Récit de la licence (compte, poste, hors ligne) : mécanisme ni réalisé ni validé (ADR-020 A1). */
  recitLicence: false,
  /** Nom du prestataire de paiement : décision D-12. */
  prestatairePaiement: false,
  /** Mensuels en euros : décision D-14. */
  mensuelEuro: false,
  /** Plafonds Structure et Assainissement calés sur la taille réelle des modèles. */
  plafondsCales: false,
} as const;

export type OffreId = "starter" | "etudiant" | "pro" | "max";

export type Offre = {
  id: OffreId;
  nom: string;
  pour: string;
  /** Montants en FCFA ; null si non fixé (le sélecteur de période se masque alors). */
  annuel: number | null;
  mensuel: number | null;
  /** Comment le mensuel se déduit de l'annuel, écrit en clair. */
  regleMensuel?: string;
  /** Prix annuel affiché en euros, à titre indicatif. */
  euroAnnuel?: number;
  /** Libellé de période quand le prix est nul. */
  gratuit?: string;
  parPoste?: boolean;
  postes: string;
  /** Ce qui change par rapport à l'offre précédente : trois lignes au plus, tirées de la matrice. */
  change: string[];
};

export const OFFRES: Offre[] = [
  {
    id: "starter",
    nom: "Starter",
    pour: "L'ingénieur qui évalue, le micro bureau d'études, l'agent d'une régie qui vérifie un dossier reçu.",
    annuel: 0,
    mensuel: 0,
    gratuit: "Gratuit, sans durée",
    postes: "Aucun abonnement, aucune échéance",
    change: ["Modèles jusqu'à 50 nœuds AEP, 100 barres, 15 bassins", "Exports PDF, CSV, JSON et XLSX", "Support par la communauté"],
  },
  {
    id: "etudiant",
    nom: "Étudiant",
    pour: "L'étudiant inscrit en génie civil, hydraulique ou assainissement, sur sa machine personnelle.",
    annuel: 45000,
    mensuel: 3750,
    regleMensuel: "Le douzième de l'annuel, sans majoration.",
    euroAnnuel: 69,
    postes: "Un emplacement, une année académique",
    change: ["Modèles jusqu'à 150 nœuds, 400 barres, 50 bassins", "Plans DXF et SVG, export GeoPackage", "Scénarios, variantes et optimisation NSGA-II"],
  },
  {
    id: "pro",
    nom: "Pro",
    pour: "L'indépendant et le bureau d'études qui produisent des dossiers vendus.",
    annuel: 180000,
    mensuel: 18000,
    regleMensuel: "Le douzième de l'annuel, majoré de 20 %.",
    euroAnnuel: 275,
    postes: "Un emplacement par poste",
    change: ["Modèles sans limite de taille", "Cahier de plans d'exécution", "Support par courriel sous 5 jours"],
  },
  {
    id: "max",
    nom: "Max",
    pour: "Le bureau qui révise, approuve et suit un ouvrage jusqu'à l'As-Built.",
    annuel: 300000,
    mensuel: 30000,
    regleMensuel: "Le douzième de l'annuel, majoré de 20 %.",
    euroAnnuel: 458,
    parPoste: true,
    postes: "Un emplacement par poste, trois postes au minimum",
    change: ["IFC et SAF, incertitude et Monte-Carlo", "Circuit de revue, chaîne de preuve APD, EXE, As-Built", "Support sous 48 heures"],
  },
];

/** Condition d'activation du sélecteur de période : chaque offre affichée a ses deux montants. */
export const PERIODE_ACTIVE = OFFRES.every((o) => o.annuel !== null && o.mensuel !== null);

/** Les trois engagements qui ne dépendent d'aucune offre (statut approuvé dans la note). */
export const ENGAGEMENTS = [
  {
    titre: "Le sceau ICES n'est jamais facturé",
    texte: "Ni le scellement ni la vérification, à aucune offre, Starter comprise. Aucune marque d'offre n'entre dans le dossier scellé.",
  },
  {
    titre: "Ouvrir, lire et vérifier un projet reste sans plafond",
    texte: "À toutes les offres. Les limites ne portent que sur la création et la modification des modèles.",
  },
  {
    titre: "LCPI ne bride pas la qualité numérique des calculs selon l'offre",
    texte:
      "Toutes les méthodes qualifiées et leurs vérifications figurent dans chaque offre. Ce qui varie : la taille des modèles, les livrables, l'exploration et le travail en équipe.",
  },
];

/** Inclus dans toutes les offres. */
export const INVARIANTS = [
  "Modules AEP, Assainissement et Structure",
  "Sceau ICES, sans filigrane ni mention dégradante",
  "Ouverture et vérification d'un dossier scellé, sans plafond",
  "Les quatre profils métier",
  "Toutes les méthodes qualifiées et leurs vérifications",
  "Usage commercial",
  "Import EPANET et SWMM",
  "Exports PDF, CSV, JSON et XLSX",
];

export type Valeur = string | boolean;
export type Ligne = { libelle: string; valeurs: [Valeur, Valeur, Valeur, Valeur]; provisoire?: boolean; note?: string };
export type Famille = { titre: string; lignes: Ligne[] };

/** Matrice des fonctionnalités, reprise de la note 0.7 sans ajout. Ordre des valeurs : Starter, Étudiant, Pro, Max. */
export const MATRICE: Famille[] = [
  {
    titre: "Taille des modèles créés ou modifiés",
    lignes: [
      { libelle: "Réseau AEP, nœuds", valeurs: ["50", "150", "Sans limite", "Sans limite"] },
      { libelle: "Structure, barres", valeurs: ["100", "400", "Sans limite", "Sans limite"], provisoire: !PUBLIE.plafondsCales },
      { libelle: "Assainissement, bassins", valeurs: ["15", "50", "Sans limite", "Sans limite"], provisoire: !PUBLIE.plafondsCales },
    ],
  },
  {
    titre: "Livrables",
    lignes: [
      { libelle: "Plans normatifs DXF et SVG, export GeoPackage", valeurs: [false, true, true, true] },
      { libelle: "Cahier de plans d'exécution", valeurs: [false, false, true, true] },
      { libelle: "Interopérabilité BIM, IFC et SAF", valeurs: [false, false, false, true] },
    ],
  },
  {
    titre: "Exploration",
    lignes: [
      { libelle: "Scénarios, variantes, phasage", valeurs: [false, true, true, true] },
      { libelle: "Optimisation multiobjectif NSGA-II", valeurs: [false, true, true, true] },
      { libelle: "Incertitude, Monte-Carlo, Pareto, décision multicritère", valeurs: [false, false, false, true] },
    ],
  },
  {
    titre: "Équipe et support",
    lignes: [
      { libelle: "Circuit de revue et d'approbation à plusieurs acteurs", valeurs: [false, false, false, true] },
      { libelle: "Chaîne de preuve APD, EXE, As-Built", valeurs: [false, false, false, true] },
      { libelle: "Lecture des packs signés de tiers", valeurs: [false, false, false, true], note: "La licence d'un pack se négocie à part." },
      { libelle: "Support", valeurs: ["Communauté", "Communauté", "Courriel sous 5 jours", "Sous 48 heures"], note: "Délais de support réservés à l'abonnement annuel." },
    ],
  },
];

/** Règles de période et d'essai, écrites en clair (statut approuvé). */
export const REGLES = {
  periode:
    "Le mensuel de Pro et de Max vaut le douzième de l'annuel majoré de 20 %, celui d'Étudiant le douzième sans majoration. Le mensuel se résilie à trente jours, n'ouvre pas la montée de version majeure et n'engage aucun délai de support ; l'annuel prépayé porte ces trois engagements.",
  essai:
    "Trente jours d'une offre payante, à activer quand vous le voulez dans les douze mois suivant l'inscription, un essai par compte. Tout modèle construit pendant l'essai reste ouvrable, exportable en PDF et scellable à vie.",
  plafonds:
    "Les plafonds Structure et Assainissement sont provisoires : ils seront calés sur la taille réelle des modèles avant l'ouverture commerciale.",
};

export type Question = { q: string; r: string; publie: boolean };

/** Questions fréquentes : seules les réponses dont la règle est approuvée sont publiées. */
export const FAQ: Question[] = [
  {
    q: "Que se passe-t-il lorsque la licence expire ?",
    r: "La création et la modification des modèles se bloquent. L'ouverture, la lecture, la vérification et l'export de vos projets restent acquis à vie.",
    publie: true,
  },
  {
    q: "Puis-je ouvrir un ancien projet ?",
    r: "Oui, à toutes les offres et sans plafond. Un modèle construit pendant l'essai reste ouvrable, exportable en PDF et scellable à vie.",
    publie: true,
  },
  {
    q: "Puis-je vérifier un projet sans renouveler mon abonnement ?",
    r: "Oui. La vérification n'est jamais facturée ni plafonnée, et Starter, gratuit, la permet.",
    publie: true,
  },
  {
    q: "Comment fonctionnent les licences pour plusieurs postes ?",
    r: "Chaque poste occupe un emplacement. L'offre Max se souscrit pour trois postes au minimum, au prix indiqué par poste.",
    publie: true,
  },
  {
    q: "Quelles sont les différences entre les offres ?",
    r: "La taille des modèles, les livrables, l'exploration, le travail en équipe et le support. Jamais la qualité numérique des calculs ni leurs contrôles. Le comparatif détaille chaque ligne.",
    publie: true,
  },
  // Brouillons : publiés une fois le mécanisme de compte réalisé et validé (ADR-020, amendement A1).
  { q: "Puis-je travailler sans Internet ?", r: "", publie: false },
  { q: "Que se passe-t-il lorsque je change d'ordinateur ?", r: "", publie: false },
];

/** Bloc Établissement : aucun montant n'est renseigné tant qu'il n'est pas confirmé. */
export const ETABLISSEMENT: { montant: number | null; conditions: string[]; regle: string } = {
  montant: null,
  conditions: [],
  regle: "Un établissement ne peut jamais acheter les licences Étudiant de ses étudiants.",
};

/** Licence Fondatrice : décision D-9 non tranchée, aucune valeur. */
export const FONDATRICE: { prix: number | null; places: number | null; conditions: string[] } = { prix: null, places: null, conditions: [] };

/** Actions de la page selon l'état. Chaque bouton mène à un parcours qui fonctionne aujourd'hui. */
export const ACTIONS = {
  essai: { label: "Candidater à la bêta", href: EXTERNAL.beta, note: "Bêta de LCPI V1 du 28 décembre 2026 au 28 janvier 2027 : questionnaire de cinq minutes." },
  principale:
    ETAT === "commercialisation" && COMPTE_URL
      ? { label: "Souscrire sur votre compte", href: COMPTE_URL, note: "Paiement par Mobile Money, à votre initiative." }
      : {
          label: "Suivre l'ouverture commerciale",
          href: EXTERNAL.linkedin,
          note: "La souscription ouvrira après l'immatriculation de la société. Les annonces passent par la page LinkedIn d'IntrepidCore.",
        },
};

export const fcfa = (n: number) => n.toLocaleString("fr-FR");
