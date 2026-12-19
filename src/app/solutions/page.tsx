import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubNav } from "@/components/ui/SubNav";
import { PageIntro, TextLink } from "@/components/ui/primitives";
import { SOLUTIONS, SOLUTIONS_OUVERTES } from "@/lib/rubriques-futures";

export const metadata: Metadata = {
  title: "Solutions par métier",
  description: "Ce que LCPI et ICES apportent à un bureau d'études, un ingénieur indépendant, une école, un laboratoire ou un service public.",
  alternates: { canonical: "/solutions" },
};

/** Une seule page pour tous les métiers : leurs besoins ne justifient pas encore une page chacun. */
export default function SolutionsPage() {
  if (!SOLUTIONS_OUVERTES) notFound();
  return (
    <>
      <PageIntro title="Ce que chacun vient y chercher" lede="Le même logiciel et le même standard, vus depuis cinq métiers." />
      <SubNav items={SOLUTIONS.map((s) => ({ id: s.id, label: s.nom }))} label="Métiers" />
      <div className="shell py-8">
        {SOLUTIONS.map((s) => (
          <section key={s.id} id={s.id} className="grid-12 gap-y-6 border-b border-line py-16">
            <div className="col-span-12 lg:col-span-5">
              <h2 className="text-h3 font-light tracking-[-0.015em]">{s.nom}</h2>
              <p className="mt-4 max-w-[36ch] text-lede text-ink-2">{s.besoin}</p>
            </div>
            <div className="col-span-12 lg:col-span-6 lg:col-start-7">
              <ul>
                {s.reponses.map((r) => (
                  <li key={r.href} className="border-t border-line-strong py-5">
                    <p className="text-body text-ink">{r.texte}</p>
                    <TextLink href={r.href} className="mt-2 inline-block">
                      {r.lien}
                    </TextLink>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line pt-4 text-small text-ink-3">{s.limite}</p>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
