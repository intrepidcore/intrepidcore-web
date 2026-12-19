/** Les produits, tels que les contenus (documentation, tutoriels, nouveautés) les désignent. */
export const PRODUITS = ["aep", "structure", "assainissement", "lcpi", "ices"] as const;
export type Produit = (typeof PRODUITS)[number];

export const NOM_PRODUIT: Record<Produit, string> = {
  aep: "LCPI AEP",
  structure: "LCPI Structure",
  assainissement: "LCPI Assainissement",
  lcpi: "LCPI",
  ices: "ICES",
};

export const LIEN_PRODUIT: Record<Produit, string> = {
  aep: "/produits/lcpi/aep",
  structure: "/produits/lcpi/structure",
  assainissement: "/produits/lcpi/assainissement",
  lcpi: "/produits/lcpi",
  ices: "/produits/ices",
};
