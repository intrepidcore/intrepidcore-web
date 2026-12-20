import { describe, expect, it } from "vitest";
import { reflet } from "../../../scripts/generer-tarifs-serveur.mjs";
import gen from "./tarifs.gen.json" with { type: "json" };

describe("reflet de tarifs.ts pour les Edge Functions", () => {
  it("est identique à src/lib/tarifs.ts (sinon : node scripts/generer-tarifs-serveur.mjs)", async () => {
    expect(gen).toEqual(await reflet());
  });
});
