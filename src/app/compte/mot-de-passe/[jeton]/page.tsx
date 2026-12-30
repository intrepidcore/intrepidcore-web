import type { Metadata } from "next";
import Link from "next/link";
import { choisir } from "@/app/compte/actions";
import { PageGeste } from "@/components/compte/Cadre";
import { Formulaire } from "@/components/compte/Formulaire";
import { lireLien, MOT_MINIMUM } from "@/lib/compte/comptes.mjs";

export const metadata: Metadata = { title: "Choisir un mot de passe" };

export default async function MotDePasse({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const lien = await lireLien(jeton, "mot_de_passe");
  if (!lien?.compte) {
    return (
      <PageGeste titre="Ce lien n'est plus valable" chapo={<p>Il a déjà servi, ou son délai est passé.</p>}>
        <Link href="/compte/oubli" className="inline-flex h-12 items-center bg-ink px-6 text-small text-paper hover:bg-cyan-ink">Recevoir un nouveau lien</Link>
      </PageGeste>
    );
  }
  return (
    <PageGeste titre="Choisir un mot de passe" chapo={<p>Pour le compte {lien.compte.courriel}.</p>}>
      <Formulaire
        action={choisir}
        cache={{ jeton }}
        champs={[
          { nom: "mot_de_passe", libelle: "Mot de passe", type: "password", auto: "new-password", minimum: MOT_MINIMUM, aide: `Au moins ${MOT_MINIMUM} caractères. Une phrase courte se retient bien.` },
          { nom: "confirmation", libelle: "Le même, une seconde fois", type: "password", auto: "new-password", minimum: MOT_MINIMUM },
        ]}
        bouton="Enregistrer et ouvrir mon compte"
        enCours="Enregistrement…"
      />
    </PageGeste>
  );
}
