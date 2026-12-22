// Produit, avec les clés de TEST de supabase/.env et le vrai code d'émission du serveur, un fichier de licence par offre.
// Ces fichiers servent de pièces d'essai au noyau Rust de LCPI : ils prouvent que ce que le serveur signe, le noyau le
// vérifie (même canonicalisation, même SHA3-256, même Ed25519). Aucun secret n'y figure.
// Usage : node --experimental-strip-types scripts/generer-fixtures-licence.mjs <dossier de sortie>
import fs from "node:fs";
import path from "node:path";
import { construireLicence, importerClePrivee } from "../supabase/functions/_shared/licence.ts";

const sortie = process.argv[2];
if (!sortie) { console.error("dossier de sortie manquant"); process.exit(2); }
const env = Object.fromEntries(fs.readFileSync(path.join(import.meta.dirname, "..", "supabase", ".env"), "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const tarifs = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "supabase", "functions", "_shared", "tarifs.gen.json"), "utf8"));
const certificat = JSON.parse(env.EMISSION_CERTIFICAT);
const cle = await importerClePrivee(env.EMISSION_PRIVATE_KEY);
const MACHINE = "00112233445566778899aabbccddeeff";
const t0 = certificat.valide_du + 3600; // une heure après le début du certificat
const iso = (s) => new Date(s * 1000).toISOString();
fs.mkdirSync(sortie, { recursive: true });
for (const offre of ["starter", "etudiant", "pro", "max"]) {
  const licence = await construireLicence(
    { cle_id: "c", compte_id: "compte-essai", poste_id: "poste-essai", offre, numero_copie: 1, emise_le: iso(t0), valide_jusqu_au: iso(t0 + 60 * 86400), fin_grace: iso(t0 + 90 * 86400), prenom: "Essai", nom: "Fixture", courriel: "essai@example.test" },
    MACHINE, tarifs, { keyId: env.EMISSION_KEY_ID, cle },
  );
  fs.writeFileSync(path.join(sortie, `${offre}.json`), JSON.stringify({ droit: licence, certificat }, null, 2) + "\n");
}
fs.writeFileSync(path.join(sortie, "LISEZMOI.txt"), `Pièces d'essai du noyau de licence. Générées par scripts/generer-fixtures-licence.mjs (dépôt intrepidcore-web) avec les clés de TEST.\nCode machine : ${MACHINE}. Instant de référence des essais : ${t0} (Unix). Racine de test : ic-test-racine-1.\n`);
console.log("fixtures écrites dans", sortie, "à t0 =", t0);
