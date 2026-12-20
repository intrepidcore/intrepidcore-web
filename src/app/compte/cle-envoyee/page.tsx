import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Colonne } from "@/components/compte/ui";
import { PageIntro, TextLink } from "@/components/ui/primitives";
import { supabaseServeur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Clé envoyée" };

export default async function CleEnvoyeePage() {
  const supabase = await supabaseServeur();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!data.user) redirect("/compte/connexion?suivant=/compte/offres");
  if (!data.user.email_confirmed_at) redirect("/compte/verifier");
  return (
    <>
      <PageIntro title="Clé envoyée" />
      <Colonne>
        <div className="space-y-6">
          <p className="text-lede text-ink-2">
            Un mail a été envoyé à <strong className="text-ink">{data.user.email}</strong>. Il contient votre clé d&apos;activation. Retournez dans LCPI et collez-la.
          </p>
          <p className="text-small text-ink-2">Rien reçu après quelques minutes ? Regardez dans vos courriers indésirables, ou <TextLink href="/compte/offres">demandez une nouvelle clé</TextLink>.</p>
        </div>
      </Colonne>
    </>
  );
}
