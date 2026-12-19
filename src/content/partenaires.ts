/**
 * Partenaires établis. Règle absolue : aucune organisation n'entre dans cette
 * liste sans relation réelle et sans accord écrit de publication. « accord »
 * dit qui l'a donné et quand ; il n'est jamais affiché.
 * Un nom cité ailleurs sur le site (logiciel de référence, par exemple) n'est
 * pas un partenaire.
 */
export const FAMILLES = {
  technologique: "Partenaires technologiques",
  academique: "Partenaires académiques",
  scientifique: "Partenaires scientifiques",
  institutionnel: "Partenaires institutionnels",
  distribution: "Distribution et intégration",
} as const;

export type Partenaire = {
  id: string;
  nom: string;
  famille: keyof typeof FAMILLES;
  activite: string;
  collaboration: string;
  site: string;
  depuis: string;
  accord: string;
  logo?: { src: string; width: number; height: number };
};

export const PARTENAIRES: Partenaire[] = [];
