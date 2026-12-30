import "server-only";
import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { DUREE_SESSION, fermerSession, lireSession, ouvrirSession } from "@/lib/compte/comptes.mjs";
import { SITE_URL } from "@/lib/site";

const local = Boolean(process.env.COMPTES_BASE_LOCALE);
const TEMOIN = local ? "ic_session" : "__Host-ic_session";

export type Compte = { id: string; courriel: string; nom: string; mot_de_passe: string; google: string; verifie_le: number; session_le: number };

export const adresse = (chemin: string) => (local ? (process.env.COMPTES_URL ?? "http://localhost:3000") : SITE_URL) + chemin;

/** Seulement une page du compte : un lien piégé ne peut pas renvoyer ailleurs après la connexion. */
export const suiteSure = (s: unknown) => (typeof s === "string" && /^\/compte(\/[\w/-]*)?$/.test(s) ? s : "/compte");

export async function poserTemoin(nom: string, valeur: string, duree: number) {
  (await cookies()).set(nom, valeur, { httpOnly: true, secure: !local, sameSite: "lax", path: "/", maxAge: duree });
}
/** Dit seulement à la barre du site d'écrire « Mon compte ». Il n'ouvre rien : la session reste dans l'autre témoin, illisible par la page. */
async function signaler(ouvert: boolean) {
  (await cookies()).set("ic_compte", ouvert ? "1" : "", { secure: !local, sameSite: "lax", path: "/", maxAge: ouvert ? DUREE_SESSION : 0 });
}
export async function entrer(compte: string) {
  await poserTemoin(TEMOIN, await ouvrirSession(compte), DUREE_SESSION);
  await signaler(true);
}
export async function sortir() {
  const secret = await jetonSession();
  if (secret) await fermerSession(secret);
  await poserTemoin(TEMOIN, "", 0);
  await signaler(false);
}
export const jetonSession = async () => (await cookies()).get(TEMOIN)?.value ?? "";

export const compteCourant = cache(async () => (await lireSession(await jetonSession())) as Compte | undefined);
export async function exigerCompte(suite = "/compte") {
  const compte = await compteCourant();
  if (!compte) redirect(suite === "/compte" ? "/compte/connexion" : `/compte/connexion?suite=${encodeURIComponent(suite)}`);
  return compte;
}

/** Les adresses des administrateurs viennent des réglages du serveur, jamais de la base. */
export const estAdmin = (c: Compte) =>
  Number(c.verifie_le) > 0 && (process.env.COMPTES_ADMINS ?? "").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean).includes(c.courriel);
export async function exigerAdmin() {
  const compte = await exigerCompte("/compte/administration");
  if (!estAdmin(compte)) notFound();
  return compte;
}

/** L'adresse IP ne s'enregistre jamais : seule son empreinte du jour sert à freiner les essais. */
export async function ip() {
  const h = await headers();
  const brute = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "inconnue";
  return createHash("sha256").update(`${new Date().toISOString().slice(0, 10)}|${brute}`).digest("hex").slice(0, 24);
}
