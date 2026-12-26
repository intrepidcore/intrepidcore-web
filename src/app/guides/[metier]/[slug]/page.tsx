import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LoopSolver } from "@/components/diagrams/LoopSolver";
import { Calculateur } from "@/components/guides/Calculateur";
import { PageLecture } from "@/components/guides/PageLecture";
import { TextLink } from "@/components/ui/primitives";
import { GUIDES, guidesDuMetier, metierParId } from "@/lib/guides";
import { MODULES } from "@/lib/modules";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ metier: g.metier, slug: g.slug }));

type Props = { params: Promise<{ metier: string; slug: string }> };
const trouver = async (params: Props["params"]) => {
  const { metier, slug } = await params;
  return GUIDES.find((g) => g.metier === metier && g.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await trouver(params);
  if (!g) return {};
  return { title: { absolute: g.titreMoteur }, description: g.resume, alternates: { canonical: g.href }, openGraph: { images: [{ url: "/og/guides.png", width: 1200, height: 630, alt: "Guides de calcul d'IntrepidCore" }] } };
}

export default async function GuidePage({ params }: Props) {
  const g = await trouver(params);
  if (!g) notFound();
  const m = metierParId(g.metier)!;
  const voisins = guidesDuMetier(g.metier);
  const suivant = voisins[voisins.indexOf(g) + 1];
  const outilLcpi = MODULES.find((x) => m.module.href.endsWith(`/${x.slug}`));
  return (
    <PageLecture
      metier={m}
      titre={g.titre}
      resume={g.resume}
      maj={g.maj}
      href={g.href}
      contenu={g.contenu}
      outil={<Calculateur id={g.calculateur} />}
      suite={
        <>
          {g.demo === "boucles" ? (
            <figure className="mt-12 border border-line p-5 md:p-7">
              <LoopSolver />
              <figcaption className="mt-4 border-t border-line pt-4 text-caption text-ink-3">
                Deux mailles résolues dans votre navigateur par la même méthode, sur la topologie publique d&apos;Alperovits et Shamir (1977).
              </figcaption>
            </figure>
          ) : null}
          {g.sources.length ? (
            <section aria-labelledby="sources" className="mt-12 border-t border-line pt-5">
              <h2 id="sources" className="text-small font-medium">Sources</h2>
              <ul className="mt-2 space-y-1 text-small text-ink-2">
                {g.sources.map((s) => {
                  const [nom, href] = s.split("|").map((x) => x.trim());
                  return <li key={nom}>{href ? <TextLink href={href}>{nom}</TextLink> : nom}</li>;
                })}
              </ul>
            </section>
          ) : null}
          <div className="mt-12 grid gap-6 border-t border-ink pt-6 sm:grid-cols-2">
            <div>
              <p className="text-caption text-ink-3">{suivant ? "Guide suivant" : "Vue d'ensemble"}</p>
              <Link href={suivant?.href ?? m.href} className="text-body transition-colors hover:text-cyan-ink">{suivant?.titre ?? m.titre}</Link>
            </div>
            {outilLcpi ? (
              <div>
                <p className="text-caption text-ink-3">À l&apos;échelle d&apos;un projet</p>
                <TextLink href={m.module.href}>{m.module.nom}</TextLink>
                <p className="mt-1 text-small text-ink-2">Statut du module : {outilLcpi.statut.toLowerCase()}.</p>
              </div>
            ) : null}
          </div>
        </>
      }
    />
  );
}
