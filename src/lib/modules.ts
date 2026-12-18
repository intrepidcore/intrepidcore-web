/**
 * Les trois modules de LCPI : une seule source pour les cartes de l'accueil,
 * la page LCPI, le menu et les pages de module. Les statuts sont ceux que
 * nous avons publiés ; ils ne se réécrivent pas ici.
 */
export type ModuleSlug = "aep" | "structure" | "assainissement";

export type LcpiModule = {
  slug: ModuleSlug;
  nom: string;
  complet: string;
  accroche: string;
  statut: string;
  ton: "ok" | "neutral" | "pending";
  logo: { src: string; w: number; h: number; alt: string };
  /** Visuel d'ouverture, décliné en 900, 1600 et 2400 px de large. */
  visuel: { base: string; alt: string };
};

export const MODULES: LcpiModule[] = [
  {
    slug: "aep",
    nom: "AEP",
    complet: "Alimentation en eau potable",
    accroche: "Réseaux maillés, optimisation des diamètres et incertitude des données.",
    statut: "Implémenté et testé",
    ton: "neutral",
    logo: { src: "/lcpi/aep/logo.svg", w: 1024, h: 704, alt: "Logo du module AEP : deux mailles hexagonales et un nœud mis en évidence" },
    visuel: { base: "/lcpi/aep/ouverture", alt: "Sculpture de verre et d'aluminium : une sphère d'eau traversée de rubans en orbite." },
  },
  {
    slug: "structure",
    nom: "Structure",
    complet: "Solveur de structures par éléments finis",
    accroche: "Ossatures, dalles, voiles et fondations, du modèle au dimensionnement.",
    statut: "Qualifié techniquement",
    ton: "ok",
    logo: { src: "/lcpi/structure/logo.svg", w: 576, h: 576, alt: "Logo du module Structure : carrés concentriques à angles arrondis" },
    visuel: { base: "/lcpi/structure/ouverture", alt: "Sculpture d'aluminium et de verre : poutres et plaques assemblées en nœud porteur." },
  },
  {
    slug: "assainissement",
    nom: "Assainissement",
    complet: "Réseaux gravitaires",
    accroche: "Réseaux d'eaux usées gravitaires sur un modèle de type SWMM.",
    statut: "Expérimental",
    ton: "pending",
    logo: { src: "/lcpi/assainissement/logo.webp", w: 800, h: 597, alt: "Logo du module Assainissement : relief en bleu et orange creusé de talwegs" },
    visuel: { base: "/lcpi/assainissement/ouverture", alt: "Rubans d'aluminium et de verre ondulant comme un écoulement." },
  },
];

export const moduleBySlug = (slug: ModuleSlug) => MODULES.find((m) => m.slug === slug)!;

export const srcSet = (base: string) => `${base}-900.webp 900w, ${base}-1600.webp 1600w, ${base}-2400.webp 2400w`;
