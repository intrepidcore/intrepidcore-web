import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Colonne } from "@/components/compte/ui";
import { ButtonLink, PageIntro } from "@/components/ui/primitives";
import { supabaseServeur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "LCPI : connectez-vous ou inscrivez-vous pour accéder à LCPI" };

export default async function ComptePage({ searchParams }: { searchParams: Promise<{ depuis?: string }> }) {
  const { depuis } = await searchParams;
  const supabase = await supabaseServeur();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (data.user?.email_confirmed_at) redirect("/compte/offres");
  return (
    <>
      <PageIntro
        title="LCPI : connectez-vous ou inscrivez-vous pour accéder à LCPI"
        lede={depuis === "lcpi" ? "Créez votre compte, choisissez votre offre, puis collez la clé reçue par mail dans LCPI." : undefined}
      />
      <Colonne>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/compte/inscription" className="w-full sm:w-auto">S&apos;inscrire</ButtonLink>
          <ButtonLink href="/compte/connexion" variant="line" className="w-full sm:w-auto">Se connecter</ButtonLink>
        </div>
      </Colonne>
    </>
  );
}
