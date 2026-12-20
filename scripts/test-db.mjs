// Lance les tests SQL de supabase/tests contre une base Supabase de test (locale ou hébergée de test).
// Variable : SUPABASE_DB_URL (chaîne de connexion Postgres). Refuse tout hôte qui ressemble à la production.
// Chaque test s'exécute dans une transaction annulée à la fin : aucune donnée ne reste.
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("SUPABASE_DB_URL absente. Exemple local : postgresql://postgres:postgres@127.0.0.1:54322/postgres");
  process.exit(2);
}
if (/prod/i.test(url)) {
  console.error("Refus : l'adresse contient « prod ». Ces tests ne tournent jamais sur la production.");
  process.exit(2);
}
const dir = path.join(import.meta.dirname, "..", "supabase", "tests");
const client = new pg.Client({ connectionString: url, ssl: /127\.0\.0\.1|localhost/.test(url) ? false : { rejectUnauthorized: false } });
await client.connect();
let echecs = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
  try {
    await client.query(fs.readFileSync(path.join(dir, f), "utf8"));
    console.log("réussi ", f);
  } catch (e) {
    echecs++;
    console.log("ÉCHOUÉ ", f, "-", e.message);
    await client.query("rollback").catch(() => {});
  }
}
await client.end();
process.exit(echecs ? 1 : 0);
