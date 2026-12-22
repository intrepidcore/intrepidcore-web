// Génère (format du noyau LCPI heo-v2.2) une racine de TEST et une clé d'émission de TEST, avec le certificat de l'une par l'autre.
// Écrit les secrets dans supabase/.env (ignoré par Git) et la clé publique de la racine de test dans
// supabase/test-root.public.json (publique, commitable). Ne touche jamais aux vraies clés.
// Usage : node --experimental-strip-types scripts/generer-cles-test.mjs [--force]
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { SCHEMA_CERTIFICAT, signer } from "../supabase/functions/_shared/licence.ts";

const dossier = path.join(import.meta.dirname, "..", "supabase");
const env = path.join(dossier, ".env");
if (fs.existsSync(env) && !process.argv.includes("--force")) { console.error("supabase/.env existe déjà ; --force pour le régénérer."); process.exit(1); }

const b64 = (b) => Buffer.from(b).toString("base64");
const paire = async () => {
  const k = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  return { priv: k.privateKey, pkcs8: b64(await crypto.subtle.exportKey("pkcs8", k.privateKey)), pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)) };
};
const racine = await paire();
const emission = await paire();
const maintenant = Math.floor(Date.now() / 1000);
const certificat = await signer(
  { schema: SCHEMA_CERTIFICAT, certificat_id: "ic-test-cert-1", cle_emission_id: "ic-test-emission-1", cle_emission: Buffer.from(emission.pub, "base64").toString("hex"), valide_du: maintenant, valide_au: maintenant + 90 * 86400 },
  "ic-test-racine-1", racine.priv,
);
fs.writeFileSync(env, [
  "# SECRETS DE TEST des Edge Functions. Ignoré par Git. Ne jamais utiliser en production.",
  `CLE_HMAC_SECRET=${randomBytes(32).toString("base64")}`,
  "EMISSION_KEY_ID=ic-test-emission-1",
  `EMISSION_PRIVATE_KEY=${emission.pkcs8}`,
  `EMISSION_CERTIFICAT=${JSON.stringify(certificat)}`,
  "# Racine de TEST, pour recertifier la clé d'émission de test. Sans rapport avec la vraie racine.",
  `TEST_ROOT_PRIVATE_KEY=${racine.pkcs8}`,
  "",
].join("\n"));
fs.writeFileSync(path.join(dossier, "test-root.public.json"), JSON.stringify({ _note: "Clé PUBLIQUE de la racine de TEST. Acceptée par LCPI seulement derrière la fonctionnalité Cargo de test.", key_id: "ic-test-racine-1", public_key: racine.pub }, null, 2) + "\n");
console.log("secrets de test écrits dans supabase/.env ; certificat valable jusqu'au", new Date((maintenant + 90 * 86400) * 1000).toISOString());
