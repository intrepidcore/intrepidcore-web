import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { maintenant, q, Refus } from "./base.mjs";
import { authentique, clePrivee, publiqueDe, RACINE } from "./licence.mjs";

/**
 * Clé d'émission du serveur. Elle naît ici, chiffrée par le secret COMPTES_COFFRE, et n'en sort jamais.
 * Seule sa partie publique part à la cérémonie, où la clé racine, hors ligne, la certifie.
 */
function secret(/** @type {string} */ usage) {
  const brut = Buffer.from(process.env.COMPTES_COFFRE?.trim() ?? "", "base64");
  if (brut.length < 32) throw new Refus("service_ferme", "L'activation des licences n'est pas encore ouverte.", 503);
  return Buffer.from(hkdfSync("sha256", brut, "intrepidcore-comptes", usage, 32));
}
export const coffrePret = () => Buffer.from(process.env.COMPTES_COFFRE?.trim() ?? "", "base64").length >= 32;
export const secretCodes = () => secret("codes d'activation");

/** @param {Buffer} clair @param {string} id */
function chiffrer(clair, id) {
  const nonce = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", secret("clé d'émission"), nonce).setAAD(Buffer.from(id));
  return Buffer.concat([nonce, c.update(clair), c.final(), c.getAuthTag()]).toString("base64");
}
/** @param {string} texte @param {string} id */
function dechiffrer(texte, id) {
  const o = Buffer.from(texte, "base64");
  const d = createDecipheriv("aes-256-gcm", secret("clé d'émission"), o.subarray(0, 12)).setAAD(Buffer.from(id));
  d.setAuthTag(o.subarray(-16));
  return Buffer.concat([d.update(o.subarray(12, -16)), d.final()]);
}

const derniere = async () => (await q("SELECT * FROM cpt_cles ORDER BY cree_le DESC, id DESC LIMIT 1"))[0];

/** État de la clé, pour la page d'administration. */
export async function etatCle() {
  const cle = await derniere();
  if (!cle) return { etape: "absente" };
  if (!cle.certificat) return { etape: "a_certifier", id: cle.id, publique: cle.publique };
  const certificat = JSON.parse(cle.certificat);
  return { etape: certificat.valide_au > maintenant() ? "prete" : "echue", id: cle.id, publique: cle.publique, du: certificat.valide_du, au: certificat.valide_au };
}

/** Crée la clé si aucune n'attend déjà son certificat. */
export async function creerCle() {
  const cle = await derniere();
  if (cle && !cle.certificat) return cle.id;
  const id = `emission-serveur-${new Date().toISOString().slice(0, 10)}`;
  const graine = randomBytes(32);
  await q("INSERT INTO cpt_cles(id,publique,privee,cree_le) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING", [id, publiqueDe(graine), chiffrer(graine, id), maintenant()]);
  return id;
}

/** Fichier public lu par l'outil de la cérémonie : il n'a besoin que de l'identifiant et de la clé publique. */
export async function fichierPublic() {
  const cle = await derniere();
  if (!cle) throw new Refus("cle_absente", "Créez d'abord la clé du serveur.");
  return {
    schema: "lcpi.cle.v1", role: "emission", cle_id: cle.id, cle_publique: cle.publique,
    argon2_memoire_kio: 65536, argon2_passes: 3, sel: "", nonce: "", graine_chiffree: "",
  };
}

/** @param {string} texte Certificat rapporté de la cérémonie. */
export async function deposerCertificat(texte) {
  const cle = await derniere();
  if (!cle) throw new Refus("cle_absente", "Créez d'abord la clé du serveur.");
  let c;
  try {
    c = JSON.parse(texte.replace(/^\uFEFF/, ""));
  } catch {
    throw new Refus("certificat_illisible", "Ce fichier n'est pas un certificat lisible.");
  }
  if (c?.schema !== "lcpi.certificat.v1" || c?.proof?.key_id !== RACINE.id || !authentique(c, RACINE.publique)) {
    throw new Refus("certificat_refuse", "Ce certificat n'est pas signé par la clé racine connue de LCPI.");
  }
  if (c.cle_emission !== cle.publique || c.cle_emission_id !== cle.id) throw new Refus("certificat_autre", "Ce certificat concerne une autre clé que celle du serveur.");
  if (c.valide_au <= maintenant()) throw new Refus("certificat_echu", "Ce certificat est déjà échu.");
  await q("UPDATE cpt_cles SET certificat=? WHERE id=?", [JSON.stringify(c), cle.id]);
}

/** Clé certifiée et en période de validité : la seule qui signe. */
export async function emission() {
  const t = maintenant();
  for (const cle of await q("SELECT * FROM cpt_cles WHERE certificat<>'' ORDER BY cree_le DESC LIMIT 3")) {
    const certificat = JSON.parse(cle.certificat);
    if (certificat.valide_du <= t && t <= certificat.valide_au) return { id: cle.id, cle: clePrivee(dechiffrer(cle.privee, cle.id)), certificat };
  }
  throw new Refus("service_ferme", "L'activation des licences n'est pas encore ouverte. Importez votre fichier de licence, ou réessayez plus tard.", 503);
}
