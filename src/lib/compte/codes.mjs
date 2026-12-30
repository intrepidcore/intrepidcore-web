import { createHash, createHmac, randomBytes } from "node:crypto";

/** Trente-deux signes sans O ni 0, sans I ni 1 : cinq bits chacun, et rien qui se confonde à la lecture. */
export const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** @param {string} corps Signe de contrôle (Luhn, base 32) : une faute de frappe se voit sans interroger le serveur. */
export function controle(corps) {
  let somme = 0;
  let double = true;
  for (let i = corps.length - 1; i >= 0; i--) {
    let v = ALPHABET.indexOf(corps[i]);
    if (double) v = (v * 2) % 32 + (v * 2 >= 32 ? 1 : 0);
    somme += v;
    double = !double;
  }
  return ALPHABET[(32 - (somme % 32)) % 32];
}

/** @param {Uint8Array} octets @param {number} longueur contrôle compris */
function signes(octets, longueur) {
  const corps = Array.from(octets.subarray(0, longueur - 1), (o) => ALPHABET[o & 31]).join("");
  return corps + controle(corps);
}

/** @param {string} saisie @param {number} longueur @returns {string} vide si la saisie n'est pas un code bien formé */
function lire(saisie, longueur) {
  const c = String(saisie).toUpperCase().replace(/[\s\-\u2013\u2014_.]/g, "");
  if (c.length !== longueur || [...c].some((x) => !ALPHABET.includes(x))) return "";
  return controle(c.slice(0, -1)) === c.at(-1) ? c : "";
}

/** @param {string} c @param {number} n */
const groupes = (c, n) => c.match(new RegExp(`.{1,${n}}`, "g"))?.join("-") ?? c;

/** Code d'activation : 16 signes, tirés du secret du serveur et d'un aléa. La base ne garde que son empreinte. */
export const nouveauCode = (/** @type {Buffer} */ secret, alea = randomBytes(16).toString("hex")) => {
  const code = signes(createHmac("sha256", secret).update(`code:${alea}`).digest(), 16);
  return { alea, code, affiche: groupes(code, 4) };
};
export const lireCode = (/** @type {string} */ s) => lire(s, 16);
export const empreinteCode = (/** @type {string} */ code) => createHash("sha256").update(`lcpi-code:${code}`).digest("hex");

/** Code de l'ordinateur : calculé par LCPI, jamais l'identifiant de Windows lui-même. */
export const codeMachine = (/** @type {string} */ identifiant) =>
  signes(createHash("sha256").update(`lcpi-poste-v1|${identifiant}`).digest(), 15);
export const lireMachine = (/** @type {string} */ s) => lire(String(s).toUpperCase().replace(/^\s*PC[\s-]/, ""), 15);
export const afficherMachine = (/** @type {string} */ m) => `PC-${groupes(m, 5)}`;

/** Code court affiché dans LCPI et sur la page de connexion, pour comparer les deux. */
export const codeCourt = () => groupes(signes(randomBytes(8), 8), 4);
export const lireCodeCourt = (/** @type {string} */ s) => {
  const c = lire(s, 8);
  return c && groupes(c, 4);
};

export const jeton = () => randomBytes(32).toString("base64url");
export const empreinte = (/** @type {string} */ t) => createHash("sha256").update(t).digest("hex");
