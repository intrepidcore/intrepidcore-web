"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { basePrete, limiter, Refus } from "@/lib/compte/base.mjs";
import {
  assurer, changerCourriel, choisirMotDePasse, confirmer, connecter, creerLien, delierGoogle, fermerAutresSessions, lireCourriel, lireNom, parCourriel,
  renommer, supprimer,
} from "@/lib/compte/comptes.mjs";
import { envoyer, TEXTES } from "@/lib/compte/courriels.mjs";
import { fichierHorsLigne, liberer, nouveauCodePour, droitsDe, trancher } from "@/lib/compte/postes.mjs";
import { adresse, entrer, exigerCompte, ip, jetonSession, sortir, suiteSure } from "@/lib/compte/session";

export type Etat = { essai: number; erreur?: string; succes?: string; valeurs?: Record<string, string>; fichier?: { nom: string; contenu: string } };

const HEURE = 3600;
const JOUR = 24 * HEURE;

/** Un refus s'affiche tel quel ; une panne se journalise sans donnée personnelle et s'annonce simplement. */
async function tenter(precedent: Etat, f: FormData, garder: string[], faire: () => Promise<Partial<Etat> | void>): Promise<Etat> {
  const essai = precedent.essai + 1;
  const valeurs = Object.fromEntries(garder.map((c) => [c, String(f.get(c) ?? "").slice(0, 200)]));
  try {
    if (!basePrete()) throw new Refus("ferme", "Les comptes ne sont pas disponibles pour le moment.");
    return { essai, ...(await faire()) };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof Refus) return { essai, erreur: e.message, valeurs };
    console.error("[comptes]", e instanceof Error ? e.message : "erreur inconnue");
    return { essai, erreur: "Une erreur est survenue et rien n'a été modifié. Réessayez dans un instant.", valeurs };
  }
}
const mot = (f: FormData, champ = "mot_de_passe") => String(f.get(champ) ?? "").slice(0, 300);
const courrielOuRefus = (f: FormData) => {
  const c = lireCourriel(String(f.get("courriel") ?? ""));
  if (!c) throw new Refus("courriel", "Cette adresse électronique n'est pas valable.");
  return c;
};
const lienMot = async (compte: string, duree: number) => adresse(`/compte/mot-de-passe/${await creerLien(compte, "mot_de_passe", duree)}`);
const ENVOYE = (c: string) => `Un courriel est parti vers ${c}. Ouvrez-le pour continuer. Pensez à regarder dans les indésirables.`;

export async function creer(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, ["nom", "courriel"], async () => {
    const courriel = courrielOuRefus(f);
    const nom = lireNom(String(f.get("nom") ?? ""));
    if (nom.length < 2) throw new Refus("nom", "Indiquez votre nom et votre prénom.");
    if (f.get("telecopie")) return { succes: ENVOYE(courriel) }; // champ invisible rempli : un robot
    await limiter(`creer:${await ip()}`, 10, HEURE);
    await limiter(`courriel:${courriel}`, 3, HEURE);
    const existant = await parCourriel(courriel);
    // La page dit la même chose dans les deux cas : elle ne révèle pas qui a un compte.
    const message = existant?.verifie_le
      ? TEXTES.dejaInscrit({ nom: existant.nom, lien: await lienMot(existant.id, HEURE), connexion: adresse("/compte/connexion") })
      : await (async () => {
          const { compte } = await assurer(courriel, nom, "inscription");
          return TEXTES.bienvenue({ nom: compte.nom, lien: await lienMot(compte.id, JOUR) });
        })();
    if (!(await envoyer(courriel, message))) throw new Refus("envoi", "Le courriel n'est pas parti. Réessayez dans quelques minutes.");
    return { succes: ENVOYE(courriel) };
  });
}

export async function seConnecter(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, ["courriel"], async () => {
    const compte = await connecter(courrielOuRefus(f), mot(f), await ip());
    await entrer(compte.id);
    redirect(suiteSure(f.get("suite")));
  });
}

export async function oublier(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, ["courriel"], async () => {
    const courriel = courrielOuRefus(f);
    await limiter(`oubli:${await ip()}`, 10, HEURE);
    await limiter(`courriel:${courriel}`, 3, HEURE);
    const compte = await parCourriel(courriel);
    if (compte) await envoyer(courriel, TEXTES.oubli({ nom: compte.nom, lien: await lienMot(compte.id, HEURE) }));
    return { succes: `Si un compte existe avec l'adresse ${courriel}, un courriel vient de partir. Pensez à regarder dans les indésirables.` };
  });
}

export async function choisir(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    if (mot(f) !== mot(f, "confirmation")) throw new Refus("differents", "Les deux saisies sont différentes.");
    const { compte, change } = await choisirMotDePasse(String(f.get("jeton") ?? ""), mot(f));
    if (change) await envoyer(compte.courriel, TEXTES.motChange({ nom: compte.nom, oubli: adresse("/compte/oubli") }));
    await entrer(compte.id);
    redirect(change ? "/compte?fait=mot" : "/compte?fait=ouvert");
  });
}

export async function quitter() {
  await sortir();
  redirect("/compte/connexion?fait=sortie");
}

export async function changerNom(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, ["nom"], async () => {
    await renommer((await exigerCompte()).id, lireNom(String(f.get("nom") ?? "")));
    revalidatePath("/compte");
    return { succes: "Nom enregistré." };
  });
}

export async function demanderMot(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    const c = await exigerCompte();
    await limiter(`courriel:${c.courriel}`, 3, HEURE);
    if (!(await envoyer(c.courriel, TEXTES.oubli({ nom: c.nom, lien: await lienMot(c.id, HEURE) })))) throw new Refus("envoi", "Le courriel n'est pas parti. Réessayez dans quelques minutes.");
    return { succes: ENVOYE(c.courriel) };
  });
}

export async function demanderAdresse(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, ["courriel"], async () => {
    const c = await exigerCompte();
    const nouvelle = courrielOuRefus(f);
    if (nouvelle === c.courriel) throw new Refus("meme", "C'est déjà l'adresse de votre compte.");
    await confirmer(c, mot(f));
    await limiter(`courriel:${nouvelle}`, 3, HEURE);
    // Une adresse déjà prise reçoit le même message : le refus vient au clic, chez la personne qui la possède.
    const lien = adresse(`/compte/adresse/${await creerLien(c.id, "courriel", HEURE, nouvelle)}`);
    if (!(await envoyer(nouvelle, TEXTES.nouvelleAdresse({ nom: c.nom, lien })))) throw new Refus("envoi", "Le courriel n'est pas parti. Réessayez dans quelques minutes.");
    return { succes: ENVOYE(nouvelle) };
  });
}
export async function confirmerAdresse(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    const { ancien, compte } = await changerCourriel(String(f.get("jeton") ?? ""));
    await envoyer(ancien, TEXTES.adresseChangee({ nom: compte.nom, nouvelle: compte.courriel }));
    return { succes: `Votre compte est maintenant rattaché à ${compte.courriel}.` };
  });
}

export async function oterGoogle(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    await delierGoogle(await exigerCompte());
    revalidatePath("/compte");
    return { succes: "Google n'est plus relié à votre compte." };
  });
}
export async function fermerAutres(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    await fermerAutresSessions((await exigerCompte()).id, await jetonSession());
    return { succes: "Les autres navigateurs sont déconnectés." };
  });
}

export async function supprimerCompte(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    const c = await exigerCompte();
    if (f.get("accord") !== "oui") throw new Refus("accord", "Cochez la case pour confirmer la suppression.");
    await confirmer(c, mot(f));
    await supprimer(c.id);
    await sortir();
    await envoyer(c.courriel, TEXTES.supprime({ nom: c.nom }));
    redirect("/compte/connexion?fait=supprime");
  });
}

export async function recevoirCode(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    const c = await exigerCompte();
    const { droits } = await droitsDe(c.id);
    const droit = droits.find((d) => d.id === f.get("droit") && !Number(d.revoque_le) && Number(d.fin) > Date.now() / 1000);
    if (!droit) throw new Refus("droit", "Cette licence n'est plus en vigueur.");
    await limiter(`courriel:${c.courriel}`, 3, HEURE);
    const { affiche, expire } = await nouveauCodePour(droit.id);
    if (!(await envoyer(c.courriel, TEXTES.code({ nom: c.nom, code: affiche, expire, compte: adresse("/compte") })))) throw new Refus("envoi", "Le courriel n'est pas parti. Réessayez dans quelques minutes.");
    return { succes: `Un nouveau code est parti vers ${c.courriel}. Le précédent ne sert plus.` };
  });
}
export async function libererPoste(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    const nom = await liberer((await exigerCompte()).id, String(f.get("poste") ?? ""));
    revalidatePath("/compte");
    return { succes: `« ${nom} » est libéré.` };
  });
}
export async function prendreFichier(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, ["machine", "nom"], async () => {
    const c = await exigerCompte();
    const nom = lireNom(String(f.get("nom") ?? "")) || "Ordinateur sans Internet";
    const licence = await fichierHorsLigne(c.id, String(f.get("droit") ?? ""), { machine: f.get("machine"), nom });
    revalidatePath("/compte");
    return { succes: "Votre fichier est prêt. Copiez-le sur l'ordinateur, puis importez-le dans LCPI.", fichier: { nom: `${licence.droit.grant_id}.lcpi-licence`, contenu: JSON.stringify(licence, null, 2) } };
  });
}

export async function accepterPoste(p: Etat, f: FormData): Promise<Etat> {
  return tenter(p, f, [], async () => {
    const c = await exigerCompte();
    const accepte = f.get("geste") === "accepter";
    const { nom } = await trancher(String(f.get("code") ?? ""), c.id, accepte);
    return { succes: accepte ? `« ${nom} » est relié à votre compte. Revenez dans LCPI.` : `« ${nom} » n'a pas été relié.` };
  });
}
