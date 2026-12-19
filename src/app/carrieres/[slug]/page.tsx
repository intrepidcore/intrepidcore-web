import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FicheLongue } from "@/components/ui/FicheLongue";
import { ButtonLink } from "@/components/ui/primitives";
import { formatDate } from "@/lib/publications";
import { POSTES } from "@/lib/rubriques-futures";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => POSTES.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = POSTES.find((x) => x.slug === slug);
  return p ? { title: `${p.titre}, carrières`, description: p.resume, alternates: { canonical: `/carrieres/${slug}` } } : {};
}

export default async function PostePage({ params }: Props) {
  const { slug } = await params;
  const p = POSTES.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <FicheLongue
      retour={{ href: "/carrieres", nom: "Carrières" }}
      titre={p.titre}
      resume={p.resume}
      faits={[
        ["Lieu", p.lieu],
        ["Contrat", p.contrat],
        ["Clôture", formatDate(p.cloture)],
      ]}
      contenu={p.contenu}
      action={<ButtonLink href={p.candidature}>Postuler</ButtonLink>}
    />
  );
}
