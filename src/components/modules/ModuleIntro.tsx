/* eslint-disable   @next/next/no-img-element -- images WebP déjà déclinées en 900, 1600 et 2400 px, servies avec srcset et chargement différé. */
  import Link from "next/link";
  import type { ReactNode } from "react";
  import { JsonLd } from "@/components/seo/JsonLd";
  import { DONNEES_LCPI, filAriane } from "@/lib/donnees-structurees";
  import { TypeText } from "@/components/motion/TypeText";
  import { ParallaxFigure } from "@/components/motion/ParallaxFigure";
  import { Status } from "@/components/ui/primitives";
  import { MODULES, moduleBySlug, type ModuleSlug } from "@/lib/modules";
  import { cn } from "@/lib/utils";
  
  /**
   * Ouverture d'une page de module : fil d'Ariane, logo officiel, nom tapé
   * lettre par lettre, chapô et statut publié ; puis le visuel du module, qui
   * s'ouvre au défilement. Les deux autres modules restent à un clic.
   */
  export function ModuleIntro({ slug, children }: { slug: ModuleSlug; children: ReactNode }) {
    const m = moduleBySlug(slug);
    return (
      <>
        <JsonLd donnees={{ "@graph": [DONNEES_LCPI, filAriane(["LCPI", "/produits/lcpi"], [m.nom, `/produits/lcpi/${slug}`])] }} />
        <section className="pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+4rem)]">
          <div className="shell">
            <nav aria-label="Fil d'Ariane" className="text-small text-ink-3">
              <Link href="/produits/lcpi" className="link-trace hover:text-ink">
                LCPI
              </Link>
              <span aria-hidden className="mx-2">
                /
              </span>
              <span aria-current="page" className="text-ink">
                {m.nom}
              </span>
            </nav>
            <div className="grid-12 mt-10 gap-y-10 pb-12 md:mt-14 md:pb-16">
              <div className="col-span-12 lg:col-span-7">
              {/* Le titre lu par les moteurs comprend le nom complet du module, pas seulement son sigle. */}
              <h1>
                <span className="flex items-center gap-5">
                  <span className="grid h-14 w-16 shrink-0 place-items-center md:h-16 md:w-20">
                    <img src={m.logo.src} alt={m.logo.alt} width={m.logo.w} height={m.logo.h} className="max-h-full w-auto object-contain" />
                  </span>
                  <span className="text-small text-ink-3">
                    LCPI <br />
                    {m.complet}{" "}
                  </span>
                </span>
                <TypeText
                  text={m.nom}
                  className={cn(
                    "mt-8 block whitespace-nowrap font-light tracking-[-0.04em]",
                    m.nom.length > 9 ? "text-[clamp(2.4rem,6.6vw,6.75rem)] leading-[1.02]" : "text-display",
                  )}
                />
              </h1>
            </div>
            <div className="col-span-12 flex flex-col justify-end gap-6 lg:col-span-5">
              <div className="text-lede text-ink-2">{children}</div>
              <div>
                <Status tone={m.ton}>{m.statut}</Status>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ParallaxFigure base={m.visuel.base} alt={m.visuel.alt} priority ratio="21/9" />
      <nav aria-label="Autres modules de LCPI" className="shell flex flex-wrap items-center gap-x-8 gap-y-2 py-5 text-small">
        <span className="text-ink-3">Autres modules</span>
        {MODULES.filter((o) => o.slug !== slug).map((o) => (
          <Link key={o.slug} href={`/produits/lcpi/${o.slug}`} className={cn("link-trace text-cyan-ink")}>
            LCPI {o.nom}
          </Link>
        ))}
      </nav>
    </>
  );
}
