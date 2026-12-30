import type { Metadata } from "next";
import Link from "next/link";
import { oublier } from "@/app/compte/actions";
import { PageGeste } from "@/components/compte/Cadre";
import { Formulaire } from "@/components/compte/Formulaire";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function Oubli() {
  return (
    <PageGeste
      titre="Mot de passe oublié"
      chapo={<p>Donnez l&apos;adresse de votre compte. Le courriel contient un lien pour choisir un nouveau mot de passe.</p>}
      pied={<Link href="/compte/connexion" className="link-trace text-cyan-ink">Revenir à la connexion</Link>}
    >
      <Formulaire action={oublier} seul champs={[{ nom: "courriel", libelle: "Adresse électronique", type: "email", auto: "email" }]} bouton="Recevoir le lien" enCours="Envoi…" />
    </PageGeste>
  );
}
