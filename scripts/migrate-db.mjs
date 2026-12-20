// Applique supabase/migrations à une base Supabase de TEST, dans l'ordre, une fois chacune.
// Même table de suivi que la CLI Supabase (supabase_migrations.schema_migrations) : on pourra passer à la CLI.
// Variable : SUPABASE_DB_URL. Refuse une adresse contenant « prod ».
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
if (!url) { console.error("SUPABASE_DB_URL absente."); process.exit(2); }
if (/prod/i.test(url)) { console.error("Refus : l'adresse contient « prod »."); process.exit(2); }
const dir = path.join(import.meta.dirname, "..", "supabase", "migrations");
const client = new pg.Client({ connectionString: url, ssl: /127\.0\.0\.1|localhost/.test(url) ? false : { rejectUnauthorized: false } });
await client.connect();
await client.query("create schema if not exists supabase_migrations");
await client.query("create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text)");
const faites = new Set((await client.query("select version from supabase_migrations.schema_migrations")).rows.map((r) => r.version));
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
  const [version, ...reste] = f.replace(/\.sql$/, "").split("_");
  if (faites.has(version)) { console.log("déjà appliquée", f); continue; }
  try {
    await client.query("begin");
    await client.query(fs.readFileSync(path.join(dir, f), "utf8"));
    await client.query("insert into supabase_migrations.schema_migrations (version, name) values ($1, $2)", [version, reste.join("_")]);
    await client.query("commit");
    console.log("appliquée      ", f);
  } catch (e) {
    await client.query("rollback").catch(() => {});
    console.error("ÉCHEC", f, "-", e.message);
    process.exitCode = 1;
    break;
  }
}
await client.end();
