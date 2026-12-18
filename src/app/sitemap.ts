import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/publications";
import { SITE_URL } from "@/lib/site";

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
    "/contact",
    "/mentions-legales",
    "/politique-confidentialite",
    "/politique-cookies",
  ].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date("2026-12-18") }));
  const articles = ARTICLES.filter((a) => a.reproduced).map((a) => ({
    url: `${SITE_URL}/publications/${a.slug}`,
    lastModified: new Date(a.date),
  }));
  return [...pages, ...articles];
}
