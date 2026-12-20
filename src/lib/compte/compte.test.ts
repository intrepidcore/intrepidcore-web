import { describe, expect, it } from "vitest";
import { PAYS } from "./pays";
import { normaliserTelephone } from "./telephone";
import { motDePasseDivulgue, verifierMotDePasse } from "./motdepasse";
import { CommandeInvalide, montantCommande } from "./offres";
import { suivantSur } from "./redirection";

describe("pays", () => {
  it("tous les pays, Togo en tête, indicatif valide, aucun doublon", () => {
    expect(PAYS[0]).toMatchObject({ code: "TG", indicatif: "+228" });
    expect(PAYS.length).toBeGreaterThanOrEqual(240);
    expect(new Set(PAYS.map((p) => p.code)).size).toBe(PAYS.length);
    for (const p of PAYS) expect(p.indicatif).toMatch(/^\+[1-9][0-9]{0,3}$/);
    expect(PAYS.find((p) => p.code === "FR")!.nom).toBe("France");
  });
});

describe("téléphone E.164", () => {
  it("compose l'indicatif et le numéro national", () => {
    expect(normaliserTelephone("+228", "90 12 34 56")).toBe("+22890123456");
    expect(normaliserTelephone("228", "090-12-34-56")).toBe("+22890123456");
  });
  it("refuse les valeurs invalides", () => {
    expect(normaliserTelephone("+228", "12")).toBeNull();
    expect(normaliserTelephone("+228", "abc")).toBeNull();
    expect(normaliserTelephone("+0", "90123456")).toBeNull();
    expect(normaliserTelephone("+228", "9".repeat(20))).toBeNull();
  });
});

describe("mot de passe (CA3)", () => {
  it("refuse un mot de passe trop court ou différent de sa confirmation", () => {
    expect(verifierMotDePasse("court", "court")).toMatch(/au moins 10/);
    expect(verifierMotDePasse("assez-long-1", "autre-chose-1")).toMatch(/pas identiques/);
    expect(verifierMotDePasse("assez-long-1", "assez-long-1")).toBeNull();
  });
  it("détecte un mot de passe divulgué sans envoyer plus de cinq caractères d'empreinte", async () => {
    let appelee = "";
    // SHA-1 de « password » = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8
    const f = (async (url: string) => {
      appelee = url;
      return new Response("1E4C9B93F3F0682250B6CF8331B7EE68FD8:9545824\nAAAA:1");
    }) as unknown as typeof fetch;
    expect(await motDePasseDivulgue("password", f)).toBe(true);
    expect(appelee.endsWith("/range/5BAA6")).toBe(true);
    const g = (async () => new Response("0000000000000000000000000000000000A:3")) as unknown as typeof fetch;
    expect(await motDePasseDivulgue("password", g)).toBe(false);
    const h = (async () => { throw new Error("réseau"); }) as unknown as typeof fetch;
    expect(await motDePasseDivulgue("password", h)).toBe(false);
  });
});

describe("montant d'une commande calculé côté serveur", () => {
  it("offres à un poste", () => {
    expect(montantCommande("pro", "annuel", 1).montant).toBe(180000);
    expect(montantCommande("pro", "mensuel", 1).montant).toBe(18000);
    expect(montantCommande("etudiant", "annuel", 1).montant).toBe(45000);
    expect(montantCommande("starter", "annuel", 1).montant).toBe(0);
  });
  it("Max : montant multiplié par le nombre de postes, trois au moins", () => {
    expect(montantCommande("max", "annuel", 3).montant).toBe(900000);
    expect(montantCommande("max", "mensuel", 5).montant).toBe(150000);
    expect(() => montantCommande("max", "annuel", 2)).toThrow(CommandeInvalide);
  });
  it("refuse tout le reste", () => {
    expect(() => montantCommande("pro", "annuel", 2)).toThrow(CommandeInvalide);
    expect(() => montantCommande("etablissement", "annuel", 1)).toThrow(CommandeInvalide);
    expect(() => montantCommande("pro", "trimestriel", 1)).toThrow(CommandeInvalide);
    expect(() => montantCommande("max", "annuel", 3.5)).toThrow(CommandeInvalide);
  });
});

describe("redirection", () => {
  it("n'accepte que des chemins du compte", () => {
    expect(suivantSur("/compte/offres")).toBe("/compte/offres");
    expect(suivantSur("https://pirate.example")).toBe("/compte/offres");
    expect(suivantSur("//pirate.example")).toBe("/compte/offres");
    expect(suivantSur("/compte/../admin")).toBe("/compte/offres");
  });
});
