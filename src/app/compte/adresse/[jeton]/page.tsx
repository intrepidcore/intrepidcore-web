import type { Metadata } from "next";
import Link from "next/link";
import { confirmerAdresse } from "@/app/compte/actions";
import { PageGeste } from "@/components/compte/Cadre";
import { Formulaire } from "@/components/compte/Formulaire";
import { lireLien } from "@/lib/compte/comptes.mjs";

export const metadata: Metadata = { title: "Confirmer une adresse" };

export default async function Adresse({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const lien = await lireLien(jeton, "courriel");
  const pied = <Link href="/compte" className="link-trace text-cyan-ink">Aller à mon compte</Link>;
  if (!lien?.compte) return <PageGeste titre="Ce lien n'est plus valable" chapo={<p>Il a déjà servi, ou son délai est passé. Redemandez le changement depuis votre compte.</p>}>{pied}</PageGeste>;
  return (
    <PageGeste titre="Confirmer votre nouvelle adresse" chapo={<p>Votre compte passera de {lien.compte.courriel} à {lien.valeur}.</p>} pied={pied}>
      <Formulaire action={confirmerAdresse} seul cache={{ jeton }} bouton="Confirmer cette adresse" />
    </PageGeste>
  );
}
