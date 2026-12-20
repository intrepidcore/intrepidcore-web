"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { paysParCode } from "@/lib/compte/pays";
import { normaliserTelephone } from "@/lib/compte/telephone";
import { motDePasseDivulgue, verifierMotDePasse } from "@/lib/compte/motdepasse";
import { suivantSur } from "@/lib/compte/redirection";
import { configSupabase } from "@/lib/supabase/env";
import { supabaseServeur } from "@/lib/supabase/server";

export type Etat = { erreur?: string; info?: string; champs?: Record<string, string> };

const COOKIE_MAIL = "ic_adresse_en_attente";
const texte = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function memoriserAdresse(email: string) {
  // Cookie court, jamais dans l'adresse de la page : l'adresse mail est une donnée personnelle.
  (await cookies()).set(COOKIE_MAIL, email, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 3600, path: "/compte" });
}

export async function inscription(_: Etat, f: FormData): Promise<Etat> {
  const champs = { pays: texte(f, "pays"), nom: texte(f, "nom"), prenom: texte(f, "prenom"), indicatif: texte(f, "indicatif"), telephone: texte(f, "telephone"), email: texte(f, "email").toLowerCase() };
  const pays = paysParCode(champs.pays);
  if (!pays) return { erreur: "Choisissez votre pays.", champs };
  if (!champs.nom || !champs.prenom) return { erreur: "Le nom et le prénom sont obligatoires.", champs };
  if (champs.nom.length > 80 || champs.prenom.length > 80) return { erreur: "Le nom et le prénom comptent 80 caractères au plus.", champs };
  const tel = normaliserTelephone(champs.indicatif, champs.telephone);
  if (!tel) return { erreur: "Le numéro de téléphone n'est pas valide. Vérifiez l'indicatif et le numéro.", champs };
  if (!MAIL.test(champs.email)) return { erreur: "L'adresse mail n'est pas valide.", champs };
  const mdp = String(f.get("mdp") ?? "");
  const erreurMdp = verifierMotDePasse(mdp, String(f.get("mdp2") ?? ""));
  if (erreurMdp) return { erreur: erreurMdp, champs };
  if (f.get("cgu") !== "on") return { erreur: "Vous devez accepter les conditions et la politique de confidentialité.", champs };
  if (await motDePasseDivulgue(mdp)) return { erreur: "Ce mot de passe figure dans des fuites de données connues. Choisissez-en un autre.", champs };

  const supabase = await supabaseServeur();
  if (!supabase) return { erreur: "Le service de comptes n'est pas disponible pour le moment.", champs };
  const { data, error } = await supabase.auth.signUp({
    email: champs.email,
    password: mdp,
    options: { data: { pays: pays.code, nom: champs.nom, prenom: champs.prenom, indicatif: "+" + champs.indicatif.replace(/\D/g, ""), telephone: tel, cgu: "true" } },
  });
  if (error) {
    if (error.code === "over_email_send_rate_limit" || error.status === 429) return { erreur: "Trop de demandes. Réessayez dans quelques minutes.", champs };
    return { erreur: "L'inscription a échoué. Vérifiez vos informations et réessayez.", champs };
  }
  // Adresse déjà utilisée : Supabase renvoie un utilisateur sans identité. Le cahier veut la refuser clairement.
  if (data.user && data.user.identities?.length === 0) return { erreur: "Cette adresse est déjà utilisée. Connectez-vous ou réinitialisez votre mot de passe.", champs };
  await memoriserAdresse(champs.email);
  redirect("/compte/verifier");
}

export async function connexion(_: Etat, f: FormData): Promise<Etat> {
  const email = texte(f, "email").toLowerCase();
  const supabase = await supabaseServeur();
  if (!supabase) return { erreur: "Le service de comptes n'est pas disponible pour le moment.", champs: { email } };
  const { error } = await supabase.auth.signInWithPassword({ email, password: String(f.get("mdp") ?? "") });
  if (error) {
    if (error.code === "email_not_confirmed") {
      await memoriserAdresse(email);
      redirect("/compte/verifier");
    }
    if (error.status === 429) return { erreur: "Trop d'essais. Réessayez dans quelques minutes.", champs: { email } };
    return { erreur: "Adresse mail ou mot de passe incorrect.", champs: { email } };
  }
  redirect(suivantSur(f.get("suivant")));
}

export async function renvoyerLien(): Promise<Etat> {
  const email = (await cookies()).get(COOKIE_MAIL)?.value;
  const supabase = await supabaseServeur();
  if (!email || !supabase) return { erreur: "Reprenez depuis la page d'inscription." };
  const { error } = await supabase.auth.resend({ type: "signup", email });
  if (error) return { erreur: error.status === 429 ? "Un lien a déjà été envoyé. Réessayez dans une minute." : "L'envoi a échoué. Réessayez dans une minute." };
  return { info: "Un nouveau lien vient d'être envoyé." };
}

export async function motDePasseOublie(_: Etat, f: FormData): Promise<Etat> {
  const email = texte(f, "email").toLowerCase();
  if (!MAIL.test(email)) return { erreur: "L'adresse mail n'est pas valide.", champs: { email } };
  const supabase = await supabaseServeur();
  if (supabase) await supabase.auth.resetPasswordForEmail(email);
  // Même réponse que l'adresse existe ou non.
  return { info: "Si un compte existe pour cette adresse, un lien de réinitialisation vient d'y être envoyé.", champs: { email } };
}

export async function nouveauMotDePasse(_: Etat, f: FormData): Promise<Etat> {
  const mdp = String(f.get("mdp") ?? "");
  const erreur = verifierMotDePasse(mdp, String(f.get("mdp2") ?? ""));
  if (erreur) return { erreur };
  if (await motDePasseDivulgue(mdp)) return { erreur: "Ce mot de passe figure dans des fuites de données connues. Choisissez-en un autre." };
  const supabase = await supabaseServeur();
  if (!supabase) return { erreur: "Le service de comptes n'est pas disponible pour le moment." };
  const { error } = await supabase.auth.updateUser({ password: mdp });
  if (error) return { erreur: "Le lien a expiré. Demandez-en un nouveau depuis « Mot de passe oublié »." };
  redirect("/compte/offres");
}

export async function deconnexion() {
  const supabase = await supabaseServeur();
  await supabase?.auth.signOut();
  redirect("/compte");
}

export async function adresseEnAttente(): Promise<string | null> {
  return (await cookies()).get(COOKIE_MAIL)?.value ?? null;
}

/** Starter : pas de paiement. La clé est créée et envoyée par mail par la fonction Edge, avec le jeton de l'utilisateur. */
export async function demanderCleStarter(): Promise<Etat> {
  const supabase = await supabaseServeur();
  const cfg = configSupabase();
  if (!supabase || !cfg) return { erreur: "Le service de comptes n'est pas disponible pour le moment." };
  const { data: u } = await supabase.auth.getUser();
  const { data: s } = await supabase.auth.getSession();
  if (!u.user || !s.session) redirect("/compte/connexion?suivant=/compte/offres");
  if (!u.user.email_confirmed_at) redirect("/compte/verifier");
  let statut = 0;
  try {
    const r = await fetch(`${cfg.url}/functions/v1/demander-cle-starter`, {
      method: "POST",
      headers: { authorization: `Bearer ${s.session.access_token}`, apikey: cfg.anon },
      signal: AbortSignal.timeout(15000),
    });
    statut = r.status;
  } catch {
    return { erreur: "Le serveur ne répond pas. Réessayez dans un instant." };
  }
  if (statut === 429) return { erreur: "Une clé vient d'être envoyée. Patientez une minute avant d'en demander une autre." };
  if (statut !== 200) return { erreur: "L'envoi de la clé a échoué. Réessayez dans un instant." };
  redirect("/compte/cle-envoyee");
}
