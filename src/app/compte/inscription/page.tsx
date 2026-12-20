import type { Metadata } from "next";
import { Colonne } from "@/components/compte/ui";
import { FormulaireInscription } from "@/components/compte/Formulaires";
import { PAYS } from "@/lib/compte/pays";
import { PageIntro, TextLink } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Créer un compte LCPI" };

export default function InscriptionPage() {
  return (
    <>
      <PageIntro title="Créer votre compte" />
      <Colonne>
        <FormulaireInscription pays={PAYS} />
        <p className="mt-8 text-small text-ink-2">Déjà un compte ? <TextLink href="/compte/connexion">Se connecter</TextLink></p>
      </Colonne>
    </>
  );
}
