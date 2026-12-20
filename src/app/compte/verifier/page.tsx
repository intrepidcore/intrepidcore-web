import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adresseEnAttente } from "@/app/compte/actions";
import { BoutonRenvoi } from "@/components/compte/Formulaires";
import { Colonne, Message } from "@/components/compte/ui";
import { PageIntro, TextLink } from "@/components/ui/primitives";
import { supabaseServeur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Confirmez votre adresse mail" };

export default async function VerifierPage({ searchParams }: { searchParams: Promise<{ lien?: string }> }) {
  const { lien } = await searchParams;
  const supabase = await supabaseServeur();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (data.user?.email_confirmed_at) redirect("/compte/offres");
  const adresse = await adresseEnAttente();
  return (
    <>
      <PageIntro title="Confirmez votre adresse mail" />
      <Colonne>
        <div className="space-y-6">
          {lien === "invalide" ? <Message erreur="Ce lien n'est plus valable. Demandez-en un nouveau ci-dessous." /> : null}
          {adresse ? (
            <p className="text-lede text-ink-2">Un lien de confirmation a été envoyé à <strong className="text-ink">{adresse}</strong>. Ouvrez-le pour accéder aux offres.</p>
          ) : (
            <p className="text-lede text-ink-2">Un lien de confirmation a été envoyé à l&apos;adresse de votre inscription. Ouvrez-le pour accéder aux offres.</p>
          )}
          {adresse ? <BoutonRenvoi /> : null}
          <p className="text-small text-ink-2">Mauvaise adresse ? <TextLink href="/compte/inscription">Corriger mon inscription</TextLink></p>
        </div>
      </Colonne>
    </>
  );
}
