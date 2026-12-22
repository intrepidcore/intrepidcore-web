// Essai de bout en bout, hors interface : le vrai client d'activation de LCPI (Rust) contre le vrai code serveur
// (supabase/functions/_shared) et la vraie base de TEST. Un serveur HTTP local remplace l'Edge Function, qui n'est pas
// déployée. Tout se passe dans une transaction annulée à la fin : rien ne reste dans la base.
//
// Usage : node --env-file=.env.local --experimental-strip-types scripts/e2e-activation-lcpi.mjs <dossier du dépôt lcpi>
// Les clés de TEST viennent de supabase/.env (git-ignoré). Option : E2E_AFFICHER_REQUETES=1 imprime chaque requête reçue.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import pg from "pg";
import { traiterActivation } from "../supabase/functions/_shared/activer.ts";
import { emettreCleEtEnvoyer } from "../supabase/functions/_shared/emettre.ts";
import { importerClePrivee } from "../supabase/functions/_shared/licence.ts";

const depotLcpi = process.argv[2];
const dbUrl = process.env.SUPABASE_DB_URL;
if (!depotLcpi || !dbUrl) {
  console.error("usage : node --env-file=.env.local … <dépôt lcpi>  (SUPABASE_DB_URL requise)");
  process.exit(2);
}
if (/prod/i.test(dbUrl)) {
  console.error("Refus : l'adresse contient « prod ».");
  process.exit(2);
}
const lire = (f) => Object.fromEntries(fs.readFileSync(f, "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const env = lire(path.join(import.meta.dirname, "..", "supabase", ".env"));
const tarifs = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "supabase", "functions", "_shared", "tarifs.gen.json"), "utf8"));

const c = new pg.Client({ connectionString: dbUrl, ssl: /127\.0\.0\.1|localhost/.test(dbUrl) ? false : { rejectUnauthorized: false } });
await c.connect();
await c.query("begin");
const USER = "00000000-0000-0000-0000-0000000000e2";
await c.query(
  `insert into auth.users (id, email, raw_user_meta_data) values ($1, 'e2e@intrepidcore.test', '{"pays":"TG","nom":"E2E","prenom":"E2E","indicatif":"+228","telephone":"+22890000088","cgu":"true"}')`,
  [USER],
);

const rpc = async (nom, params) => {
  const cles = Object.keys(params);
  await c.query("savepoint s");
  try {
    const r = await c.query(`select public.${nom}(${cles.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as r`, cles.map((k) => params[k]));
    await c.query("release s");
    return { data: r.rows[0].r, error: null };
  } catch (e) {
    await c.query("rollback to s");
    return { data: null, error: { message: e.message } };
  }
};
const deps = {
  rpc,
  hmacSecret: env.CLE_HMAC_SECRET,
  emetteur: { keyId: env.EMISSION_KEY_ID, cle: await importerClePrivee(env.EMISSION_PRIVATE_KEY) },
  certificat: JSON.parse(env.EMISSION_CERTIFICAT),
  tarifs,
};

// Émission : une clé par offre. La clé en clair n'existe que dans le « mail » capturé ici.
const mails = [];
const cles = [];
for (const offre of ["starter", "etudiant", "pro", "max"]) {
  const fin = offre === "starter" ? null : new Date(Date.now() + 200 * 864e5);
  const r = await emettreCleEtEnvoyer(
    { compte: { id: USER, email: "e2e@intrepidcore.test", prenom: "E2E" }, commandeId: null, offre, periode: "annuel", finPeriode: fin },
    { rpc, hmacSecret: deps.hmacSecret, mailer: { envoyer: async (m) => { mails.push(m); } } },
  );
  if (r.status !== 200) throw new Error(`émission ${offre} : ${r.status}`);
  cles.push(`${offre}:${mails.at(-1).texte.match(/\b[2-9A-HJ-NP-Z]{4}(?:-[2-9A-HJ-NP-Z]{4}){3}\b/)[0]}`);
}

// Serveur d'essai : une requête à la fois (une seule connexion à la base, dans la transaction).
let file = Promise.resolve();
const serveur = http.createServer((req, res) => {
  let texte = "";
  req.on("data", (d) => (texte += d));
  req.on("end", () => {
    file = file.then(async () => {
      if (process.env.E2E_AFFICHER_REQUETES) console.log("REQUETE", req.method, req.url, texte);
      let corps;
      try { corps = JSON.parse(texte); } catch { corps = null; }
      const r = req.method === "POST" && req.url === "/functions/v1/activer"
        ? await traiterActivation(corps, req.socket.remoteAddress ?? "inconnue", deps)
        : { status: 404, body: { erreur: "route" } };
      res.writeHead(r.status, { "content-type": "application/json" });
      res.end(JSON.stringify(r.body));
    });
  });
});
await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${serveur.address().port}/functions/v1/activer`;

// Asynchrone : le serveur d'essai doit continuer à répondre pendant que cargo tourne (spawnSync le bloquerait).
const code = await new Promise((ok) => {
  const p = spawn(
    "cargo",
    ["test", "-p", "lcpi-desktop", "--features", "racine-de-test", "--bin", "lcpi-desktop", "--", "--ignored", "--nocapture", "e2e_activation"],
    { cwd: depotLcpi, stdio: "inherit", env: { ...process.env, LCPI_E2E_URL: url, LCPI_E2E_CLES: cles.join(",") }, shell: process.platform === "win32" },
  );
  p.on("exit", (c) => ok(c ?? 1));
});
await new Promise((ok) => serveur.close(ok));
await c.query("rollback");
await c.end();
console.log(code === 0 ? "E2E réussi (transaction annulée)" : "E2E ÉCHOUÉ");
process.exit(code);
