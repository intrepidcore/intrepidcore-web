import type { Metadata } from "next";
import { ArticleCard } from "@/components/publications/ArticleCard";
import { PublicationIndex } from "@/components/publications/PublicationIndex";
import { PageIntro, TextLink } from "@/components/ui/primitives";
import { ARTICLES, CATEGORIES, formatDate } from "@/lib/publications";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Publications sur les structures et les réseaux d'eau",
  description:
    "Les articles d'IntrepidCore et d'IntrepidLab parus sur Medium et Substack : structures, réseaux d'eau, fiabilité et vérification des calculs, repris en entier.",
  alternates: { canonical: "/publications" },
  openGraph: { images: [{ url: "/og/publications.png", width: 1200, height: 630, alt: "Publications IntrepidCore" }] },
};

export default function PublicationsPage() {
  const readable = ARTICLES.filter((a) => a.reproduced);
  const [lead, second, third] = readable;
  const rows = ARTICLES.map((a) => ({
    slug: a.slug,
    title: a.title,
    category: a.category,
    source: a.source,
    url: a.url,
    reproduced: a.reproduced,
    dateLabel: formatDate(a.date),
  }));
  return (
    <>
      <PageIntro
        title="Ce que le laboratoire a construit, mesuré et raté"
        lede={`${ARTICLES.length} articles parus sur Medium et sur Substack depuis septembre 2026. ${readable.length} sont repris ici en entier, avec leurs dates et leurs sources ; les autres s'ouvrent sur leur plateforme d'origine.`}
        aside={
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <TextLink href={EXTERNAL.medium}>Sur Medium</TextLink>
            <TextLink href={EXTERNAL.substack}>Sur Substack</TextLink>
          </div>
        }
      />

      <section className="pb-16 pt-12 md:pb-24" aria-labelledby="a-la-une">
        <h2 id="a-la-une" className="sr-only">
          À la une
        </h2>
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-7">{lead ? <ArticleCard a={lead} size="large" /> : null}</div>
          <div className="col-span-12 space-y-10 lg:col-span-4 lg:col-start-9">
            {[second, third].filter(Boolean).map((a) => (
              <div key={a!.slug} className="border-t border-line pt-6">
                <ArticleCard a={a!} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper-2 py-16 md:py-24">
        <div className="shell">
          <h2 className="text-h2 font-light tracking-[-0.02em]">Toutes les publications</h2>
          <p className="mt-4 max-w-[60ch] text-body text-ink-2">
            Classées par thème. Un article dont le texte n&apos;est pas repris ici s&apos;ouvre sur sa plateforme d&apos;origine.
          </p>
          <div className="mt-10">
            <PublicationIndex rows={rows} categories={CATEGORIES} />
          </div>
        </div>
      </section>
    </>
  );
}
