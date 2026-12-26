import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { TextLink } from "@/components/ui/primitives";
import type { Contenu } from "@/lib/contenu";
import { absolue, EDITEUR, filAriane, type Etape } from "@/lib/donnees-structurees";
import { guidesDuMetier, PAGES_METIER, type Metier } from "@/lib/guides";
import { formatDate } from "@/lib/publications";

/** Gabarit commun aux pages métier et aux guides : plan des guides à gauche, texte, sommaire à droite. */
export function PageLecture({ metier, titre, resume, maj, href, contenu, outil, suite }: { metier: Metier; titre: string; resume: string; maj: string; href: string; contenu: Contenu; outil?: ReactNode; suite?: ReactNode }) {
  const fil: Etape[] = [["Guides de calcul", "/guides"], [metier.nom, metier.href]];
  if (href !== metier.href) fil.push([titre, href]);
  const lien = (h: string, nom: string, fort = false) => (
    <Link href={h} aria-current={h === href ? "page" : undefined} className={`block border-l-2 py-1.5 pl-3 text-small transition-colors ${h === href ? "border-cyan text-ink" : "border-line text-ink-2 hover:border-ink hover:text-ink"} ${fort ? "font-medium" : ""}`}>
      {nom}
    </Link>
  );
  return (
    <div className="shell grid-12 gap-y-10 pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+3.5rem)]">
      <JsonLd donnees={{ "@graph": [{ "@type": "TechArticle", headline: titre, description: resume, datePublished: "2026-12-26", dateModified: maj, inLanguage: "fr", author: EDITEUR, publisher: EDITEUR, mainEntityOfPage: absolue(href) }, filAriane(...fil)] }} />
      <nav aria-label="Guides de calcul" className="order-2 col-span-12 border-t border-ink pt-8 lg:order-1 lg:col-span-3 lg:border-t-0 lg:pt-0">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:max-h-[calc(100svh-var(--header-h)-3rem)] lg:overflow-y-auto lg:pr-4">
          {lien(metier.href, `${metier.nom}, les étapes`, true)}
          {guidesDuMetier(metier.id).map((g) => (
            <div key={g.slug}>{lien(g.href, g.titre)}</div>
          ))}
          <p className="mb-1 mt-6 text-caption text-ink-3">Les autres métiers</p>
          {PAGES_METIER.filter((m) => m.id !== metier.id).map((m) => (
            <div key={m.id}>{lien(m.href, m.nom)}</div>
          ))}
        </div>
      </nav>

      <article className="order-1 col-span-12 min-w-0 lg:order-2 lg:col-span-8 lg:col-start-5 xl:col-span-6 xl:col-start-5">
        <nav aria-label="Fil d'Ariane" className="text-small text-ink-3">
          {(href === metier.href ? fil.slice(0, 1) : fil.slice(0, 2)).map(([nom, h], i) => (
            <span key={h}>
              {i ? <span aria-hidden> / </span> : null}
              <Link href={h} className="hover:text-cyan-ink">{nom}</Link>
            </span>
          ))}
        </nav>
        <h1 className="mt-4 text-[clamp(2rem,1.5rem+2vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-balance">{titre}</h1>
        <p className="mt-4 text-lede text-ink-2">{resume}</p>
        <p className="mt-5 text-small text-ink-3">Par l&apos;équipe d&apos;IntrepidCore. Mis à jour le {formatDate(maj)}.</p>
        {outil}
        <div className="article-body mt-10" dangerouslySetInnerHTML={{ __html: contenu.html }} />
        {suite}
        <p className="mt-12 bg-paper-2 p-5 text-small text-ink-2">
          Ce guide aide à comprendre et à prédimensionner. Il ne remplace ni les règlements en vigueur, ni l&apos;étude d&apos;un ingénieur. Une erreur dans cette page ?{" "}
          <TextLink href="/contact">Écrivez-nous</TextLink>
        </p>
      </article>

      {contenu.titres.length > 2 ? (
        <nav aria-label="Dans cette page" className="order-3 col-span-2 col-start-11 hidden xl:block">
          <div className="sticky top-[calc(var(--header-h)+1.5rem)]">
            <p className="text-caption text-ink-3">Dans cette page</p>
            <ul className="mt-2 space-y-1.5">
              {outil ? <li><a href="#calculateur" className="text-caption text-ink-2 transition-colors hover:text-cyan-ink">Calculateur</a></li> : null}
              {contenu.titres.map((t) => (
                <li key={t.id}><a href={`#${t.id}`} className="text-caption text-ink-2 transition-colors hover:text-cyan-ink">{t.texte}</a></li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
