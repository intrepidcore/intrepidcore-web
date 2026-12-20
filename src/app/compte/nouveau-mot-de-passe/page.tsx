import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Colonne } from "@/components/compte/ui";
import { FormulaireNouveauMotDePasse } from "@/components/compte/Formulaires";
import { PageIntro } from "@/components/ui/primitives";
import { supabaseServeur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default async function NouveauMotDePassePage() {
  const supabase = await supabaseServeur();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!data.user) redirect("/compte/mot-de-passe-oublie");
  return (
    <>
      <PageIntro title="Choisir un nouveau mot de passe" />
      <Colonne><FormulaireNouveauMotDePasse /></Colonne>
    </>
  );
}
