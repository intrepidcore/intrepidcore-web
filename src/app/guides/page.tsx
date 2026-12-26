import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageIntro, TextLink } from "@/components/ui/primitives";
import { filAriane } from "@/lib/donnees-structurees";
import { guidesDuMetier, PAGES_METIER } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides de calcul en génie civil, avec calculateurs",
  description: "Eau potable, béton armé, assainissement pluvial : la méthode, un exemple chiffré et un calculateur gratuit pour chaque calcul courant.",
  alternates: { canonical: "/guides" },
  openGraph: { images: [{ url: "/og/guides.png", width: 1200, height: 630, alt: "Guides de calcul d'IntrepidCore" }] },
};

export default function GuidesPage() {
  return (
    <>
      <JsonLd donnees={filAriane(["Guides de calcul", "/guides"])} />
      <PageIntro title="Guides de calcul pour le génie civil" lede="La méthode, un exemple traité jusqu'au bout et un calculateur pour essayer avec vos valeurs. Gratuit, sans compte." />
      <div className="shell pb-24">
        {PAGES_METIER.map((m) => (
          <section key={m.id} aria-labelledby={m.id} className="grid-12 gap-y-8 border-b border-line py-14 last:border-b-0">
            <div className="col-span-12 lg:col-span-5">
              <h2 id={m.id} className="text-h3 font-light tracking-[-0.015em]">{m.nom}</h2>
              <p className="mt-4 max-w-[44ch] text-body text-ink-2">{m.resume}</p>
              <TextLink href={m.href} className="mt-4 inline-block">{m.titre}</TextLink>
            </div>
            {guidesDuMetier(m.id).length ? (
              <ul className="col-span-12 lg:col-span-6 lg:col-start-7">
                {guidesDuMetier(m.id).map((g) => (
                  <li key={g.slug} className="border-t border-line-strong last:border-b">
                    <Link href={g.href} className="group block py-5">
                      <span className="block text-h4 font-light transition-colors group-hover:text-cyan-ink">{g.titre}</span>
                      <span className="mt-1 block text-small text-ink-2">{g.resume}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
}
