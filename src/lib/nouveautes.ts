import { champ, champParmi, date, lireDossier, optionnel } from "@/lib/contenu";
import { PRODUITS, type Produit } from "@/lib/produits";

export const TYPES_NOUVEAUTE = ["Nouvelle version", "Fonctionnalités", "Améliorations", "Corrections", "Bêta"] as const;
export type TypeNouveaute = (typeof TYPES_NOUVEAUTE)[number];

export type Nouveaute = {
  slug: string;
  titre: string;
  date: string;
  produit: Produit;
  type: TypeNouveaute;
  version?: string;
  lien?: { href: string; texte: string };
  html: string;
};

/** De la plus récente à la plus ancienne. */
export const NOUVEAUTES: Nouveaute[] = lireDossier("nouveautes")
  .map((c) => {
    const href = optionnel(c, "lien");
    return {
      slug: c.slug,
      titre: champ(c, "titre"),
      date: date(c, "date"),
      produit: champParmi(c, "produit", PRODUITS),
      type: champParmi(c, "type", TYPES_NOUVEAUTE),
      version: optionnel(c, "version"),
      lien: href ? { href, texte: champ(c, "lien_texte") } : undefined,
      html: c.html,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));
