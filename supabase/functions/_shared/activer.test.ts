import { describe, expect, it } from "vitest";
import { traiterActivation, type Deps } from "./activer.ts";
import { SCHEMA_CERTIFICAT, signer, verifierChaine, type Certificat, type Licence, type Tarifs } from "./licence.ts";
import tarifs from "./tarifs.gen.json" with { type: "json" };

const b64 = (b: ArrayBuffer) => Buffer.from(b).toString("base64");
const MACHINE = "00112233445566778899aabbccddeeff";
const CLE = "7KQM-3XPV-9HTA-W4RD";

async function monter(reponse: unknown, erreur: string | null = null) {
  const racine = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const em = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const now = Math.floor(Date.now() / 1000);
  const certificat = await signer<Certificat>({ schema: SCHEMA_CERTIFICAT, certificat_id: "c-1", cle_emission_id: "em-1", cle_emission: Buffer.from(await crypto.subtle.exportKey("raw", em.publicKey)).toString("hex"), valide_du: now - 5, valide_au: now + 90 * 86400 }, "r", racine.privateKey);
  const appels: { nom: string; params: Record<string, unknown> }[] = [];
  const deps: Deps = {
    rpc: async (nom, params) => { appels.push({ nom, params }); return { data: reponse, error: erreur ? { message: erreur } : null }; },
    hmacSecret: "s".repeat(40), emetteur: { keyId: "em-1", cle: em.privateKey }, certificat, tarifs: tarifs as unknown as Tarifs,
  };
  return { deps, appels, racinePub: b64(await crypto.subtle.exportKey("raw", racine.publicKey)), now };
}
const corps = { cle: CLE, code_machine: MACHINE, version: "0.1.0" };
const ok = (offre: string) => ({ etat: "ok", cle_id: "c", compte_id: "u", poste_id: "p", offre, periode: "annuel", numero_copie: 1, emise_le: new Date().toISOString(), valide_jusqu_au: new Date(Date.now() + 60 * 864e5).toISOString(), fin_grace: new Date(Date.now() + 90 * 864e5).toISOString(), prenom: "Anne", nom: "Alpha", courriel: "a@x.test" });

describe("contrat de l'API d'activation (section 8)", () => {
  it.each([
    [{ etat: "inconnue" }, 404, "inconnue"],
    [{ etat: "expiree" }, 410, "expiree"],
    [{ etat: "abonnement_termine" }, 402, "abonnement_termine"],
    [{ etat: "trop_d_essais", reessayer_apres: "2026-12-20T10:00:00Z" }, 429, "trop_d_essais"],
  ])("réponse de la base %j → %i", async (r, status, erreur) => {
    const { deps } = await monter(r);
    const res = await traiterActivation(corps, "1.2.3.4", deps);
    expect(res.status).toBe(status);
    expect(res.body.erreur).toBe(erreur);
  });
  it("409 : autre poste, avec le numéro de demande", async () => {
    const { deps } = await monter({ etat: "autre_poste", demande: "d-1" });
    expect(await traiterActivation(corps, "1.2.3.4", deps)).toEqual({ status: 409, body: { etat: "autre_poste", demande: "d-1" } });
  });
  it("200 : licence et certificat, chaîne vérifiable jusqu'à la racine", async () => {
    const { deps, racinePub, now } = await monter(ok("pro"));
    const res = await traiterActivation(corps, "1.2.3.4", deps);
    expect(res.status).toBe(200);
    const { droit: licence, certificat } = res.body as { droit: Licence; certificat: Certificat };
    expect(await verifierChaine(licence, certificat, racinePub, "r")).toBe("ok");
    expect(licence.machine).toBe(MACHINE);
    expect(licence.tier).toBe("pro");
  });
  it("400 : clé mal formée, code machine ou version invalides, champ en trop, corps absurde — sans appel à la base", async () => {
    const { deps, appels } = await monter({ etat: "ok" });
    const mauvais: unknown[] = [
      { ...corps, cle: "7KQM-3XPV-9HTA" }, { ...corps, cle: "0KQM-3XPV-9HTA-W4RD" }, { ...corps, code_machine: "zz" }, { ...corps, code_machine: MACHINE + "00" },
      { ...corps, version: "1.0" }, { ...corps, version: "<script>" }, { ...corps, email: "a@x.test" }, { cle: CLE, code_machine: MACHINE },
      { ...corps, cle: 12 }, null, [], "texte", 7,
    ];
    for (const m of mauvais) expect((await traiterActivation(m, "1.2.3.4", deps)).status, JSON.stringify(m)).toBe(400);
    expect(appels).toHaveLength(0);
  });
  it("500 sans détail interne si la base échoue", async () => {
    const { deps } = await monter(null, "relation \"public.cles\" secret detail");
    const res = await traiterActivation(corps, "1.2.3.4", deps);
    expect(res).toEqual({ status: 500, body: { erreur: "serveur" } });
  });
});

describe("CA11 côté serveur : ce que la base reçoit", () => {
  it("jamais la clé, le code machine ni l'adresse IP en clair ; une clé tolérante donne la même empreinte", async () => {
    const a = await monter({ etat: "inconnue" });
    await traiterActivation(corps, "203.0.113.9", a.deps);
    await traiterActivation({ ...corps, cle: " 7kqm 3xpv 9hta w4rd " }, "203.0.113.9", a.deps);
    const [p1, p2] = a.appels.map((x) => x.params);
    expect(p1.p_empreinte).toMatch(/^[0-9a-f]{64}$/);
    expect(p1.p_empreinte).toBe(p2.p_empreinte);
    const tout = JSON.stringify(a.appels);
    for (const secret of ["7KQM", "W4RD", MACHINE, "203.0.113.9"]) expect(tout.toLowerCase()).not.toContain(secret.toLowerCase());
  });
});
