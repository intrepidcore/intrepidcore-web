import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FicheLongue } from "@/components/ui/FicheLongue";
import { NOM_PRODUIT } from "@/lib/produits";
import { formatDate } from "@/lib/publications";
import { ETUDES } from "@/lib/rubriques-futures";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => ETUDES.map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = ETUDES.find((x) => x.slug === slug);
  return e ? { title: `${e.titre}, étude de cas`, description: e.resume, alternates: { canonical: `/etudes-de-cas/${slug}` } } : {};
}

export default async function EtudePage({ params }: Props) {
  const { slug } = await params;
  const e = ETUDES.find((x) => x.slug === slug);
  if (!e) notFound();
  return (
    <FicheLongue
      retour={{ href: "/etudes-de-cas", nom: "Études de cas" }}
      titre={e.titre}
      resume={e.resume}
      faits={[
        ["Produit", NOM_PRODUIT[e.produit]],
        ["Lieu", e.lieu],
        ["Métier", e.metier],
        ["Date", formatDate(e.date)],
      ]}
      contenu={e.contenu}
    />
  );
}
