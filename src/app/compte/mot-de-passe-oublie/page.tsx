import type { Metadata } from "next";
import { Colonne } from "@/components/compte/ui";
import { FormulaireOubli } from "@/components/compte/Formulaires";
import { PageIntro } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function OubliPage() {
  return (
    <>
      <PageIntro title="Mot de passe oublié" lede="Saisissez l'adresse de votre compte : nous vous envoyons un lien valable une heure." />
      <Colonne><FormulaireOubli /></Colonne>
    </>
  );
}
