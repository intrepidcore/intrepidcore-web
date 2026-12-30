import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { creer } from "@/app/compte/actions";
import { BoutonGoogle, Ou, PageGeste } from "@/components/compte/Cadre";
import { Formulaire } from "@/components/compte/Formulaire";
import { googlePret } from "@/lib/compte/google.mjs";
import { compteCourant } from "@/lib/compte/session";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function Creer() {
  if (await compteCourant()) redirect("/compte");
  return (
    <PageGeste
      titre="Créer un compte"
      chapo={
        <>
          <p>Le compte est gratuit. Relié à LCPI, il donne le palier Starter : 50 nœuds en eau potable, 100 barres en structure et 15 sous-bassins en assainissement, par modèle.</p>
          <p>Le palier Starter n&apos;a pas de date de fin.</p>
        </>
      }
      pied={
        <>
          <p>
            Déjà un compte ? <Link href="/compte/connexion" className="link-trace text-cyan-ink">Se connecter</Link>
          </p>
          <p>
            Nous gardons votre nom, votre adresse et le nom de vos ordinateurs, rien d&apos;autre.{" "}
            <Link href="/politique-confidentialite#compte" className="link-trace text-cyan-ink">Politique de confidentialité</Link>
          </p>
        </>
      }
    >
      {googlePret() ? (
        <>
          <BoutonGoogle>Continuer avec Google</BoutonGoogle>
          <Ou />
        </>
      ) : null}
      <Formulaire
        action={creer}
        seul
        champs={[
          { nom: "nom", libelle: "Nom et prénom", auto: "name" },
          { nom: "courriel", libelle: "Adresse électronique", type: "email", auto: "email", aide: "Vous choisirez votre mot de passe depuis le courriel que nous vous enverrons." },
        ]}
        bouton="Recevoir le courriel"
        enCours="Envoi…"
      >
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Ne pas remplir
            <input type="text" name="telecopie" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </Formulaire>
    </PageGeste>
  );
}
