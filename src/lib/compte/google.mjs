import { createHash, randomBytes } from "node:crypto";
import { Refus } from "./base.mjs";

/** Connexion par Google : code d'autorisation avec PKCE. Seuls l'identifiant, le nom et l'adresse sont demandés. */
const reglages = () => ({ id: process.env.GOOGLE_CLIENT_ID?.trim() ?? "", secret: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "" });
export const googlePret = () => Boolean(reglages().id && reglages().secret);
const ferme = () => new Refus("google_ferme", "La connexion avec Google n'est pas encore ouverte.", 503);

/** @param {string} retour adresse de retour déclarée chez Google */
export function preparer(retour) {
  if (!googlePret()) throw ferme();
  const alea = () => randomBytes(24).toString("base64url");
  const passage = { etat: alea(), nonce: alea(), preuve: alea() + alea() };
  const adresse = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  adresse.search = new URLSearchParams({
    client_id: reglages().id, redirect_uri: retour, response_type: "code", scope: "openid email profile", state: passage.etat, nonce: passage.nonce,
    code_challenge: createHash("sha256").update(passage.preuve).digest("base64url"), code_challenge_method: "S256", prompt: "select_account", hl: "fr",
  }).toString();
  return { passage, adresse: adresse.toString() };
}

/**
 * Le jeton vient directement de Google par une connexion TLS : sa provenance est établie, et ses champs se contrôlent ici.
 * @param {string} code @param {{nonce: string, preuve: string}} passage @param {string} retour @param {typeof fetch} [appeler]
 */
export async function identifier(code, passage, retour, appeler = fetch) {
  if (!googlePret()) throw ferme();
  const r = await appeler("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ code, client_id: reglages().id, client_secret: reglages().secret, redirect_uri: retour, grant_type: "authorization_code", code_verifier: passage.preuve }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const reponse = /** @type {any} */ (await r.json().catch(() => ({})));
  const echec = new Refus("google_echec", "Google n'a pas confirmé la connexion. Recommencez.", 502);
  if (!r.ok || typeof reponse.id_token !== "string") throw echec;
  let j;
  try {
    j = JSON.parse(Buffer.from(reponse.id_token.split(".")[1], "base64url").toString("utf8"));
  } catch {
    throw echec;
  }
  const emetteur = j.iss === "https://accounts.google.com" || j.iss === "accounts.google.com";
  if (!emetteur || j.aud !== reglages().id || j.nonce !== passage.nonce || !(j.exp > Date.now() / 1000 - 60) || !j.sub) throw echec;
  const courriel = String(j.email ?? "").toLowerCase();
  return { sub: String(j.sub), courriel, verifie: j.email_verified === true, autorite: courriel.endsWith("@gmail.com") || Boolean(j.hd), nom: String(j.name ?? "") };
}
