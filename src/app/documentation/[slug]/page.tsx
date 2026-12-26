import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { absolue, EDITEUR, filAriane } from "@/lib/donnees-structurees";
import { TextLink } from "@/components/ui/primitives";
import { FICHES, ficheParSlug, RUBRIQUES } from "@/lib/documentation";
import { NOM_PRODUIT } from "@/lib/produits";
import { formatDate } from "@/lib/publications";

export const dynamicParams = false;
export const generateStaticParams = () => FICHES.map((f) => ({ slug: f.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = ficheParSlug((await params).slug);
  if (!f) return {};
  return {
    title: /LCPI|ICES/.test(f.titre) || f.titre.length > 42 ? f.titre : `${f.titre}, aide de LCPI`,
    description: f.resume,
    alternates: { canonical: `/documentation/${f.slug}` },
    openGraph: { images: [{ url: "/og/documentation.png", width: 1200, height: 630, alt: "Aide et documentation d'IntrepidCore" }] },
  };
}

export default async function FichePage({ params }: Props) {
  const f = ficheParSlug((await params).slug);
  if (!f) notFound();
  const rubrique = RUBRIQUES.find((r) => r.id === f.rubrique)!;
  const i = FICHES.indexOf(f);
  const avant = FICHES[i - 1];
  const apres = FICHES[i + 1];
  return (
    <div className="shell grid-12 gap-y-10 pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+3.5rem)]">
      <JsonLd
        donnees={{
          "@graph": [
            { "@type": "TechArticle", headline: f.titre, description: f.resume, dateModified: f.maj, inLanguage: "fr", publisher: EDITEUR, mainEntityOfPage: absolue(`/documentation/${f.slug}`) },
            filAriane(["Aide et documentation", "/documentation"], [f.titre, `/documentation/${f.slug}`]),
          ],
        }}
      />
      {/* Sommaire complet : il reste à l'écran pendant la lecture, la fiche en cours y est marquée. */}
      <nav aria-label="Documentation" className="order-2 col-span-12 border-t border-ink pt-8 lg:order-1 lg:col-span-3 lg:border-t-0 lg:pt-0">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:max-h-[calc(100svh-var(--header-h)-3rem)] lg:overflow-y-auto lg:pr-4">
          {RUBRIQUES.map((r) => (
            <Fragment key={r.id}>
              <p className="mb-1 mt-5 text-caption text-ink-3 first:mt-0">{r.nom}</p>
              <ul>
                {FICHES.filter((x) => x.rubrique === r.id).map((x) => (
                  <li key={x.slug}>
                    <Link
                      href={`/documentation/${x.slug}`}
                      aria-current={x.slug === f.slug ? "page" : undefined}
                      className={`block border-l-2 py-1.5 pl-3 text-small transition-colors ${x.slug === f.slug ? "border-cyan text-ink" : "border-line text-ink-2 hover:border-ink hover:text-ink"}`}
                    >
                      {x.titre}
                    </Link>
                  </li>
                ))}
              </ul>
            </Fragment>
          ))}
        </div>
      </nav>

      <article className="order-1 col-span-12 lg:order-2 lg:col-span-7 lg:col-start-5 xl:col-span-6 xl:col-start-5">
        <nav aria-label="Fil d'Ariane" className="text-small text-ink-3">
          <Link href="/documentation" className="hover:text-cyan-ink">
            Documentation
          </Link>
          <span aria-hidden> / </span>
          <Link href={`/documentation#${rubrique.id}`} className="hover:text-cyan-ink">
            {rubrique.nom}
          </Link>
        </nav>
        <h1 className="mt-4 text-[clamp(2rem,1.5rem+2vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-balance">{f.titre}</h1>
        <p className="mt-4 text-lede text-ink-2">{f.resume}</p>
        <p className="mt-5 border-b border-line pb-5 text-small text-ink-3">
          {NOM_PRODUIT[f.produit]}. {f.version}. Mis à jour le {formatDate(f.maj)}.
        </p>
        <div className="article-body mt-8" dangerouslySetInnerHTML={{ __html: f.contenu.html }} />
        <nav aria-label="Pages voisines" className="mt-16 grid gap-4 border-t border-ink pt-6 sm:grid-cols-2">
          {avant ? (
            <Link href={`/documentation/${avant.slug}`} className="group">
              <span className="text-caption text-ink-3">Page précédente</span>
              <span className="block text-body transition-colors group-hover:text-cyan-ink">{avant.titre}</span>
            </Link>
          ) : (
            <span />
          )}
          {apres ? (
            <Link href={`/documentation/${apres.slug}`} className="group sm:text-right">
              <span className="text-caption text-ink-3">Page suivante</span>
              <span className="block text-body transition-colors group-hover:text-cyan-ink">{apres.titre}</span>
            </Link>
          ) : null}
        </nav>
        <p className="mt-10 bg-paper-2 p-5 text-small text-ink-2">
          Cette page ne correspond pas à ce que vous voyez à l&apos;écran ? C&apos;est un défaut de notre côté.{" "}
          <TextLink href="/documentation/signaler-une-anomalie">Comment le signaler</TextLink>
        </p>
      </article>

      {f.contenu.titres.length > 2 ? (
        <nav aria-label="Dans cette page" className="order-3 col-span-2 col-start-11 hidden xl:block">
          <div className="sticky top-[calc(var(--header-h)+1.5rem)]">
            <p className="text-caption text-ink-3">Dans cette page</p>
            <ul className="mt-2 space-y-1.5">
              {f.contenu.titres.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="text-caption text-ink-2 transition-colors hover:text-cyan-ink">
                    {t.texte}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
