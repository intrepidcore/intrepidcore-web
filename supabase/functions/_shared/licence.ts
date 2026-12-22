// Licence signée (lcpi.licence.v1) et certificat de la clé d'émission (lcpi.certificat.v1), au format EXACT du noyau
// LCPI (crates/lcpi-licence : Grant, Certificat, Licence) : empreinte SHA3-256 de la forme canonique privée de son champ
// « proof », signée en Ed25519. Le champ « machine » lie la copie au poste. Un plafond absent (illimité) est OMIS, pas
// mis à null : le noyau Rust re-sérialise sans les `None`, et la signature ne se vérifierait plus.
import { sha3_256 } from "@noble/hashes/sha3.js";

export const SCHEMA_LICENCE = "lcpi.licence.v1";
/** Version de la matrice commerciale du noyau (crates/lcpi-licence/src/matrice.json) avec laquelle on émet. */
export const MATRICE_VERSION = 2;
export const SCHEMA_CERTIFICAT = "lcpi.certificat.v1";

export type Limites = { noeuds_aep?: number; barres_structure?: number; bassins_assainissement?: number };
export type Preuve = { alg: "Ed25519"; key_id: string; signature: string };
export type Licence = {
  schema: string; grant_id: string; serie: number; matrice_version: number; issuer: string;
  issued_at: number; not_before: number; expires_at: number; grace_days: number;
  tier: "starter" | "etudiant" | "pro" | "max";
  subject: { kind: "seat"; holder_id: string; holder_name: string; holder_email: string };
  capabilities: string[]; limits: Limites;
  machine: string;
  proof: Preuve;
};
export type Certificat = {
  schema: string; certificat_id: string; cle_emission_id: string; cle_emission: string; valide_du: number; valide_au: number; proof: Preuve;
};
/** Fichier remis à LCPI : `{ droit, certificat }`. */
export type Fichier = { droit: Licence; certificat: Certificat };

/** Forme canonique : clés triées récursivement, JSON compact (même sortie que serde_json côté Rust pour des chaînes ASCII et des entiers). */
export function canonique(v: unknown): string {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canonique).join(",") + "]";
  const o = v as Record<string, unknown>;
  return "{" + Object.keys(o).sort().filter((k) => o[k] !== undefined).map((k) => JSON.stringify(k) + ":" + canonique(o[k])).join(",") + "}";
}

export function empreinteCanonique(objet: Record<string, unknown>): Uint8Array<ArrayBuffer> {
  const { proof: _p, ...sansPreuve } = objet;
  return sha3_256(new TextEncoder().encode(canonique(sansPreuve))) as Uint8Array<ArrayBuffer>;
}

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : b)));
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) as Uint8Array<ArrayBuffer>;

export async function importerClePrivee(pkcs8B64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("pkcs8", deB64(pkcs8B64), "Ed25519", false, ["sign"]);
}
export async function importerClePublique(rawB64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", deB64(rawB64), "Ed25519", false, ["verify"]);
}

export async function signer<T extends { proof?: Preuve }>(objet: Omit<T, "proof">, keyId: string, cle: CryptoKey): Promise<T> {
  const digest = empreinteCanonique(objet as Record<string, unknown>);
  const sig = await crypto.subtle.sign("Ed25519", cle, digest);
  return { ...objet, proof: { alg: "Ed25519", key_id: keyId, signature: b64(sig) } } as T;
}

export async function verifierSignature(objet: { proof: Preuve }, clePubliqueB64: string): Promise<boolean> {
  try {
    const digest = empreinteCanonique(objet as unknown as Record<string, unknown>);
    return await crypto.subtle.verify("Ed25519", await importerClePublique(clePubliqueB64), deB64(objet.proof.signature), digest);
  } catch {
    return false;
  }
}

export const hexVersB64 = (h: string) => btoa(String.fromCharCode(...Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16))));

/** Chaîne complète comme LCPI la vérifie : racine → certificat → licence (date d'émission dans la période du certificat). */
export async function verifierChaine(droit: Licence, certificat: Certificat, racinePubliqueB64: string, racineId: string) {
  if (certificat.schema !== SCHEMA_CERTIFICAT) return "certificat_inconnu";
  if (certificat.proof.key_id !== racineId) return "racine_inconnue";
  if (!(await verifierSignature(certificat, racinePubliqueB64))) return "certificat_signature";
  if (droit.schema !== SCHEMA_LICENCE) return "licence_inconnue";
  if (droit.proof.key_id !== certificat.cle_emission_id) return "cle_inconnue";
  if (!(await verifierSignature(droit, hexVersB64(certificat.cle_emission)))) return "licence_signature";
  if (droit.issued_at < certificat.valide_du || droit.issued_at > certificat.valide_au) return "certificat_echu";
  return "ok";
}

export type Tarifs = {
  offres: Record<string, { annuel: number | null; mensuel: number | null; parPoste: boolean }>;
  limites: Record<string, { aep: number | null; assainissement: number | null; structure: number | null }>;
};

export const limitesDe = (t: Tarifs, offre: string): Limites => {
  const l = t.limites[offre];
  if (!l) throw new Error("offre_inconnue");
  const o: Limites = {};
  if (l.aep !== null) o.noeuds_aep = l.aep;
  if (l.structure !== null) o.barres_structure = l.structure;
  if (l.assainissement !== null) o.bassins_assainissement = l.assainissement;
  return o;
};

export type ResultatActivation = {
  cle_id: string; compte_id: string; poste_id: string; offre: Licence["tier"]; numero_copie: number;
  emise_le: string; valide_jusqu_au: string; fin_grace: string; prenom: string; nom: string; courriel: string;
};

const sec = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);

export async function construireLicence(r: ResultatActivation, machine: string, tarifs: Tarifs, emetteur: { keyId: string; cle: CryptoKey }): Promise<Licence> {
  const sans: Omit<Licence, "proof"> = {
    schema: SCHEMA_LICENCE,
    grant_id: `${r.poste_id}-${r.numero_copie}`,
    serie: r.numero_copie,
    matrice_version: MATRICE_VERSION,
    issuer: "IntrepidCore",
    issued_at: sec(r.emise_le),
    not_before: sec(r.emise_le),
    expires_at: sec(r.valide_jusqu_au),
    grace_days: Math.round((sec(r.fin_grace) - sec(r.valide_jusqu_au)) / 86400),
    tier: r.offre,
    subject: { kind: "seat", holder_id: r.compte_id, holder_name: `${r.prenom} ${r.nom}`.trim(), holder_email: r.courriel },
    capabilities: [],
    limits: limitesDe(tarifs, r.offre),
    machine,
  };
  return signer<Licence>(sans, emetteur.keyId, emetteur.cle);
}
