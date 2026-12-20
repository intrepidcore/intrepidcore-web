// Clés d'activation (cahier, section 4). Uniquement des API Web : tourne dans Deno (Edge Functions) et Node (tests).

/** 32 symboles : chiffres 2 à 9 et lettres A à Z sans I ni O. Chaque symbole porte exactement 5 bits. */
export const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const LONGUEUR = 16;

export type Octets = (n: number) => Uint8Array;
const octetsAleatoires: Octets = (n) => crypto.getRandomValues(new Uint8Array(n));

/** 16 symboles tirés d'un générateur cryptographique (80 bits), en quatre groupes de quatre. */
export function genererCle(octets: Octets = octetsAleatoires): string {
  const b = octets(LONGUEUR);
  // 32 symboles et 256 valeurs d'octet : « & 31 » garde un tirage uniforme, sans biais de modulo.
  const s = Array.from(b, (x) => ALPHABET[x & 31]).join("");
  return mettreEnForme(s);
}

export function mettreEnForme(seize: string): string {
  return seize.match(/.{4}/g)!.join("-");
}

/** Saisie tolérante : minuscules, espaces et tirets acceptés. Renvoie les 16 symboles, ou null si la clé est mal formée. */
export function normaliserCle(saisie: unknown): string | null {
  if (typeof saisie !== "string" || saisie.length > 64) return null;
  const s = saisie.toUpperCase().replace(/[\s\-_]/g, "");
  if (s.length !== LONGUEUR) return null;
  for (const c of s) if (!ALPHABET.includes(c)) return null;
  return s;
}

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

/** HMAC-SHA256(secret du serveur, clé normalisée), en hexadécimal. Seule cette empreinte est stockée. */
export async function hmacHex(secret: string, message: string): Promise<string> {
  if (secret.length < 32) throw new Error("secret_trop_court");
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(message)));
}

export const empreinteCle = (secret: string, seize: string) => hmacHex(secret, "cle:" + seize);
export const empreinteIp = (secret: string, ip: string) => hmacHex(secret, "ip:" + ip);
export const quatreDerniers = (seize: string) => seize.slice(-4);

export async function sha256Hex(texte: string): Promise<string> {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte)));
}
