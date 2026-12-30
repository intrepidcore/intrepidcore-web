import { createHash, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import matrice from "./matrice.json" with { type: "json" };

/**
 * Clé publique racine embarquée dans LCPI (cérémonie du 16 décembre 2026). Elle n'est pas secrète.
 * Une racine d'essai n'est lue que sur la base locale.
 */
export const RACINE = { id: "ic-racine-2026", publique: (process.env.COMPTES_BASE_LOCALE && process.env.COMPTES_RACINE_ESSAI) || "af85b8f62cd72c1afb059621631360cd6edef431f60ca8a1baa7b8cb15d86655" };
export const A_VIE = 253_402_300_799;
export const JOUR = 86_400;
/** Date en toutes lettres : « 1er janvier 2027 ». @param {number | string} s secondes */
export const jour = (s) => new Date(Number(s) * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/^1 /, "1er ");
const GRACE_JOURS = 30;

/** @param {any} v JSON aux clés triées, comme le noyau de LCPI. Les licences ne portent que des textes et des entiers. */
export function canonique(v) {
  if (Array.isArray(v)) return `[${v.map(canonique).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v).sort().map((/** @type {string} */ k) => `${JSON.stringify(k)}:${canonique(v[k])}`).join(",")}}`;
  }
  if (typeof v === "number" && !Number.isSafeInteger(v)) throw new Error("Une licence ne porte que des entiers.");
  return JSON.stringify(v);
}

/** @param {any} objet Empreinte de l'objet privé de sa signature. */
function empreinteSansPreuve(objet) {
  const copie = { ...objet };
  delete copie.proof;
  return createHash("sha3-256").update(canonique(copie), "utf8").digest();
}

const DER_PRIVE = Buffer.from("302e020100300506032b657004220420", "hex");
const DER_PUBLIC = Buffer.from("302a300506032b6570032100", "hex");
export const clePrivee = (/** @type {Buffer} */ graine) => createPrivateKey({ key: Buffer.concat([DER_PRIVE, graine]), format: "der", type: "pkcs8" });
const clePublique = (/** @type {string} */ hex) => createPublicKey({ key: Buffer.concat([DER_PUBLIC, Buffer.from(hex, "hex")]), format: "der", type: "spki" });
export const publiqueDe = (/** @type {Buffer} */ graine) =>
  createPublicKey(clePrivee(graine)).export({ format: "der", type: "spki" }).subarray(-32).toString("hex");

/** @param {any} objet @param {import("node:crypto").KeyObject} cle @param {string} id */
export const signer = (objet, cle, id) => ({
  ...objet,
  proof: { alg: "Ed25519", key_id: id, signature: sign(null, empreinteSansPreuve(objet), cle).toString("base64") },
});

/** @param {any} objet @param {string} publique */
export function authentique(objet, publique) {
  try {
    return objet.proof.alg === "Ed25519" && verify(null, empreinteSansPreuve(objet), clePublique(publique), Buffer.from(objet.proof.signature, "base64"));
  } catch {
    return false;
  }
}

export const PALIERS = /** @type {Record<string, string>} */ ({
  starter: "Starter", etudiant: "Étudiant", etablissement: "Établissement", pro: "Pro", max: "Max", beta: "Bêta-testeur", evaluation: "Évaluation",
});
export const palier = (/** @type {string} */ id) => matrice.paliers.find((p) => p.palier === id);

/**
 * Fichier de licence signé, au schéma lu par LCPI. Avec une machine, il ne vaut que sur elle.
 * @param {{serie: number, palier: string, debut: number, expire: number, maintenant: number, machine: string,
 *   titulaire: {id: string, nom: string, courriel: string}}} d
 * @param {{id: string, cle: import("node:crypto").KeyObject, certificat: any}} emission
 */
export function etablir(d, emission) {
  const regle = palier(d.palier);
  if (!regle) throw new Error(`Palier inconnu : ${d.palier}`);
  /** @type {any} */
  const droit = {
    schema: "lcpi.licence.v1",
    grant_id: `LCS-${String(d.serie).padStart(6, "0")}`,
    serie: d.serie,
    matrice_version: matrice.version,
    issuer: "IntrepidCore",
    issued_at: d.maintenant,
    not_before: d.debut,
    expires_at: d.expire,
    grace_days: GRACE_JOURS,
    tier: d.palier,
    subject: { kind: "seat", holder_id: d.titulaire.id, holder_name: d.titulaire.nom, holder_email: d.titulaire.courriel },
    capabilities: regle.capacites,
    limits: regle.plafonds,
  };
  if (d.machine) droit.machine = d.machine;
  return { droit: signer(droit, emission.cle, emission.id), certificat: emission.certificat };
}
