// Produit supabase/functions/_shared/tarifs.gen.json à partir de src/lib/tarifs.ts, la source unique.
// Les Edge Functions (Deno) ne peuvent pas importer tarifs.ts (alias « @/ ») : elles lisent ce reflet,
// et un test (tarifs.gen.test.ts) échoue si le reflet n'est plus identique à tarifs.ts.
// Usage : node scripts/generer-tarifs-serveur.mjs [--verifier]
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const racine = path.join(import.meta.dirname, "..");
const sortie = path.join(racine, "supabase", "functions", "_shared", "tarifs.gen.json");

export async function reflet() {
  const r = await build({
    entryPoints: [path.join(racine, "src/lib/tarifs.ts")], bundle: true, format: "esm", write: false, platform: "neutral",
    alias: { "@": path.join(racine, "src") },
  });
  const t = await import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].text).toString("base64"));
  const nombre = (v) => (v === "Sans limite" ? null : Number(v));
  const ligne = (libelle) => t.MATRICE.flatMap((f) => f.lignes).find((l) => l.libelle === libelle).valeurs;
  const aep = ligne("Réseau AEP, nœuds"), str = ligne("Structure, barres"), ass = ligne("Assainissement, bassins");
  const out = { _note: "Généré par scripts/generer-tarifs-serveur.mjs depuis src/lib/tarifs.ts. Ne pas modifier à la main.", offres: {}, limites: {} };
  t.OFFRES.forEach((o, i) => {
    out.offres[o.id] = { annuel: o.annuel, mensuel: o.mensuel, parPoste: !!o.parPoste };
    out.limites[o.id] = { aep: nombre(aep[i]), assainissement: nombre(ass[i]), structure: nombre(str[i]) };
  });
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  const texte = JSON.stringify(await reflet(), null, 2) + "\n";
  if (process.argv.includes("--verifier")) {
    if (fs.readFileSync(sortie, "utf8") !== texte) { console.error("tarifs.gen.json n'est plus à jour : relancer le générateur."); process.exit(1); }
    console.log("tarifs.gen.json à jour");
  } else { fs.writeFileSync(sortie, texte); console.log("écrit", sortie); }
}
