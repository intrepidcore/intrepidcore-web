import type { Metadata } from "next";
import { ButtonLink, ButtonPair } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="pt-[calc(var(--header-h)+5rem)] pb-28">
      <div className="shell grid-12 gap-y-8">
        <p className="col-span-12 text-small text-ink-3">Erreur 404</p>
        <h1 className="col-span-12 text-h1 font-light tracking-[-0.025em] lg:col-span-8">Cette page n&apos;existe pas, ou plus.</h1>
        <p className="col-span-12 text-lede text-ink-2 lg:col-span-6">
          Certaines pages ont été regroupées lors de la refonte du site. Les produits, les publications et les informations sur l&apos;entreprise
          restent accessibles depuis l&apos;accueil.
        </p>
        <ButtonPair className="col-span-12">
          <ButtonLink href="/">Revenir à l&apos;accueil</ButtonLink>
          <ButtonLink href="/publications" variant="line">
            Voir les publications
          </ButtonLink>
        </ButtonPair>
      </div>
    </section>
  );
}
