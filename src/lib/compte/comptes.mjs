import { randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { limiter, maintenant, noter, q, Refus } from "./base.mjs";
import { empreinte, jeton } from "./codes.mjs";

const JOUR = 86_400;
export const DUREE_SESSION = 30 * JOUR;
/** Au-delà, un geste grave (suppression, adresse) redemande le mot de passe ou une nouvelle connexion. */
const SESSION_FRAICHE = 15 * 60;
export const MOT_MINIMUM = 10;

/** @param {string} s */
export const lireCourriel = (s) => {
  const c = String(s ?? "").trim().toLowerCase();
  return c.length <= 200 && /^[^\s@<>"(),;:\\]+@[^\s@<>"(),;:\\]+\.[a-z0-9-]{2,}$/.test(c) ? c : "";
};
/** @param {string} s */
export const lireNom = (s) => String(s ?? "").replace(/[\p{C}<>]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);

/** @param {string} mot @param {Buffer} sel @returns {Promise<Buffer>} */
const deriver = (mot, sel) =>
  new Promise((ok, non) => scrypt(mot.normalize("NFKC"), sel, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, h) => (e ? non(e) : ok(h))));

/** @param {string} mot */
async function hacher(mot) {
  const sel = randomBytes(16);
  return `scrypt32k$${sel.toString("hex")}$${(await deriver(mot, sel)).toString("hex")}`;
}
/** @param {string} mot @param {string} garde Sans compte ou sans mot de passe, le calcul se fait quand même : la durée ne dit rien. */
async function verifier(mot, garde) {
  const [, sel, attendu] = garde.split("$");
  const h = await deriver(mot, Buffer.from(sel ?? "00".repeat(16), "hex"));
  return Boolean(attendu) && timingSafeEqual(h, Buffer.from(attendu, "hex"));
}

/** @param {string} mot @param {string} courriel */
function controlerMot(mot, courriel) {
  if (mot.length < MOT_MINIMUM) throw new Refus("mot_court", `Choisissez au moins ${MOT_MINIMUM} caractères.`);
  if (mot.length > 200) throw new Refus("mot_long", "Ce mot de passe est trop long : 200 caractères au plus.");
  if (new Set(mot).size < 5 || mot.toLowerCase().includes(courriel.split("@")[0].toLowerCase())) {
    throw new Refus("mot_faible", "Ce mot de passe se devine trop facilement. Évitez votre adresse et les répétitions.");
  }
}

/** @param {string} id */
export const lireCompte = async (id) => (await q("SELECT * FROM cpt_comptes WHERE id=?", [id]))[0];
/** @param {string} courriel */
export const parCourriel = async (courriel) => (await q("SELECT * FROM cpt_comptes WHERE courriel=?", [courriel]))[0];

/**
 * Trouve ou crée le compte d'une adresse. Un compte jamais confirmé ne bloque personne : son nom suit la dernière demande.
 * @param {string} courriel @param {string} nom @param {string} origine
 */
export async function assurer(courriel, nom, origine) {
  const t = maintenant();
  if (origine === "inscription") {
    await q("DELETE FROM cpt_comptes WHERE verifie_le=0 AND origine='inscription' AND cree_le<? AND id NOT IN (SELECT compte FROM cpt_droits)", [t - 7 * JOUR]);
  }
  const [cree] = await q(
    `INSERT INTO cpt_comptes(id,courriel,nom,origine,cree_le) VALUES(?,?,?,?,?)
     ON CONFLICT(courriel) DO UPDATE SET nom=CASE WHEN verifie_le=0 AND origine='inscription' THEN excluded.nom ELSE nom END RETURNING *`,
    [randomUUID(), courriel, nom, origine, t],
  );
  return { compte: cree, nouveau: Number(cree.cree_le) === t && Number(cree.verifie_le) === 0 };
}

/** @param {string} compte @param {"mot_de_passe" | "courriel"} usage @param {number} duree @param {string} [valeur] */
export async function creerLien(compte, usage, duree, valeur = "") {
  const secret = jeton();
  await q("DELETE FROM cpt_liens WHERE expire_le<?", [maintenant() - JOUR]);
  await q("INSERT INTO cpt_liens(empreinte,compte,usage,valeur,expire_le) VALUES(?,?,?,?,?)", [empreinte(secret), compte, usage, valeur, maintenant() + duree]);
  return secret;
}
/**
 * Lit le lien sans le consommer : ouvrir la page ne suffit pas à l'employer.
 * @param {string} secret @param {string} usage
 * @returns {Promise<import("./base.mjs").Ligne | undefined>}
 */
export async function lireLien(secret, usage) {
  const [l] = await q("SELECT * FROM cpt_liens WHERE empreinte=? AND usage=? AND utilise_le=0 AND expire_le>?", [empreinte(secret), usage, maintenant()]);
  return l && { ...l, compte: await lireCompte(l.compte) };
}
/** @param {string} secret @param {string} usage */
async function consommer(secret, usage) {
  const [l] = await q("UPDATE cpt_liens SET utilise_le=? WHERE empreinte=? AND usage=? AND utilise_le=0 AND expire_le>? RETURNING *", [
    maintenant(), empreinte(secret), usage, maintenant(),
  ]);
  const compte = l && (await lireCompte(l.compte));
  if (!compte) throw new Refus("lien_perime", "Ce lien a déjà servi ou n'est plus valable. Demandez-en un nouveau.", 410);
  return { lien: l, compte };
}

/** Inscription, mot de passe oublié et invitation d'un testeur aboutissent ici : la personne a reçu le courriel. */
export async function choisirMotDePasse(/** @type {string} */ secret, /** @type {string} */ mot) {
  const attendu = await lireLien(secret, "mot_de_passe");
  if (!attendu?.compte) throw new Refus("lien_perime", "Ce lien a déjà servi ou n'est plus valable. Demandez-en un nouveau.", 410);
  controlerMot(mot, attendu.compte.courriel);
  const garde = await hacher(mot);
  const { compte } = await consommer(secret, "mot_de_passe");
  const change = Boolean(compte.mot_de_passe);
  await q("UPDATE cpt_comptes SET mot_de_passe=?, verifie_le=CASE WHEN verifie_le=0 THEN CAST(? AS INTEGER) ELSE verifie_le END WHERE id=?", [garde, maintenant(), compte.id]);
  await q("DELETE FROM cpt_liens WHERE compte=? AND usage='mot_de_passe'", [compte.id]);
  await q("DELETE FROM cpt_sessions WHERE compte=?", [compte.id]);
  await noter(compte.id, change ? "mot de passe remplacé" : "mot de passe choisi");
  return { compte: await lireCompte(compte.id), change };
}

/** @param {string} courriel @param {string} mot @param {string} ip empreinte de l'adresse */
export async function connecter(courriel, mot, ip) {
  await limiter(`connexion-ip:${ip}`, 30, 900);
  await limiter(`connexion:${courriel}`, 10, 900);
  const compte = await parCourriel(courriel);
  const bon = await verifier(mot, compte?.mot_de_passe ?? "");
  if (!compte || !bon) throw new Refus("identifiants", "Adresse ou mot de passe inexact.", 403);
  return compte;
}

/** @param {string} compte */
export async function ouvrirSession(compte) {
  const secret = jeton();
  const t = maintenant();
  await q("DELETE FROM cpt_sessions WHERE expire_le<?", [t]);
  await q("INSERT INTO cpt_sessions(empreinte,compte,cree_le,expire_le) VALUES(?,?,?,?)", [empreinte(secret), compte, t, t + DUREE_SESSION]);
  return secret;
}
/** @param {string} secret */
export async function lireSession(secret) {
  if (!secret) return undefined;
  const [l] = await q(
    `SELECT c.*, s.cree_le AS session_le FROM cpt_sessions s JOIN cpt_comptes c ON c.id=s.compte WHERE s.empreinte=? AND s.expire_le>?`,
    [empreinte(secret), maintenant()],
  );
  return l;
}
/** @param {string} secret */
export const fermerSession = (secret) => q("DELETE FROM cpt_sessions WHERE empreinte=?", [empreinte(secret)]);
/** @param {string} compte @param {string} secret la session à garder */
export const fermerAutresSessions = (compte, secret) => q("DELETE FROM cpt_sessions WHERE compte=? AND empreinte<>?", [compte, empreinte(secret)]);

/**
 * Compte d'une personne identifiée par Google. L'identifiant Google fait foi ; l'adresse ne sert qu'à la première rencontre.
 * @param {{sub: string, courriel: string, verifie: boolean, autorite: boolean, nom: string}} p
 * `autorite` : Google gère lui-même cette adresse (gmail.com ou domaine Workspace).
 */
export async function parGoogle(p) {
  const [connu] = await q("SELECT * FROM cpt_comptes WHERE google=?", [p.sub]);
  if (connu) return { compte: connu, nouveau: false };
  if (!p.verifie || !p.courriel) throw new Refus("google_adresse", "Google n'a pas confirmé votre adresse. Créez votre compte par courriel.");
  const existant = await parCourriel(p.courriel);
  if (existant?.google) throw new Refus("google_autre", "Ce compte est déjà relié à un autre compte Google. Connectez-vous avec votre mot de passe.");
  if (existant?.verifie_le && !p.autorite) {
    throw new Refus("google_a_relier", "Un compte existe déjà avec cette adresse. Connectez-vous avec votre mot de passe, puis reliez Google depuis votre compte.");
  }
  const { compte } = existant ? { compte: existant } : await assurer(p.courriel, p.nom || p.courriel.split("@")[0], "google");
  const relie = await relierGoogle(compte.id, p.sub);
  return { compte: relie, nouveau: !existant };
}
/** @param {string} compte @param {string} sub */
export async function relierGoogle(compte, sub) {
  const [pris] = await q("SELECT id FROM cpt_comptes WHERE google=? AND id<>?", [sub, compte]);
  if (pris) throw new Refus("google_autre", "Ce compte Google est déjà relié à un autre compte IntrepidCore.");
  await q("UPDATE cpt_comptes SET google=?, verifie_le=CASE WHEN verifie_le=0 THEN CAST(? AS INTEGER) ELSE verifie_le END WHERE id=?", [sub, maintenant(), compte]);
  await noter(compte, "compte Google relié");
  return lireCompte(compte);
}
/** @param {import("./base.mjs").Ligne} compte */
export async function delierGoogle(compte) {
  if (!compte.mot_de_passe) throw new Refus("dernier_acces", "Choisissez d'abord un mot de passe : sans lui, vous perdriez l'accès à votre compte.");
  await q("UPDATE cpt_comptes SET google='' WHERE id=?", [compte.id]);
  await noter(compte.id, "compte Google délié");
}

/** @param {import("./base.mjs").Ligne} session @param {string} mot Un geste grave demande le mot de passe, ou une connexion de moins d'un quart d'heure. */
export async function confirmer(session, mot) {
  await limiter(`confirmation:${session.id}`, 10, 900);
  if (session.mot_de_passe) {
    if (!(await verifier(mot, session.mot_de_passe))) throw new Refus("mot_inexact", "Mot de passe inexact.", 403);
  } else if (maintenant() - Number(session.session_le) > SESSION_FRAICHE) {
    throw new Refus("reconnexion", "Par sécurité, déconnectez-vous puis reconnectez-vous avec Google avant de recommencer.", 403);
  }
}

/** @param {string} compte @param {string} nom */
export async function renommer(compte, nom) {
  if (nom.length < 2) throw new Refus("nom", "Indiquez votre nom et votre prénom.");
  await q("UPDATE cpt_comptes SET nom=? WHERE id=?", [nom, compte]);
}

/** @param {string} secret Le lien est parti à la nouvelle adresse : l'ouvrir prouve qu'elle est à la personne. */
export async function changerCourriel(secret) {
  const { lien, compte } = await consommer(secret, "courriel");
  if (await parCourriel(lien.valeur)) throw new Refus("adresse_prise", "Cette adresse a déjà un compte.");
  await q("UPDATE cpt_comptes SET courriel=? WHERE id=?", [lien.valeur, compte.id]);
  await noter(compte.id, "adresse changée");
  return { ancien: compte.courriel, compte: await lireCompte(compte.id) };
}

/** @param {string} id Efface le compte et tout ce qui s'y rattache. Les copies de licence déjà installées vivent jusqu'à leur échéance. */
export async function supprimer(id) {
  await q("DELETE FROM cpt_codes WHERE droit IN (SELECT id FROM cpt_droits WHERE compte=?)", [id]);
  for (const table of ["sessions", "liens", "postes", "licences", "demandes", "droits", "journal"]) await q(`DELETE FROM cpt_${table} WHERE compte=?`, [id]);
  await q("DELETE FROM cpt_comptes WHERE id=?", [id]);
}

/** @param {string} id Tout ce que la base garde sur la personne, sauf les empreintes de ses secrets. */
export async function exporter(id) {
  const c = await lireCompte(id);
  const date = (/** @type {any} */ s) => (Number(s) ? new Date(Number(s) * 1000).toISOString() : null);
  const table = async (/** @type {string} */ nom, /** @type {string} */ colonnes) =>
    (await q(`SELECT ${colonnes} FROM cpt_${nom} WHERE compte=?`, [id])).map((l) =>
      Object.fromEntries(Object.entries(l).map(([k, v]) => [k, /(^le$|_le$|^debut$|^fin$)/.test(k) ? date(v) : v])));
  return {
    compte: { nom: c.nom, courriel: c.courriel, origine: c.origine, cree_le: date(c.cree_le), verifie_le: date(c.verifie_le), google_relie: Boolean(c.google) },
    droits: await table("droits", "palier,debut,fin,places,source,reference,cree_le,revoque_le,motif"),
    ordinateurs: await table("postes", "nom,machine,version,cree_le,vu_le,libere_le"),
    licences: await table("licences", "serie,machine,emise_le,expire_le"),
    sessions: await table("sessions", "cree_le,expire_le"),
    journal: await table("journal", "le,action,detail"),
  };
}
