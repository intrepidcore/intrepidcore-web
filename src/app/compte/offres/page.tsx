import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Comparatif } from "@/components/tarifs/Comparatif";
import { ChoixOffre } from "@/components/compte/ChoixOffre";
import { PageIntro } from "@/components/ui/primitives";
import { REGLES } from "@/lib/tarifs";
import { supabaseServeur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choisissez votre offre LCPI" };

export default async function OffresPage() {
  // Page fermée tant que l'adresse n'est pas confirmée (CA4).
  const supabase = await supabaseServeur();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!data.user) redirect("/compte/connexion?suivant=/compte/offres");
  if (!data.user.email_confirmed_at) redirect("/compte/verifier");
  return (
    <>
      <PageIntro title="Choisissez votre offre" lede="Le sceau ICES, la vérification d'un projet et la qualité des calculs sont les mêmes à toutes les offres." />
      <section className="pb-10"><div className="shell"><ChoixOffre /></div></section>
      <section className="pb-20"><div className="shell">
        <Comparatif />
        <p className="mt-8 max-w-[70ch] text-small text-ink-2">{REGLES.periode}</p>
      </div></section>
    </>
  );
}
