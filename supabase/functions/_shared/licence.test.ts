import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { sha3_256 } from "@noble/hashes/sha3.js";
import { MATRICE_VERSION, SCHEMA_CERTIFICAT, canonique, construireLicence, empreinteCanonique, limitesDe, signer, verifierChaine, verifierSignature, type Certificat, type Licence, type Tarifs } from "./licence.ts";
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
    const cert = await signer<Certificat>({ schema: SCHEMA_CERTIFICAT, certificat_id: "c-1", cle_emission_id: "em-1", cle_emission: Buffer.from(emission.pub, "base64").toString("hex"), valide_du: now - 10, valide_au: now + certJours * 86400 }, "racine-1", racine.priv);
    const iso = (s: number) => new Date(s * 1000).toISOString();
    const lic = await construireLicence(
      { cle_id: "c", compte_id: "u1", poste_id: "p1", offre, numero_copie: 3, emise_le: iso(now), valide_jusqu_au: iso(now + validiteJours * 86400), fin_grace: iso(now + (validiteJours + 30) * 86400), prenom: "Anne", nom: "Alpha", courriel: "a@x.test" },
      "00112233445566778899aabbccddeeff", T, { keyId: "em-1", cle: emission.priv },
    );
    return { racine, emission, cert, lic, now };
  }
  it("une licence bien formée est acceptée, avec ses limites et sa machine", async () => {
    const { racine, cert, lic, now } = await monter("pro");
    expect(await verifierChaine(lic, cert, racine.pub, "racine-1")).toBe("ok");
    expect(lic.machine).toBe("00112233445566778899aabbccddeeff");
    expect(lic.serie).toBe(3);
    expect(lic.matrice_version).toBe(MATRICE_VERSION);
    expect(lic.grace_days).toBe(30);
    expect(lic.limits).toEqual({}); // illimité : plafonds OMIS (le noyau Rust re-sérialise sans les None)
  });
  it("toute modification de la licence casse la signature", async () => {
    const { racine, cert, lic, now } = await monter("starter");
    for (const f of [(l: Licence) => { l.tier = "max"; }, (l: Licence) => { l.machine = "f".repeat(32); }, (l: Licence) => { l.expires_at += 1; }, (l: Licence) => { l.limits.noeuds_aep = 9999; }]) {
      const copie = structuredClone(lic); f(copie);
      expect(await verifierChaine(copie, cert, racine.pub, "racine-1")).toBe("licence_signature");
    }
  });
  it("un certificat signé par une autre racine est refusé", async () => {
    const { cert, lic, now } = await monter("pro");
    expect(await verifierChaine(lic, cert, (await paire()).pub, "racine-1")).toBe("certificat_signature");
  });
  it("une licence émise hors de la période du certificat est refusée ; une autre racine nommée aussi", async () => {
    const { racine, cert, lic } = await monter("pro");
    expect(await verifierChaine({ ...lic, issued_at: cert.valide_au + 1 }, cert, racine.pub, "racine-1")).toBe("licence_signature");
    expect(await verifierChaine(lic, cert, racine.pub, "autre-racine")).toBe("racine_inconnue");
  });
  it("une signature mal encodée est refusée sans exception", async () => {
    const { emission, lic } = await monter("pro");
    expect(await verifierSignature({ ...lic, proof: { ...lic.proof, signature: "pas-du-base64!!" } }, emission.pub)).toBe(false);
  });
  it("les limites de chaque offre viennent de tarifs.ts (tableau 5)", () => {
    expect(limitesDe(T, "starter")).toEqual({ noeuds_aep: 50, bassins_assainissement: 15, barres_structure: 100 });
    expect(limitesDe(T, "etudiant")).toEqual({ noeuds_aep: 150, bassins_assainissement: 50, barres_structure: 400 });
    expect(limitesDe(T, "pro")).toEqual({});
    expect(limitesDe(T, "max")).toEqual({});
    expect(() => limitesDe(T, "etablissement")).toThrow();
  });
});
