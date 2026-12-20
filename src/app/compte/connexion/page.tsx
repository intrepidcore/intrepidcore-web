import type { Metadata } from "next";
import { Colonne } from "@/components/compte/ui";
import { FormulaireConnexion } from "@/components/compte/Formulaires";
import { PageIntro, TextLink } from "@/components/ui/primitives";
import { suivantSur } from "@/lib/compte/redirection";

export const metadata: Metadata = { title: "Connexion à votre compte LCPI" };

export default async function ConnexionPage({ searchParams }: { searchParams: Promise<{ suivant?: string }> }) {
  const { suivant } = await searchParams;
  return (
    <>
      <PageIntro title="Se connecter" />
      <Colonne>
        <FormulaireConnexion suivant={suivant ? suivantSur(suivant) : undefined} />
        <p className="mt-8 text-small text-ink-2">Pas encore de compte ? <TextLink href="/compte/inscription">S&apos;inscrire</TextLink></p>
      </Colonne>
    </>
  );
}
