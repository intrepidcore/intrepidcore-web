/**
 * CA5 : les montants (tableau 4) et le contenu (tableau 5) du cahier IC-LCPI-CDC-ACTIVATION v0.2,
 * comparés à src/lib/tarifs.ts, la source que lisent la page des offres et le serveur.
 * Les tableaux attendus sont copiés du cahier, volontairement séparés de tarifs.ts.
 * Les écarts connus (point ouvert 14) sont listés et figés : un changement de tarifs.ts les fait réapparaître ici.
 */
import { describe, expect, it } from "vitest";
import { ETABLISSEMENT, INVARIANTS, MATRICE, OFFRES, PUBLIE } from "@/lib/tarifs";

const MONTANTS = {
  starter: { annuel: 0, mensuel: 0, euro: 0 },
  etudiant: { annuel: 45000, mensuel: 3750, euro: 69 },
  pro: { annuel: 180000, mensuel: 18000, euro: 275 },
  max: { annuel: 300000, mensuel: 30000, euro: 458 },
} as const;

describe("tableau 4 : montants", () => {
  for (const [id, m] of Object.entries(MONTANTS)) {
    it(`${id}`, () => {
      const o = OFFRES.find((x) => x.id === id)!;
      expect(o.annuel).toBe(m.annuel);
      expect(o.mensuel).toBe(m.mensuel);
      if (m.euro) expect(o.euroAnnuel).toBe(m.euro);
    });
  }
  it("le mensuel de Pro et Max vaut le douzième de l'annuel majoré de 20 %, celui d'Étudiant sans majoration", () => {
    const m = (id: string) => OFFRES.find((o) => o.id === id)!;
    expect(m("pro").mensuel).toBe((m("pro").annuel! / 12) * 1.2);
    expect(m("max").mensuel).toBe((m("max").annuel! / 12) * 1.2);
    expect(m("etudiant").mensuel).toBe(m("etudiant").annuel! / 12);
  });
  it("Max se vend par poste", () => expect(OFFRES.find((o) => o.id === "max")!.parPoste).toBe(true));
});

// Valeurs dans l'ordre Starter, Étudiant, Pro, Max. « illimité » s'écrit « Sans limite » dans tarifs.ts.
const T5: [string, (string | boolean)[]][] = [
  ["Réseau AEP, nœuds", ["50", "150", "Sans limite", "Sans limite"]],
  ["Structure, barres", ["100", "400", "Sans limite", "Sans limite"]],
  ["Assainissement, bassins", ["15", "50", "Sans limite", "Sans limite"]],
  ["Plans normatifs DXF et SVG, export GeoPackage", [false, true, true, true]],
  ["Cahier de plans d'exécution", [false, false, true, true]],
  ["Interopérabilité BIM, IFC et SAF", [false, false, false, true]],
  ["Scénarios, variantes, phasage", [false, true, true, true]],
  ["Optimisation multiobjectif NSGA-II", [false, true, true, true]],
  ["Incertitude, Monte-Carlo, Pareto, décision multicritère", [false, false, false, true]],
  ["Circuit de revue et d'approbation à plusieurs acteurs", [false, false, false, true]],
  ["Chaîne de preuve APD, EXE, As-Built", [false, false, false, true]],
  ["Lecture des packs signés de tiers", [false, false, false, true]],
  ["Support", ["Communauté", "Communauté", "Courriel sous 5 jours", "Sous 48 heures"]],
];

describe("tableau 5 : contenu des offres (quatre premières colonnes)", () => {
  const lignes = MATRICE.flatMap((f) => f.lignes);
  it("toutes les lignes de variation du cahier existent, avec les mêmes valeurs", () => {
    for (const [libelle, valeurs] of T5) {
      const l = lignes.find((x) => x.libelle === libelle);
      expect(l, libelle).toBeDefined();
      expect(l!.valeurs, libelle).toEqual(valeurs);
    }
  });
  it("tarifs.ts n'ajoute aucune ligne absente du cahier", () => {
    expect(lignes.map((l) => l.libelle).sort()).toEqual(T5.map(([l]) => l).sort());
  });
  it("les invariants du cahier figurent dans tarifs.ts (mots-clés)", () => {
    const texte = INVARIANTS.join(" | ");
    for (const mot of ["Modules AEP", "ICES", "Ouverture et vérification", "quatre profils", "méthodes qualifiées", "Usage commercial", "EPANET et SWMM", "PDF, CSV, JSON et XLSX"])
      expect(texte).toContain(mot);
  });
});

describe("écarts connus entre le cahier et tarifs.ts (à lister au CTO, tarifs.ts n'est pas corrigé)", () => {
  it("colonne Établissement absente : montant non publié, plan non vendu", () => {
    expect(ETABLISSEMENT.montant).toBeNull();
    expect(PUBLIE.etablissement).toBe(false);
  });
  it("libellés différents du cahier", () => {
    expect(INVARIANTS).toContain("Ouverture et vérification d'un dossier scellé, sans plafond"); // cahier : « MissionBundle »
    const l = MATRICE.flatMap((f) => f.lignes).map((x) => x.libelle);
    expect(l).toContain("Cahier de plans d'exécution"); // cahier : « …, paper space normatif »
    expect(l).toContain("Circuit de revue et d'approbation à plusieurs acteurs"); // cahier : « multi-acteurs »
  });
  it("Starter : pas de prix en euros, texte « Pour qui » plus court que le cahier", () => {
    const s = OFFRES.find((o) => o.id === "starter")!;
    expect(s.euroAnnuel).toBeUndefined();
    expect(s.pour).not.toContain("pirater");
  });
});
