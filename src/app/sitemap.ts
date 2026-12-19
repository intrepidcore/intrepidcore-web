import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/publications";
import { FICHES } from "@/lib/documentation";
import { PAGES_FUTURES_OUVERTES } from "@/lib/navigation";
import { NOUVEAUTES } from "@/lib/nouveautes";
import { ETUDES, POSTES } from "@/lib/rubriques-futures";
import { SITE_URL } from "@/lib/site";
import { TUTORIELS } from "@/lib/university";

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
    "/university",
    "/documentation",
    ...PAGES_FUTURES_OUVERTES,
    "/contact",
    "/mentions-legales",
    "/politique-confidentialite",
    "/politique-cookies",
  ].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date("2026-12-19") }));
  const articles = ARTICLES.filter((a) => a.reproduced).map((a) => ({
    url: `${SITE_URL}/publications/${a.slug}`,
    lastModified: new Date(a.date),
  }));
  const suite = [
    { url: `${SITE_URL}/nouveautes`, lastModified: new Date(NOUVEAUTES[0]?.date ?? "2026-12-19") },
    ...FICHES.map((f) => ({ url: `${SITE_URL}/documentation/${f.slug}`, lastModified: new Date(f.maj) })),
    ...TUTORIELS.map((t) => ({ url: `${SITE_URL}/university/${t.slug}`, lastModified: new Date(t.maj) })),
    ...ETUDES.map((e) => ({ url: `${SITE_URL}/etudes-de-cas/${e.slug}`, lastModified: new Date(e.date) })),
    ...POSTES.map((p) => ({ url: `${SITE_URL}/carrieres/${p.slug}`, lastModified: new Date("2026-12-19") })),
  ];
  return [...pages, ...suite, ...articles];
}
