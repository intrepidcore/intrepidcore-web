import type { Metadata } from "next";
import { Chronologie } from "@/components/nouveautes/Chronologie";
import { PageIntro, TextLink } from "@/components/ui/primitives";
import { NOUVEAUTES } from "@/lib/nouveautes";
import { formatDate } from "@/lib/publications";

export const metadata: Metadata = {
  title: "Nouveautés de LCPI et d'ICES",
  description: "Ce qui change dans LCPI et dans ICES : versions, fonctionnalités, corrections et phases de bêta, avec leurs dates et leurs limites connues.",
  alternates: { canonical: "/nouveautes" },
  openGraph: { images: [{ url: "/og/nouveautes.png", width: 1200, height: 630, alt: "Nouveautés d'IntrepidCore" }] },
};

export default function NouveautesPage() {
  const lignes = NOUVEAUTES.map((n) => ({ ...n, dateLabel: formatDate(n.date), mois: n.date.slice(0, 7) }));
  return (
    <>
      <PageIntro
        title="Ce qui change dans nos produits"
        lede="Versions, fonctionnalités et corrections, par date. Quand une limite est connue, elle est écrite avec la nouveauté."
        aside={
          <p className="mt-6 text-small text-ink-2">
            Pour les idées et les méthodes derrière ces changements, lisez nos <TextLink href="/publications">publications</TextLink>.
          </p>
        }
      />
      <section className="pb-20 pt-12 md:pb-28">
        <div className="shell">
          <Chronologie lignes={lignes} />
        </div>
      </section>
    </>
  );
}
