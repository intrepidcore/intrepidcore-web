import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndexRow, PageIntro } from "@/components/ui/primitives";
import { NOM_PRODUIT } from "@/lib/produits";
import { ETUDES } from "@/lib/rubriques-futures";

export const metadata: Metadata = {
  title: "Études de cas",
  description: "Des projets réels menés avec LCPI : contexte, méthode, résultats, limites et enseignements, publiés avec l'accord de leurs auteurs.",
  alternates: { canonical: "/etudes-de-cas" },
};

/** Fermée tant qu'aucune étude réelle et autorisée n'est publiée (src/content/etudes-de-cas). */
export default function EtudesPage() {
  if (!ETUDES.length) notFound();
  return (
    <>
      <PageIntro title="Des projets réels, avec leurs limites" lede="Chaque étude est publiée avec l'accord de ses auteurs et suit le même plan : contexte, problème, méthode, résultats, enseignements." />
      <section className="py-16 md:py-24">
        <div className="shell">
          <ul className="border-t border-ink">
            {ETUDES.map((e) => (
              <IndexRow key={e.slug} href={`/etudes-de-cas/${e.slug}`} title={e.titre} desc={e.resume} meta={`${NOM_PRODUIT[e.produit]}, ${e.lieu}`} />
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
