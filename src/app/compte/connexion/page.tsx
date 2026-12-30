import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { seConnecter } from "@/app/compte/actions";
import { Annonce } from "@/components/compte/Annonce";
import { BoutonGoogle, Ou, PageGeste } from "@/components/compte/Cadre";
import { Formulaire } from "@/components/compte/Formulaire";
import { googlePret } from "@/lib/compte/google.mjs";
import { compteCourant, suiteSure } from "@/lib/compte/session";

export const metadata: Metadata = { title: "Se connecter" };

export default async function Connexion({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { suite, erreur, fait } = await searchParams;
  const vers = suiteSure(suite);
  if (await compteCourant()) redirect(vers);
  return (
    <PageGeste
      titre="Se connecter"
      chapo={<p>Votre compte garde votre licence et la liste de vos ordinateurs. Vos projets restent sur votre poste.</p>}
      pied={
        <>
          <p>
            <Link href="/compte/creer" className="link-trace text-cyan-ink">Créer un compte gratuit</Link>
          </p>
          <p>
            <Link href="/compte/oubli" className="link-trace text-cyan-ink">Mot de passe oublié</Link>
          </p>
        </>
      }
    >
      <Annonce erreur={erreur} fait={fait} />
      {googlePret() ? (
        <>
          <BoutonGoogle suite={vers}>Continuer avec Google</BoutonGoogle>
          <Ou />
        </>
      ) : null}
      <Formulaire
        action={seConnecter}
        cache={{ suite: vers }}
        champs={[
          { nom: "courriel", libelle: "Adresse électronique", type: "email", auto: "email" },
          { nom: "mot_de_passe", libelle: "Mot de passe", type: "password", auto: "current-password" },
        ]}
        bouton="Se connecter"
        enCours="Connexion…"
      />
    </PageGeste>
  );
}
