// Suivi des propositions de partenariat reçues par le site.
//
//   npm run propositions                        liste, de la plus récente à la plus ancienne
//   npm run propositions -- lire IC-...         une proposition entière
//   npm run propositions -- statut IC-... "en examen"
//   npm run propositions -- supprimer IC-... --confirmer
//
// Les trois variables PROPOSITIONS_D1_COMPTE, _BASE et _JETON se posent dans .env.local
// (fichier ignoré par git). PROPOSITIONS_DOSSIER lit à la place un dossier local d'essai.
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { d1, d1Pret } from "../src/lib/d1.mjs";

const STATUTS = ["reçue", "en examen", "acceptée", "déclinée", "close"];
const racine = process.env.PROPOSITIONS_DOSSIER;
if (!racine && !d1Pret()) {
  console.error("Accès à la base absent. Posez PROPOSITIONS_D1_COMPTE, _BASE et _JETON dans .env.local.");
  process.exit(1);
}

async function noms() {
  if (racine) return (await readdir(racine, { recursive: true })).filter((f) => f.endsWith(".json")).map((f) => f.replaceAll("\\", "/"));
  return (await d1("SELECT jour, reference FROM propositions")).map((l) => `${l.jour}/${l.reference}.json`);
}

async function lire(nom) {
  if (racine) return JSON.parse(await readFile(path.join(racine, nom), "utf8"));
  const [ligne] = await d1("SELECT contenu FROM propositions WHERE reference=?", [path.basename(nom, ".json")]);
  if (!ligne) throw new Error(`Lecture impossible : ${nom}`);
  return JSON.parse(ligne.contenu);
}

async function ecrire(nom, p) {
  const texte = JSON.stringify(p, null, 2);
  if (racine) return writeFile(path.join(racine, nom), texte, "utf8");
  await d1("UPDATE propositions SET contenu=? WHERE reference=?", [texte, p.reference]);
}

const [action = "liste", reference, ...reste] = process.argv.slice(2);
const tous = (await noms()).sort().reverse();

if (action === "liste") {
  if (!tous.length) console.log("Aucune proposition reçue.");
  for (const n of tous) {
    const p = await lire(n);
    console.log(`${p.recueLe.slice(0, 10)}  ${p.reference}  [${p.statut}]  ${p.organisation}, ${p.prenom} ${p.nom} (${p.type}, ${p.domaine})`);
  }
} else {
  const nom = tous.find((n) => n.endsWith(`/${reference}.json`));
  if (!nom) {
    console.error(`Référence introuvable : ${reference ?? "(absente)"}`);
    process.exit(1);
  }
  if (action === "lire") console.log(JSON.stringify(await lire(nom), null, 2));
  else if (action === "statut") {
    const statut = reste.join(" ");
    if (!STATUTS.includes(statut)) {
      console.error(`Statut attendu : ${STATUTS.join(", ")}`);
      process.exit(1);
    }
    const p = await lire(nom);
    p.statut = statut;
    p.historique.push({ statut, le: new Date().toISOString() });
    await ecrire(nom, p);
    console.log(`${reference} : ${statut}`);
  } else if (action === "supprimer") {
    if (!reste.includes("--confirmer")) {
      console.error("Suppression définitive. Ajoutez --confirmer.");
      process.exit(1);
    }
    if (racine) await rm(path.join(racine, nom));
    else await d1("DELETE FROM propositions WHERE reference=?", [reference]);
    console.log(`${reference} : supprimée`);
  } else {
    console.error("Actions : liste, lire, statut, supprimer");
    process.exit(1);
  }
}
