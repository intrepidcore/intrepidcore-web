import type { Shot } from "@/components/story/CaptureStory";

/**
 * Récits sur captures réelles de LCPI. Chaque texte décrit ce que la capture
 * montre ; les cadrages et les repères sont exprimés en fractions de l'image.
 */
const C = "/lcpi/captures/";
const FULL = { w: 1920, h: 1032 };

/** Section « Du modèle au résultat, sans boîte noire » de la page LCPI. */
export const PARCOURS: Shot[] = [
  {
    at: 0,
    titre: "Le modèle",
    texte: "Le projet réunit l'ouvrage, ses données et ses charges. Chaque objet est identifiable : ici une poutre de treillis, sa section H300 soudée, son acier S235 et la source de son matériau.",
    src: C + "structure-scenarios.webp",
    ...FULL,
    alt: "LCPI, vue rapprochée d'un treillis métallique et propriétés d'une poutre H300 soudée en acier S235.",
    focus: [0.14, 0.15, 1, 0.75],
    marks: [{ box: [0.82, 0.19, 0.995, 0.62], label: "Propriétés de l'objet" }],
  },
  {
    at: 0.17,
    titre: "La préparation",
    texte: "Les cas de charge sont rangés par calque, permanentes, exploitation, vent et séisme ; les combinaisons ELU et ELS sont listées avec leur finalité avant tout calcul.",
    src: C + "structure-dimensionnement.webp",
    ...FULL,
    alt: "LCPI, studio de dimensionnement : calques de charges et tableau des combinaisons ELU et ELS.",
    focus: [0, 0.5, 0.62, 1],
    marks: [{ box: [0.0, 0.64, 0.5, 0.97], label: "Combinaisons de charges" }],
  },
  {
    at: 0.34,
    titre: "Le calcul, après contrôle",
    texte: "Avant de calculer, le diagnostic sépare ce qui bloque de ce qui avertit. Quand aucun moteur qualifié ne couvre l'étude, LCPI le dit au lieu de rendre un résultat d'apparence normale.",
    src: C + "diagnostic-problemes.webp",
    ...FULL,
    alt: "LCPI, diagnostic de l'analyse : deux points bloquants et un avertissement de maillage.",
    focus: [0.08, 0.15, 0.82, 0.75],
    marks: [{ box: [0.61, 0.17, 0.8, 0.47], label: "Diagnostic de l'analyse" }],
  },
  {
    at: 0.51,
    titre: "Le contrôle",
    texte: "Les références restent à part. Le maillage natif est jugé sur une politique de qualité écrite avant la génération : 7 392 contrôles conformes, et l'application rappelle qu'une qualité géométrique ne dit rien de la convergence.",
    src: C + "structure-maillage-qualite.webp",
    ...FULL,
    alt: "LCPI, panneau de qualité du maillage : générateur natif, 7 392 conformes, 0 avertissement, 0 hors critère.",
    focus: [0.25, 0.1, 1, 0.85], // zoom limité : les identifiants internes du panneau restent illisibles
    marks: [{ box: [0.6, 0.17, 0.81, 0.55], label: "Qualité du maillage" }],
  },
  {
    at: 0.68,
    titre: "Les résultats",
    texte: "Les charges appliquées s'affichent en kilonewtons sur la vue 3D, avec la légende des déplacements nodaux, l'analyse et le traitement qui les ont produits.",
    src: C + "structure-charges.webp",
    w: 863,
    h: 582,
    alt: "LCPI, vue 3D des charges appliquées en kilonewtons et légende des déplacements nodaux.",
    focus: [0, 0, 1, 1],
    marks: [{ box: [0.74, 0.05, 0.99, 0.44], label: "Déplacements, analyse et traitement" }],
  },
  {
    at: 0.84,
    titre: "La traçabilité",
    texte: "Chaque résultat garde l'analyse qui l'a produit et l'empreinte de son entrée. Quand le modèle change, le bandeau le dit : le résultat affiché est périmé.",
    src: C + "structure-3d-deplacements.webp",
    ...FULL,
    alt: "LCPI, vue 3D d'un complexe de tours avec la légende de l'analyse RUN-001 et le bandeau signalant un résultat périmé.",
    focus: [0.12, 0.17, 0.86, 0.82],
    marks: [
      { box: [0.7, 0.25, 0.82, 0.52], label: "Analyse RUN-001" },
      { box: [0.16, 0.755, 0.52, 0.788], label: "Résultat périmé" },
    ],
  },
];

/** Section « Un espace de travail d'ingénieur » : une seule capture, parcourue zone par zone. */
const GRAPHE = { src: C + "graphe-projet.webp", ...FULL, alt: "LCPI, espace de travail : ruban, explorateur, plan d'un niveau, preuve et scellement, propriétés et tableau des sections." };
export const ESPACE: Shot[] = [
  {
    at: 0,
    titre: "L'espace entier",
    texte: "Un projet de structure ouvert sur un plan de niveau : toutes les zones de travail sont visibles en même temps, sans fenêtre à ouvrir.",
    ...GRAPHE,
    focus: [0, 0, 1, 1],
  },
  {
    at: 0.15,
    titre: "Le ruban suit l'étude",
    texte: "Projet, modèle, données, charges, scénarios, calcul, résultats, dimensionnement, livrables : les onglets suivent l'ordre d'une étude.",
    ...GRAPHE,
    focus: [0, 0, 0.55, 0.3],
    marks: [{ box: [0.003, 0.045, 0.47, 0.165], label: "Ruban" }],
  },
  {
    at: 0.3,
    titre: "Une sélection partagée",
    texte: "La dalle D-354 choisie dans le plan l'est aussi dans l'explorateur et dans les propriétés : les vues partagent la même sélection.",
    ...GRAPHE,
    focus: [0, 0.15, 0.62, 0.6],
    marks: [
      { box: [0.02, 0.175, 0.155, 0.565], label: "Explorateur" },
      { box: [0.315, 0.215, 0.362, 0.295], label: "Dalle D-354" },
    ],
  },
  {
    at: 0.45,
    titre: "Les propriétés",
    texte: "Identité, section et matériau de l'objet sélectionné, avec la source du matériau et l'accès aux bibliothèques.",
    ...GRAPHE,
    focus: [0.6, 0.15, 1, 0.58],
    marks: [{ box: [0.825, 0.185, 0.985, 0.545], label: "Propriétés de D-354" }],
  },
  {
    at: 0.6,
    titre: "Le tableau des objets",
    texte: "Les 34 sections du projet, avec forme, matériau, aire, inertie et nombre d'utilisations : le tableau se lit et se filtre comme les vues.",
    ...GRAPHE,
    focus: [0, 0.55, 0.62, 1],
    marks: [{ box: [0.004, 0.6, 0.405, 0.94], label: "Tableau des sections" }],
  },
  {
    at: 0.75,
    titre: "La preuve à côté du modèle",
    texte: "Le panneau de preuve relie la révision du modèle et l'analyse par leurs identifiants : le graphe mesure l'impact d'une modification.",
    ...GRAPHE,
    focus: [0.4, 0.08, 1, 0.7], // zoom limité, même raison
    marks: [{ box: [0.612, 0.175, 0.8, 0.35], label: "Preuve et scellement" }],
  },
  {
    at: 0.88,
    titre: "L'état, toujours lisible",
    texte: "La barre d'état résume le modèle : 2 902 nœuds, 5 874 barres, 1 794 panneaux, modèle calculable, non scellé.",
    ...GRAPHE,
    focus: [0, 0.78, 0.72, 1],
    marks: [{ box: [0.0, 0.966, 0.7, 0.998], label: "Barre d'état" }],
  },
];

/** Page Structure : un ouvrage modélisé, maillé, chargé, calculé, vérifié. */
export const STRUCTURE_CAPTURES: Shot[] = [
  {
    at: 0,
    titre: "Le modèle",
    texte: "Un complexe de tours d'essai : 2 902 nœuds, 5 874 barres et 1 794 panneaux, sous la norme BAEL 91 révisé 99. Chaque barre porte sa section et son matériau.",
    src: C + "structure-scenarios.webp",
    ...FULL,
    alt: "LCPI, studio des scénarios : treillis métallique en vue rapprochée et propriétés d'une poutre H300.",
    focus: [0.14, 0.15, 1, 0.8],
  },
  {
    at: 0.2,
    titre: "Le maillage",
    texte: "Les panneaux sont découpés en éléments. Le panneau de maillage dit ce qui a réellement servi : sur cette tour, le générateur externe Gmsh, 462 panneaux maillés et 1 332 encore à générer.",
    src: C + "structure-maillage.webp",
    ...FULL,
    alt: "LCPI, maillage d'une tour en 3D et panneau de maillage indiquant le générateur utilisé.",
    focus: [0.1, 0.12, 0.88, 0.92], // zoom limité, même raison
    marks: [{ box: [0.6, 0.17, 0.81, 0.7], label: "Ce qui a réellement servi" }],
  },
  {
    at: 0.4,
    titre: "Les charges",
    texte: "Les charges appliquées sont affichées en kilonewtons sur la vue 3D, avant le calcul et après.",
    src: C + "structure-charges.webp",
    w: 863,
    h: 582,
    alt: "LCPI, vue 3D des charges appliquées en kilonewtons.",
    focus: [0, 0.2, 0.75, 1],
  },
  {
    at: 0.6,
    titre: "Les résultats",
    texte: "Les déplacements nodaux du complexe, avec la légende de l'analyse qui les a produits. Le bandeau signale que le modèle a changé depuis le calcul.",
    src: C + "structure-3d-deplacements.webp",
    ...FULL,
    alt: "LCPI, vue 3D des déplacements nodaux d'un complexe de tours.",
    focus: [0.06, 0.17, 0.66, 0.8],
  },
  {
    at: 0.8,
    titre: "La vérification",
    texte: "Sur le complexe maillé par notre mailleur natif, 7 392 contrôles de qualité conformes, aucun hors critère. La qualité géométrique ne remplace pas l'étude de convergence.",
    src: C + "structure-maillage-qualite.webp",
    ...FULL,
    alt: "LCPI, panneau de qualité du maillage natif : 7 392 conformes.",
    focus: [0.25, 0.1, 1, 0.85], // zoom limité : les identifiants internes du panneau restent illisibles
    marks: [{ box: [0.6, 0.17, 0.81, 0.55], label: "Qualité du maillage" }],
  },
];
