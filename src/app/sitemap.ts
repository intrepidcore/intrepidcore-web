import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/publications";
import { FICHES } from "@/lib/documentation";
import { PAGES_FUTURES_OUVERTES } from "@/lib/navigation";
import { NOUVEAUTES } from "@/lib/nouveautes";
import { ETUDES, POSTES } from "@/lib/rubriques-futures";
import { SITE_URL } from "@/lib/site";
import { GUIDES, PAGES_METIER } from "@/lib/guides";
import { TUTORIELS } from "@/lib/academy";

/**
 * Date du dernier changement réel de chaque page. À mettre à jour quand son
 * contenu change : une date fausse apprend aux moteurs à ne plus la croire.
 */
const MODIFIEES: Record<string, string> = {
  "": "2026-12-26",
  "/produits/lcpi": "2026-12-26",
  "/produits/lcpi/aep": "2026-12-26",
  "/produits/lcpi/structure": "2026-12-26",
  "/produits/lcpi/assainissement": "2026-12-26",
  "/tarifs": "2026-12-26",
  "/entreprise": "2026-12-26",
  "/contact": "2026-12-22",
  "/mentions-legales": "2026-12-22",
  "/politique-confidentialite": "2026-12-25",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/produits/lcpi",
    "/produits/lcpi/aep",
    "/produits/lcpi/structure",
    "/produits/lcpi/assainissement",
    "/produits/ices",
    "/tarifs",
    "/publications",
    "/en-developpement",
    "/entreprise",
    "/confiance",
    "/partenaires",
    "/partenaires/devenir-partenaire",
    "/academy",
    "/documentation",
    ...PAGES_FUTURES_OUVERTES,
    "/contact",
    "/mentions-legales",
    "/politique-confidentialite",
    "/politique-cookies",
  ].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date(MODIFIEES[p] ?? "2026-12-19") }));
  const articles = ARTICLES.filter((a) => a.reproduced).map((a) => ({
    url: `${SITE_URL}/publications/${a.slug}`,
    lastModified: new Date(a.date),
  }));
  const suite = [
    { url: `${SITE_URL}/nouveautes`, lastModified: new Date(NOUVEAUTES[0]?.date ?? "2026-12-19") },
    { url: `${SITE_URL}/guides`, lastModified: new Date([...GUIDES, ...PAGES_METIER].map((g) => g.maj).sort().at(-1)!) },
    ...PAGES_METIER.map((m) => ({ url: `${SITE_URL}${m.href}`, lastModified: new Date(m.maj) })),
    ...GUIDES.map((g) => ({ url: `${SITE_URL}${g.href}`, lastModified: new Date(g.maj) })),
    ...FICHES.map((f) => ({ url: `${SITE_URL}/documentation/${f.slug}`, lastModified: new Date(f.maj) })),
    ...TUTORIELS.map((t) => ({ url: `${SITE_URL}/academy/${t.slug}`, lastModified: new Date(t.maj) })),
    ...ETUDES.map((e) => ({ url: `${SITE_URL}/etudes-de-cas/${e.slug}`, lastModified: new Date(e.date) })),
    ...POSTES.map((p) => ({ url: `${SITE_URL}/carrieres/${p.slug}`, lastModified: new Date("2026-12-19") })),
  ];
  return [...pages, ...suite, ...articles];
}
