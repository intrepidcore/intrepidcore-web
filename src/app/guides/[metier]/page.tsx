import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageLecture } from "@/components/guides/PageLecture";
import { metierParId, PAGES_METIER } from "@/lib/guides";

export const dynamicParams = false;
export const generateStaticParams = () => PAGES_METIER.map((m) => ({ metier: m.id }));

type Props = { params: Promise<{ metier: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = metierParId((await params).metier);
  if (!m) return {};
  return { title: { absolute: m.titreMoteur }, description: m.resume, alternates: { canonical: m.href }, openGraph: { images: [{ url: "/og/guides.png", width: 1200, height: 630, alt: "Guides de calcul d'IntrepidCore" }] } };
}

export default async function MetierPage({ params }: Props) {
  const m = metierParId((await params).metier);
  if (!m) notFound();
  return <PageLecture metier={m} titre={m.titre} resume={m.resume} maj={m.maj} href={m.href} contenu={m.contenu} />;
}
