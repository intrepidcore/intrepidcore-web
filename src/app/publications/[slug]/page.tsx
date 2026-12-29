import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { absolue, EDITEUR, extrait, filAriane } from "@/lib/donnees-structurees";
import { ArticleCard } from "@/components/publications/ArticleCard";
import { type Block, ARTICLES, formatDate, getArticle, lede, neighbours, plain, related, SOURCE_LABEL, titreRecherche } from "@/lib/publications";

export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICLES.filter((a) => a.reproduced).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  const description = extrait(lede(a));
  return {
    // Sans le nom du site : la place va au sujet de l'article.
    title: { absolute: titreRecherche(a) },
    description,
    alternates: { canonical: `/publications/${a.slug}` },
    authors: [{ name: "Serge TABE DJATO" }],
    openGraph: {
      type: "article",
      title: a.title,
      description,
      publishedTime: a.date,
      images: a.cover ? [{ url: a.cover }] : [{ url: "/og/publications.png", width: 1200, height: 630 }],
    },
  };
}

function Render({ b }: { b: Block }) {
  switch (b.type) {
    case "h2":
      return <h2>{plain(b.text)}</h2>;
    case "h3":
      return <h3>{plain(b.text)}</h3>;
    case "p":
      // HTML restreint (gras, italique, liens), assaini à l'import depuis nos propres articles.
      return <p dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "quote":
      return <blockquote dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "list": {
      const items = b.items.map((h, i) => <li key={i} dangerouslySetInnerHTML={{ __html: h }} />);
      return b.ordered ? <ol>{items}</ol> : <ul>{items}</ul>;
    }
    case "code":
      return (
        <pre>
          <code>{b.text}</code>
        </pre>
      );
    case "rule":
      return <hr />;
    case "figure":
      return (
        <figure>
          <Image
            src={b.src}
            width={b.width}
            height={b.height}
            alt={b.alt || (b.caption ? plain(b.caption) : "Illustration de l'article")}
            sizes="(min-width: 1024px) 720px, 100vw"
            className="h-auto w-full border border-line"
          />
          {b.caption ? <figcaption dangerouslySetInnerHTML={{ __html: b.caption }} /> : null}
        </figure>
      );
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a || !a.reproduced) notFound();

  // La première image sert d'illustration principale ; elle n'est pas répétée dans le corps.
  const coverIdx = a.blocks.findIndex((b) => b.type === "figure");
  const cover = coverIdx >= 0 && coverIdx <= 2 ? (a.blocks[coverIdx] as Extract<Block, { type: "figure" }>) : null;
  const body = cover ? a.blocks.filter((_, i) => i !== coverIdx) : a.blocks;
  const { newer, older } = neighbours(a.slug);
  const more = related(a);

  const jsonLd = {
    "@type": "Article",
    headline: a.title,
    datePublished: a.date,
    description: extrait(lede(a)),
    image: absolue(a.cover ?? "/og/publications.png"),
    inLanguage: "fr",
    author: { "@type": "Person", name: "Serge TABE DJATO", url: absolue("/entreprise#equipe") },
    publisher: EDITEUR,
    // La page du site fait foi ; la parution d'origine est citée à part.
    mainEntityOfPage: absolue(`/publications/${a.slug}`),
    ...(a.source === "intrepidcore" ? {} : { sameAs: a.url }),
  };

  return (
    <article>
      <JsonLd donnees={{ "@graph": [jsonLd, filAriane(["Publications", "/publications"], [titreRecherche(a), `/publications/${a.slug}`])] }} />
      <header className="pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <div className="shell grid-12 gap-y-6">
          <nav aria-label="Fil d'Ariane" className="col-span-12 text-small text-ink-3">
            <Link href="/publications" className="hover:text-ink">
              Publications
            </Link>
            <span aria-hidden> / </span>
            <span>{a.category}</span>
          </nav>
          <h1 className="col-span-12 text-h1 font-light tracking-[-0.025em] text-balance lg:col-span-10">{a.title}</h1>
          {a.subtitle ? <p className="col-span-12 text-lede text-ink-2 lg:col-span-8">{a.subtitle}</p> : null}
          <div className="col-span-12 mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-line py-4 text-small text-ink-2">
            <span>Serge TABE DJATO</span>
            <time dateTime={a.date}>{formatDate(a.date)}</time>
            {a.readingMinutes ? <span>{a.readingMinutes} min de lecture</span> : null}
            {a.source === "intrepidcore" ? null : (
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="ml-auto text-cyan-ink underline underline-offset-4">
                Article d&apos;origine sur {SOURCE_LABEL[a.source]}
              </a>
            )}
          </div>
        </div>
      </header>

      {cover ? (
        <figure className="shell mt-10">
          <Image
            src={cover.src}
            width={cover.width}
            height={cover.height}
            alt={cover.alt || "Illustration principale de l'article"}
            priority
            sizes="(min-width: 1440px) 1312px, 100vw"
            className="h-auto max-h-[70vh] w-full border border-line object-contain bg-paper-2"
          />
          {cover.caption ? <figcaption className="mt-3 text-caption text-ink-3" dangerouslySetInnerHTML={{ __html: cover.caption }} /> : null}
        </figure>
      ) : null}

      <div className="shell grid-12 py-14 md:py-20">
        <div className="article-body col-span-12 lg:col-span-7 lg:col-start-3">
          {body.map((b, i) => (
            <Render key={i} b={b} />
          ))}
          <p className="!mt-12 border-t border-line pt-6 text-small text-ink-3">
            {a.source === "intrepidcore"
              ? `Publié le ${formatDate(a.date)}. Première parution sur ce site.`
              : `Publié le ${formatDate(a.date)} sur ${SOURCE_LABEL[a.source]}. Texte repris sans modification ; les liens renvoient aux sources citées par l’auteur.`}
          </p>
        </div>
      </div>

      <nav aria-label="Articles voisins" className="border-t border-line">
        <div className="shell grid-12 gap-y-6 py-10">
          <div className="col-span-12 md:col-span-6">
            {older ? (
              <Link href={older.reproduced ? `/publications/${older.slug}` : older.url} className="group block">
                <span className="text-small text-ink-3">Article précédent</span>
                <span className="mt-2 block text-h4 font-light transition-colors group-hover:text-cyan-ink">{older.title}</span>
              </Link>
            ) : null}
          </div>
          <div className="col-span-12 md:col-span-6 md:text-right">
            {newer ? (
              <Link href={`/publications/${newer.slug}`} className="group block">
                <span className="text-small text-ink-3">Article suivant</span>
                <span className="mt-2 block text-h4 font-light transition-colors group-hover:text-cyan-ink">{newer.title}</span>
              </Link>
            ) : null}
          </div>
        </div>
      </nav>

      {more.length ? (
        <section className="bg-paper-2 py-16 md:py-20">
          <div className="shell">
            <h2 className="text-h3 font-light">À lire ensuite</h2>
            <ul className="grid-12 mt-8 gap-y-10">
              {more.map((m) => (
                <li key={m.slug} className="col-span-12 border-t border-line pt-6 md:col-span-4">
                  <ArticleCard a={m} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  );
}
