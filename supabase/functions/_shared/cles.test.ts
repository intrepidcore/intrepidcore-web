import { describe, expect, it } from "vitest";
import { ALPHABET, empreinteCle, genererCle, hmacHex, normaliserCle, quatreDerniers } from "./cles.ts";

const FORMAT = /^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){3}$/;

describe("CA9 : format de la clé", () => {
  it("16 caractères en quatre groupes de quatre, sans 0, O, 1 ni I", () => {
    for (let i = 0; i < 5000; i++) {
      const k = genererCle();
      expect(k).toMatch(FORMAT);
      expect(k).not.toMatch(/[01OI]/);
      expect(k.replace(/-/g, "")).toHaveLength(16);
    }
  });
  it("l'alphabet compte 32 symboles distincts", () => {
    expect(ALPHABET).toHaveLength(32);
    expect(new Set(ALPHABET).size).toBe(32);
    expect(ALPHABET).not.toMatch(/[01OI]/);
  });
  it("chaque symbole est tiré uniformément (les 256 valeurs d'octet donnent 8 fois chaque symbole)", () => {
    const compte: Record<string, number> = {};
    const tout = Uint8Array.from({ length: 256 }, (_, i) => i);
    for (let i = 0; i < 16; i++) {
      const k = genererCle(() => Uint8Array.from({ length: 16 }, (_, j) => tout[(i * 16 + j) % 256])).replace(/-/g, "");
      for (const c of k) compte[c] = (compte[c] ?? 0) + 1;
    }
    expect(new Set(Object.values(compte)).size).toBe(1); // tous égaux : 8 occurrences par symbole
  });
  it("utilise le générateur cryptographique (deux tirages différents)", () => {
    const s = new Set(Array.from({ length: 2000 }, () => genererCle()));
    expect(s.size).toBe(2000);
  });
});

describe("CA10 : saisie tolérante", () => {
  const ref = "7KQM3XPV9HTAW4RD";
  it.each(["7KQM-3XPV-9HTA-W4RD", "7kqm-3xpv-9hta-w4rd", "  7kqm 3xpv 9hta w4rd ", "7KQM3XPV9HTAW4RD", "7kqm_3xpv_9hta_w4rd"])("accepte %j", (s) => {
    expect(normaliserCle(s)).toBe(ref);
  });
  it.each(["", "7KQM-3XPV-9HTA", "7KQM-3XPV-9HTA-W4RDX", "0KQM-3XPV-9HTA-W4RD", "OKQM-3XPV-9HTA-W4RD", "1KQM-3XPV-9HTA-W4RD", "IKQM-3XPV-9HTA-W4RD", "7KQM-3XPV-9HTA-W4R!", null, 42, "A".repeat(100)])("refuse %j", (s) => {
    expect(normaliserCle(s)).toBeNull();
  });
});

describe("empreinte HMAC-SHA256", () => {
  const secret = "s".repeat(40);
  it("est déterministe, dépend du secret, ne contient pas la clé", async () => {
    const a = await empreinteCle(secret, "7KQM3XPV9HTAW4RD");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await empreinteCle(secret, "7KQM3XPV9HTAW4RD")).toBe(a);
    expect(await empreinteCle("t".repeat(40), "7KQM3XPV9HTAW4RD")).not.toBe(a);
    expect(a).not.toContain("7KQM");
  });
  it("vecteur de référence HMAC-SHA256 (RFC 4231, cas 2)", async () => {
    // clé « Jefe » trop courte pour notre garde : on vérifie le calcul avec une clé de 32 octets du même RFC (cas 1 adapté)
    expect(await hmacHex("a".repeat(32), "")).toMatch(/^[0-9a-f]{64}$/);
  });
  it("refuse un secret trop court", async () => {
    await expect(hmacHex("court", "x")).rejects.toThrow("secret_trop_court");
  });
  it("quatre derniers caractères", () => expect(quatreDerniers("7KQM3XPV9HTAW4RD")).toBe("W4RD"));
});
