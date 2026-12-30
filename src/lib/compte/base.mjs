/**
 * Base des comptes : tables relationnelles dans Cloudflare D1, interrogée par son API HTTP.
 * En local et dans les essais, le même SQL tourne sur un fichier SQLite (COMPTES_BASE_LOCALE).
 *
 * Chaque opération sensible tient dans une seule instruction : l'API ne garantit rien entre deux appels.
 * Les dates sont des secondes Unix, zéro valant « jamais » ; une valeur absente est une chaîne vide.
 */
const TABLES = [
  `CREATE TABLE IF NOT EXISTS cpt_comptes(id TEXT PRIMARY KEY, courriel TEXT NOT NULL UNIQUE, nom TEXT NOT NULL,
    mot_de_passe TEXT NOT NULL DEFAULT '', google TEXT NOT NULL DEFAULT '', verifie_le INTEGER NOT NULL DEFAULT 0,
    origine TEXT NOT NULL, cree_le INTEGER NOT NULL)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS cpt_comptes_google ON cpt_comptes(google) WHERE google<>''`,
  `CREATE TABLE IF NOT EXISTS cpt_sessions(empreinte TEXT PRIMARY KEY, compte TEXT NOT NULL, cree_le INTEGER NOT NULL,
    expire_le INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS cpt_sessions_compte ON cpt_sessions(compte)`,
  `CREATE TABLE IF NOT EXISTS cpt_liens(empreinte TEXT PRIMARY KEY, compte TEXT NOT NULL, usage TEXT NOT NULL,
    valeur TEXT NOT NULL DEFAULT '', expire_le INTEGER NOT NULL, utilise_le INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS cpt_droits(id TEXT PRIMARY KEY, compte TEXT NOT NULL, palier TEXT NOT NULL, debut INTEGER NOT NULL,
    fin INTEGER NOT NULL, places INTEGER NOT NULL, source TEXT NOT NULL, reference TEXT NOT NULL UNIQUE, cree_le INTEGER NOT NULL,
    revoque_le INTEGER NOT NULL DEFAULT 0, motif TEXT NOT NULL DEFAULT '')`,
  `CREATE INDEX IF NOT EXISTS cpt_droits_compte ON cpt_droits(compte)`,
  `CREATE TABLE IF NOT EXISTS cpt_codes(empreinte TEXT PRIMARY KEY, droit TEXT NOT NULL, alea TEXT NOT NULL, cree_le INTEGER NOT NULL,
    expire_le INTEGER NOT NULL, utilise_le INTEGER NOT NULL DEFAULT 0, machine TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS cpt_postes(id TEXT PRIMARY KEY, compte TEXT NOT NULL, machine TEXT NOT NULL, nom TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT '', jeton TEXT NOT NULL DEFAULT '', droit TEXT NOT NULL DEFAULT '', cree_le INTEGER NOT NULL,
    vu_le INTEGER NOT NULL, libere_le INTEGER NOT NULL DEFAULT 0, UNIQUE(compte, machine))`,
  `CREATE INDEX IF NOT EXISTS cpt_postes_droit ON cpt_postes(droit)`,
  `CREATE TABLE IF NOT EXISTS cpt_licences(serie INTEGER PRIMARY KEY AUTOINCREMENT, compte TEXT NOT NULL, droit TEXT NOT NULL,
    machine TEXT NOT NULL, emise_le INTEGER NOT NULL, expire_le INTEGER NOT NULL, contenu TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS cpt_demandes(secret TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, machine TEXT NOT NULL, nom TEXT NOT NULL,
    version TEXT NOT NULL, expire_le INTEGER NOT NULL, compte TEXT NOT NULL DEFAULT '', etat TEXT NOT NULL DEFAULT 'attente')`,
  `CREATE TABLE IF NOT EXISTS cpt_tentatives(cle TEXT NOT NULL, le INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS cpt_tentatives_cle ON cpt_tentatives(cle, le)`,
  `CREATE TABLE IF NOT EXISTS cpt_cles(id TEXT PRIMARY KEY, publique TEXT NOT NULL, privee TEXT NOT NULL,
    certificat TEXT NOT NULL DEFAULT '', cree_le INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS cpt_journal(id INTEGER PRIMARY KEY AUTOINCREMENT, le INTEGER NOT NULL, compte TEXT NOT NULL,
    action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '')`,
];

const reglages = () => [process.env.PROPOSITIONS_D1_COMPTE, process.env.PROPOSITIONS_D1_BASE, process.env.PROPOSITIONS_D1_JETON?.trim()];

export const basePrete = () => Boolean(process.env.COMPTES_BASE_LOCALE) || reglages().every(Boolean);

/** @typedef {Record<string, any>} Ligne */

/** @type {Map<string, any>} */
const locales = new Map();

/** @param {string} sql @param {string[]} params @returns {Promise<Ligne[]>} */
async function enLocal(sql, params) {
  const chemin = /** @type {string} */ (process.env.COMPTES_BASE_LOCALE);
  let db = locales.get(chemin);
  if (!db) {
    const { DatabaseSync } = await import("node:sqlite");
    db = new DatabaseSync(chemin);
    db.exec("PRAGMA busy_timeout=5000");
    locales.set(chemin, db);
  }
  return db.prepare(sql).all(...params).map((/** @type {Ligne} */ l) => ({ ...l }));
}

/** @param {string} sql @param {string[]} params @returns {Promise<Ligne[]>} */
async function enLigne(sql, params) {
  const [compte, base, jeton] = reglages();
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${compte}/d1/database/${base}/query`, {
    method: "POST",
    headers: { authorization: `Bearer ${jeton}`, "content-type": "application/json" },
    body: JSON.stringify({ sql, params }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const reponse = await r.json().catch(() => ({}));
  // Le message de D1 ne contient ni le jeton ni les valeurs.
  if (!r.ok || reponse.success !== true) throw new Error(`D1 a refusé la demande (${r.status}) : ${JSON.stringify(reponse.errors ?? []).slice(0, 300)}`);
  return reponse.result?.[0]?.results ?? [];
}

/**
 * Exécute une instruction et rend ses lignes. Les tables se créent au premier besoin.
 * @param {string} sql
 * @param {(string | number)[]} [valeurs]
 * @returns {Promise<Ligne[]>}
 */
export async function q(sql, valeurs = []) {
  const params = valeurs.map(String);
  const executer = process.env.COMPTES_BASE_LOCALE ? enLocal : enLigne;
  try {
    return await executer(sql, params);
  } catch (e) {
    if (!(e instanceof Error) || !e.message.includes("no such table")) throw e;
    for (const table of TABLES) await executer(table, []);
    return executer(sql, params);
  }
}

export const maintenant = () => Math.floor(Date.now() / 1000);

/** Refus attendu, avec un message destiné à la personne. Tout le reste est une panne. */
export class Refus extends Error {
  /** @param {string} code @param {string} message @param {number} [statut] */
  constructor(code, message, statut = 400) {
    super(message);
    this.code = code;
    this.statut = statut;
  }
}

/**
 * Compte une tentative, ou refuse quand la fenêtre est pleine. Le comptage et l'écriture tiennent ensemble.
 * @param {string} cle @param {number} maximum @param {number} fenetre en secondes
 */
export async function limiter(cle, maximum, fenetre) {
  const t = maintenant();
  if (Math.random() < 0.02) await q("DELETE FROM cpt_tentatives WHERE le<?", [t - 86_400]);
  const posee = await q(
    `INSERT INTO cpt_tentatives(cle,le) SELECT ?,? WHERE (SELECT COUNT(*) FROM cpt_tentatives WHERE cle=? AND le>?) < CAST(? AS INTEGER)
     RETURNING le`,
    [cle, t, cle, t - fenetre, maximum],
  );
  if (!posee.length) throw new Refus("trop_de_tentatives", "Trop d'essais en peu de temps. Attendez un quart d'heure, puis recommencez.", 429);
}

/** @param {string} compte @param {string} action @param {string} [detail] */
export const noter = (compte, action, detail = "") =>
  q("INSERT INTO cpt_journal(le,compte,action,detail) VALUES(?,?,?,?)", [maintenant(), compte, action, detail]);
