import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndexRow, PageIntro } from "@/components/ui/primitives";
import { formatDate } from "@/lib/publications";
import { POSTES } from "@/lib/rubriques-futures";

export const metadata: Metadata = {
  title: "Carrières",
  description: "Les postes ouverts chez IntrepidCore, avec leur mission, leurs conditions et les étapes du recrutement.",
  alternates: { canonical: "/carrieres" },
};

/** Fermée tant qu'aucun poste n'est ouvert (src/content/carrieres). */
export default function CarrieresPage() {
  if (!POSTES.length) notFound();
  return (
    <>
      <PageIntro title="Les postes ouverts" lede="Chaque offre dit la mission, les conditions et les étapes. Elle se retire à sa date de clôture." />
      <section className="py-16 md:py-24">
        <div className="shell">
          <ul className="border-t border-ink">
            {POSTES.map((p) => (
              <IndexRow key={p.slug} href={`/carrieres/${p.slug}`} title={p.titre} desc={p.resume} meta={`Jusqu'au ${formatDate(p.cloture)}`} />
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
