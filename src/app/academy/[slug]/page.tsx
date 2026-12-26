import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { absolue, EDITEUR, filAriane } from "@/lib/donnees-structurees";
import { TextLink } from "@/components/ui/primitives";
import { LIEN_PRODUIT, NOM_PRODUIT } from "@/lib/produits";
import { formatDate } from "@/lib/publications";
import { PARCOURS, TUTORIELS, tutorielParSlug } from "@/lib/academy";

export const dynamicParams = false;
export const generateStaticParams = () => TUTORIELS.map((t) => ({ slug: t.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = tutorielParSlug((await params).slug);
  if (!t) return {};
  return {
    title: `${t.titre}, tutoriel`,
    description: t.resume,
    alternates: { canonical: `/academy/${t.slug}` },
    openGraph: { type: "article", images: [{ url: "/og/academy.png", width: 1200, height: 630, alt: "IntrepidCore Academy" }] },
  };
}

export default async function TutorielPage({ params }: Props) {
  const t = tutorielParSlug((await params).slug);
  if (!t) notFound();
  const parcours = PARCOURS.find((p) => p.id === t.parcours)!;
  const suite = TUTORIELS.filter((x) => x.parcours === t.parcours);
  const suivant = suite[suite.indexOf(t) + 1];
  return (
    <article>
      <JsonLd
        donnees={{
          "@graph": [
            { "@type": "TechArticle", headline: t.titre, description: t.resume, dateModified: t.maj, inLanguage: "fr", publisher: EDITEUR, mainEntityOfPage: absolue(`/academy/${t.slug}`) },
            filAriane(["Academy", "/academy"], [t.titre, `/academy/${t.slug}`]),
          ],
        }}
      />
      <header className="on-night bg-night pb-14 pt-[calc(var(--header-h)+3rem)] text-night-ink md:pb-20 md:pt-[calc(var(--header-h)+4.5rem)]">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-8">
            <nav aria-label="Fil d'Ariane" className="text-small text-night-ink-2">
              <Link href="/academy" className="hover:text-cyan">
                Academy
              </Link>
              <span aria-hidden> / </span>
              <Link href="/academy#parcours" className="hover:text-cyan">
                {parcours.nom}
              </Link>
            </nav>
            <h1 className="mt-5 text-h1 font-light tracking-[-0.025em] text-balance">{t.titre}</h1>
            <p className="mt-6 max-w-[56ch] text-lede text-night-ink-2">{t.resume}</p>
          </div>
          <dl className="col-span-12 grid grid-cols-2 gap-x-6 self-end lg:col-span-3 lg:col-start-10 lg:grid-cols-1">
            {[
              ["Niveau", t.niveau],
              ["Durée", `${t.duree} minutes environ`],
              ["Logiciel", NOM_PRODUIT[t.logiciel]],
              ["Version", t.version],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-night-line py-3">
                <dt className="text-caption text-night-ink-2">{k}</dt>
                <dd className="text-small">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="shell grid-12 gap-y-12 py-14 md:py-20">
        <aside className="col-span-12 lg:col-span-3">
          <div className="space-y-8 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
            <nav aria-label="Chapitres">
              <p className="text-small text-ink-3">Chapitres</p>
              <ol className="mt-3 border-l border-line-strong">
                {t.contenu.titres.map((c) => (
                  <li key={c.id} className="relative pl-5">
                    <span aria-hidden className="absolute -left-[4px] top-[0.95rem] h-[7px] w-[7px] bg-cyan-ink" />
                    <a href={`#${c.id}`} className="block py-2 text-small text-ink-2 transition-colors hover:text-cyan-ink">
                      {c.texte}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            {t.fichiers.length ? (
              <div>
                <p className="text-small text-ink-3">Fichiers de l&apos;exercice</p>
                <ul className="mt-3 space-y-2">
                  {t.fichiers.map((f) => (
                    <li key={f.href}>
                      <TextLink href={f.href}>{f.nom}</TextLink>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </aside>

        <div className="col-span-12 lg:col-span-7 lg:col-start-5">
          {t.video ? (
            <video controls preload="metadata" className="mb-12 aspect-video w-full border border-line bg-night" src={t.video}>
              {t.sousTitres ? <track kind="captions" src={t.sousTitres} srcLang="fr" label="Français" default /> : null}
            </video>
          ) : null}
          <div className="grid gap-8 border-y border-ink py-8 sm:grid-cols-2">
            <div>
              <h2 className="text-small text-ink-3">Vous saurez</h2>
              <ul className="mt-3 space-y-2 text-small text-ink">
                {t.objectifs.map((o) => (
                  <li key={o} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 bg-cyan" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-small text-ink-3">Il vous faut</h2>
              <ul className="mt-3 space-y-2 text-small text-ink">
                {t.prerequis.map((o) => (
                  <li key={o} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 border border-ink-2" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="article-body mt-10" dangerouslySetInnerHTML={{ __html: t.contenu.html }} />
          <p className="mt-12 border-t border-line pt-5 text-small text-ink-3">
            Manipulation rejouée le {formatDate(t.maj)}. En savoir plus sur <TextLink href={LIEN_PRODUIT[t.logiciel]}>{NOM_PRODUIT[t.logiciel]}</TextLink>.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Link href={suivant ? `/academy/${suivant.slug}` : "/academy#catalogue"} className="group bg-ink p-6 text-paper transition-colors hover:bg-cyan-ink">
              <span className="text-caption text-paper/70">{suivant ? "Tutoriel suivant" : "Continuer"}</span>
              <span className="mt-2 block text-h4 font-light">{suivant ? suivant.titre : "Revenir au catalogue"}</span>
            </Link>
            <Link href="/documentation" className="group bg-paper-2 p-6 transition-colors hover:bg-paper-3">
              <span className="text-caption text-ink-3">Une question précise</span>
              <span className="mt-2 block text-h4 font-light">Aide et documentation</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
