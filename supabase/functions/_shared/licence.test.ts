import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { sha3_256 } from "@noble/hashes/sha3.js";
import { SCHEMA_CERTIFICAT, canonique, construireLicence, empreinteCanonique, limitesDe, signer, verifierChaine, verifierSignature, type Certificat, type Licence, type Tarifs } from "./licence.ts";
import tarifs from "./tarifs.gen.json" with { type: "json" };

const b64 = (b: ArrayBuffer) => Buffer.from(b).toString("base64");
async function paire() {
  const k = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  return { priv: k.privateKey, pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)) };
}

describe("forme canonique et empreinte", () => {
  it("trie les clés récursivement, conserve l'ordre des tableaux, sans espace", () => {
    expect(canonique({ b: 1, a: { z: [3, 1], y: "é" } })).toBe('{"a":{"y":"é","z":[3,1]},"b":1}');
  });
  it("SHA3-256 identique à celui de Node (ce que calcule le noyau Rust, sha3::Sha3_256)", () => {
    const o = { a: 1, b: "x" };
    expect(Buffer.from(empreinteCanonique(o)).toString("hex")).toBe(createHash("sha3-256").update('{"a":1,"b":"x"}').digest("hex"));
    expect(Buffer.from(sha3_256(new Uint8Array()))).toEqual(createHash("sha3-256").update("").digest());
  });
  it("l'empreinte ignore le champ proof", () => {
    expect(empreinteCanonique({ a: 1, proof: { x: 1 } })).toEqual(empreinteCanonique({ a: 1 }));
  });
  it("vecteur de référence à reproduire côté Rust (jalon A4)", () => {
    const obj = { schema: "lcpi.licence.v2", grant_id: "g-1", issued_at: 1766275200, limits: { max_aep_nodes: 50, max_drainage_nodes: null }, machine: "00112233445566778899aabbccddeeff", tier: "starter" };
    expect(canonique(obj)).toBe('{"grant_id":"g-1","issued_at":1766275200,"limits":{"max_aep_nodes":50,"max_drainage_nodes":null},"machine":"00112233445566778899aabbccddeeff","schema":"lcpi.licence.v2","tier":"starter"}');
    expect(Buffer.from(empreinteCanonique(obj)).toString("hex")).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("chaîne racine → certificat → licence", () => {
  const T = tarifs as unknown as Tarifs;
  async function monter(offre: "starter" | "etudiant" | "pro" | "max", validiteJours = 60, certJours = 90) {
    const racine = await paire(), emission = await paire();
    const now = Math.floor(Date.now() / 1000);
    const cert = await signer<Certificat>({ schema: SCHEMA_CERTIFICAT, key_id: "em-1", public_key: emission.pub, issuer: "racine-1", not_before: now - 10, expires_at: now + certJours * 86400 }, "racine-1", racine.priv);
    const iso = (s: number) => new Date(s * 1000).toISOString();
    const lic = await construireLicence(
      { cle_id: "c", compte_id: "u1", poste_id: "p1", offre, numero_copie: 3, emise_le: iso(now), valide_jusqu_au: iso(now + validiteJours * 86400), fin_grace: iso(now + (validiteJours + 30) * 86400), prenom: "Anne", nom: "Alpha", courriel: "a@x.test" },
      "00112233445566778899aabbccddeeff", T, { keyId: "em-1", cle: emission.priv },
    );
    return { racine, emission, cert, lic, now };
  }
  it("une licence bien formée est acceptée, avec ses limites et sa machine", async () => {
    const { racine, cert, lic, now } = await monter("pro");
    expect(await verifierChaine(lic, cert, racine.pub, now)).toBe("ok");
    expect(lic.machine).toBe("00112233445566778899aabbccddeeff");
    expect(lic.copy_serial).toBe(3);
    expect(lic.grace_days).toBe(30);
    expect(lic.limits).toEqual({ max_aep_nodes: null, max_drainage_nodes: null, max_struct_elements: null });
  });
  it("toute modification de la licence casse la signature", async () => {
    const { racine, cert, lic, now } = await monter("starter");
    for (const f of [(l: Licence) => { l.tier = "max"; }, (l: Licence) => { l.machine = "f".repeat(32); }, (l: Licence) => { l.expires_at += 1; }, (l: Licence) => { l.limits.max_aep_nodes = null; }]) {
      const copie = structuredClone(lic); f(copie);
      expect(await verifierChaine(copie, cert, racine.pub, now)).toBe("licence_signature");
    }
  });
  it("un certificat signé par une autre racine est refusé", async () => {
    const { cert, lic, now } = await monter("pro");
    expect(await verifierChaine(lic, cert, (await paire()).pub, now)).toBe("certificat_signature");
  });
  it("un certificat expiré est refusé, et une licence ne dépasse jamais son certificat (A1-7)", async () => {
    const { racine, cert, lic, now } = await monter("pro");
    expect(await verifierChaine(lic, cert, racine.pub, now + 91 * 86400)).toBe("certificat_expire");
    const long = await monter("pro", 80, 30);
    expect(await verifierChaine(long.lic, long.cert, long.racine.pub, long.now)).toBe("licence_depasse_certificat");
  });
  it("une signature mal encodée est refusée sans exception", async () => {
    const { emission, lic } = await monter("pro");
    expect(await verifierSignature({ ...lic, proof: { ...lic.proof, signature: "pas-du-base64!!" } }, emission.pub)).toBe(false);
  });
  it("les limites de chaque offre viennent de tarifs.ts (tableau 5)", () => {
    expect(limitesDe(T, "starter")).toEqual({ max_aep_nodes: 50, max_drainage_nodes: 15, max_struct_elements: 100 });
    expect(limitesDe(T, "etudiant")).toEqual({ max_aep_nodes: 150, max_drainage_nodes: 50, max_struct_elements: 400 });
    expect(limitesDe(T, "pro")).toEqual({ max_aep_nodes: null, max_drainage_nodes: null, max_struct_elements: null });
    expect(limitesDe(T, "max")).toEqual({ max_aep_nodes: null, max_drainage_nodes: null, max_struct_elements: null });
    expect(() => limitesDe(T, "etablissement")).toThrow();
  });
});
