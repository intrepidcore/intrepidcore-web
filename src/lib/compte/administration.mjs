import { maintenant, q, Refus } from "./base.mjs";
import { assurer, creerLien, lireCourriel, lireNom } from "./comptes.mjs";
import { accorder, nouveauCodePour } from "./postes.mjs";

/**
 * Lit la liste des testeurs : le fichier d'éligibles du site de la bêta, ou une ligne par personne « numéro ; nom ; adresse ».
 * @param {string} texte
 */
export function lireTesteurs(texte) {
  const brut = texte.replace(/^\uFEFF/, "").trim();
  /** @type {any[]} */
  let lignes;
  if (brut.startsWith("{")) {
    const d = JSON.parse(brut);
    if (d.schema !== "lcpi.beta.eligibles.v1" || !Array.isArray(d.testeurs)) throw new Refus("liste", "Ce fichier n'est pas une liste de testeurs éligibles.");
    lignes = d.testeurs.map((/** @type {any} */ t) => [t.testeur_id, t.nom, t.courriel]);
  } else {
    lignes = brut.split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split(";"));
  }
  if (!lignes.length) throw new Refus("liste", "La liste est vide.");
  return lignes.map(([id, nom, courriel], i) => {
    const t = { reference: String(id ?? "").trim(), nom: lireNom(nom ?? ""), courriel: lireCourriel(courriel ?? "") };
    if (!/^[A-Z]{2}-\d{3,}$/.test(t.reference) || !t.nom || !t.courriel) throw new Refus("liste", `Ligne ${i + 1} : numéro, nom ou adresse illisible. Rien n'a été créé.`);
    return t;
  });
}

/** Crée comptes et licences. Relancer ne crée rien deux fois et n'envoie aucun courriel. @param {string} texte @param {{debut: number, fin: number}} periode */
export async function preparerTesteurs(texte, periode) {
  let nouveaux = 0;
  const testeurs = lireTesteurs(texte);
  for (const t of testeurs) {
    const { compte } = await assurer(t.courriel, t.nom, "beta");
    const { nouveau } = await accorder({ compte: compte.id, palier: "beta", ...periode, source: "beta", reference: t.reference });
    nouveaux += nouveau ? 1 : 0;
  }
  return { total: testeurs.length, nouveaux };
}

/** Licences accordées, avec ce qui reste à faire pour chacune. */
export const listerDroits = () =>
  q(`SELECT d.id, d.palier, d.reference, d.source, d.debut, d.fin, d.revoque_le, d.motif, c.id AS compte, c.nom, c.courriel, c.verifie_le,
       (SELECT MAX(cree_le) FROM cpt_codes WHERE droit=d.id) AS code_le,
       (SELECT group_concat(nom, ', ') FROM cpt_postes WHERE droit=d.id AND libere_le=0) AS postes
     FROM cpt_droits d JOIN cpt_comptes c ON c.id=d.compte ORDER BY d.reference LIMIT 500`);

export async function chiffres() {
  const [l] = await q(
    `SELECT (SELECT COUNT(*) FROM cpt_comptes) AS comptes, (SELECT COUNT(*) FROM cpt_comptes WHERE verifie_le>0) AS ouverts,
       (SELECT COUNT(*) FROM cpt_postes WHERE libere_le=0) AS postes, (SELECT COUNT(*) FROM cpt_droits WHERE revoque_le=0 AND fin>?) AS licences`, [maintenant()]);
  return l;
}

/**
 * Code et lien de mot de passe pour le courriel d'un testeur.
 * @param {string} id droit
 */
export async function invitation(id) {
  const [d] = await q("SELECT d.*, c.nom, c.courriel FROM cpt_droits d JOIN cpt_comptes c ON c.id=d.compte WHERE d.id=? AND d.revoque_le=0", [id]);
  if (!d) throw new Refus("droit_absent", "Cette licence est introuvable ou révoquée.");
  const { affiche, expire } = await nouveauCodePour(d.id);
  return { nom: d.nom, courriel: d.courriel, reference: d.reference, fin: Number(d.fin), code: affiche, expire, jeton: await creerLien(d.compte, "mot_de_passe", 14 * 86_400) };
}
