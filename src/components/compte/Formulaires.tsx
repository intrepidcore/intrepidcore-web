"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { connexion, inscription, motDePasseOublie, nouveauMotDePasse, renvoyerLien, type Etat } from "@/app/compte/actions";
import type { Pays } from "@/lib/compte/pays";
import { Bouton, Champ, Message } from "./ui";

const VIDE: Etat = {};

/** La liste des pays est calculée sur le serveur et transmise : l'ordre alphabétique dépend de la version d'ICU. */
export function FormulaireInscription({ pays: liste }: { pays: Pays[] }) {
  const [etat, action, pending] = useActionState(inscription, VIDE);
  const [pays, setPays] = useState(etat.champs?.pays ?? "TG");
  const [indicatif, setIndicatif] = useState(etat.champs?.indicatif ?? "+228");
  const c = etat.champs ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <Message erreur={etat.erreur} />
      <div>
        <label htmlFor="pays" className="block text-small text-ink">Pays</label>
        <select id="pays" name="pays" value={pays}
          onChange={(e) => { setPays(e.target.value); setIndicatif(liste.find((p) => p.code === e.target.value)?.indicatif ?? indicatif); }}
          className="mt-1.5 h-12 w-full border border-line-strong bg-paper px-3 text-[16px] text-ink focus:border-cyan-ink focus:ring-2 focus:ring-cyan/30">
          {liste.map((p) => <option key={p.code} value={p.code}>{p.nom}</option>)}
        </select>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Champ id="prenom" label="Prénom" autoComplete="given-name" maxLength={80} required defaultValue={c.prenom} />
        <Champ id="nom" label="Nom" autoComplete="family-name" maxLength={80} required defaultValue={c.nom} />
      </div>
      <div className="grid grid-cols-[6.5rem_1fr] gap-3">
        <Champ id="indicatif" label="Indicatif" inputMode="tel" autoComplete="off" value={indicatif} onChange={(e) => setIndicatif(e.target.value)} required />
        <Champ id="telephone" label="Téléphone" type="tel" inputMode="tel" autoComplete="tel-national" required defaultValue={c.telephone} />
      </div>
      <Champ id="email" label="Adresse mail" type="email" autoComplete="email" required defaultValue={c.email}
        aide="Votre clé d'activation sera envoyée à cette adresse." />
      <Champ id="mdp" label="Mot de passe" type="password" autoComplete="new-password" minLength={10} required aide="Dix caractères au moins." />
      <Champ id="mdp2" label="Confirmez le mot de passe" type="password" autoComplete="new-password" minLength={10} required />
      <label className="flex items-start gap-3 text-small text-ink-2">
        <input type="checkbox" name="cgu" className="mt-1 h-5 w-5 shrink-0 accent-[#0e7490]" required />
        <span>J&apos;accepte les <Link href="/mentions-legales" className="text-cyan-ink underline">conditions</Link> et la <Link href="/politique-confidentialite" className="text-cyan-ink underline">politique de confidentialité</Link>.</span>
      </label>
      <Bouton type="submit" pending={pending} className="w-full sm:w-auto">Créer mon compte</Bouton>
    </form>
  );
}

export function FormulaireConnexion({ suivant }: { suivant?: string }) {
  const [etat, action, pending] = useActionState(connexion, VIDE);
  return (
    <form action={action} className="space-y-5">
      <Message erreur={etat.erreur} />
      {suivant ? <input type="hidden" name="suivant" value={suivant} /> : null}
      <Champ id="email" label="Adresse mail" type="email" autoComplete="email" required defaultValue={etat.champs?.email} />
      <Champ id="mdp" label="Mot de passe" type="password" autoComplete="current-password" required />
      <Bouton type="submit" pending={pending} className="w-full sm:w-auto">Se connecter</Bouton>
      <p className="text-small"><Link href="/compte/mot-de-passe-oublie" className="text-cyan-ink underline">Mot de passe oublié ?</Link></p>
    </form>
  );
}

export function FormulaireOubli() {
  const [etat, action, pending] = useActionState(motDePasseOublie, VIDE);
  return (
    <form action={action} className="space-y-5">
      <Message erreur={etat.erreur} info={etat.info} />
      <Champ id="email" label="Adresse mail" type="email" autoComplete="email" required defaultValue={etat.champs?.email} />
      <Bouton type="submit" pending={pending}>Envoyer le lien</Bouton>
    </form>
  );
}

export function FormulaireNouveauMotDePasse() {
  const [etat, action, pending] = useActionState(nouveauMotDePasse, VIDE);
  return (
    <form action={action} className="space-y-5">
      <Message erreur={etat.erreur} />
      <Champ id="mdp" label="Nouveau mot de passe" type="password" autoComplete="new-password" minLength={10} required aide="Dix caractères au moins." />
      <Champ id="mdp2" label="Confirmez le mot de passe" type="password" autoComplete="new-password" minLength={10} required />
      <Bouton type="submit" pending={pending}>Enregistrer</Bouton>
    </form>
  );
}

export function BoutonRenvoi() {
  const [etat, action, pending] = useActionState(async () => renvoyerLien(), VIDE);
  return (
    <form action={action} className="space-y-3">
      <Message erreur={etat.erreur} info={etat.info} />
      <Bouton type="submit" pending={pending} className="bg-paper !text-ink border border-ink hover:!bg-ink hover:!text-paper">Renvoyer le lien</Bouton>
    </form>
  );
}
