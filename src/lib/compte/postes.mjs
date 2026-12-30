import { randomUUID } from "node:crypto";
import { limiter, maintenant, noter, q, Refus } from "./base.mjs";
import { codeCourt, empreinte, empreinteCode, jeton, lireCode, lireCodeCourt, lireMachine, nouveauCode } from "./codes.mjs";
import { emission, secretCodes } from "./coffre.mjs";
import { lireCompte } from "./comptes.mjs";
import { etablir, JOUR, jour, palier } from "./licence.mjs";

/** Une copie en ligne vaut 60 jours et se renouvelle dès qu'il en reste moins de 30. */
const COPIE = 60 * JOUR;
const RENOUVELER = 30 * JOUR;
/** Sans Internet, rien ne se renouvelle : le fichier court jusqu'à la fin du droit, un an au plus. */
const COPIE_HORS_LIGNE = 365 * JOUR;
const DUREE_CODE = 30 * JOUR;
const DUREE_DEMANDE = 10 * 60;
/** Changer d'ordinateur est libre ; faire tourner une licence entre plusieurs ne l'est pas. */
const LIBERATIONS = 3;

/** @param {{compte: string, palier: string, debut: number, fin: number, places?: number, source: string, reference: string}} d */
export async function accorder(d) {
  if (!palier(d.palier) || d.palier === "starter") throw new Refus("palier", "Palier inconnu.");
  if (!(d.fin > d.debut)) throw new Refus("dates", "La fin du droit précède son début.");
  const [pose] = await q(
    "INSERT INTO cpt_droits(id,compte,palier,debut,fin,places,source,reference,cree_le) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(reference) DO NOTHING RETURNING *",
    [randomUUID(), d.compte, d.palier, d.debut, d.fin, d.places ?? 1, d.source, d.reference, maintenant()],
  );
  if (pose) await noter(d.compte, "droit accordé", `${d.palier}, ${d.reference}`);
  return { droit: pose ?? (await q("SELECT * FROM cpt_droits WHERE reference=?", [d.reference]))[0], nouveau: Boolean(pose) };
}

/** @param {string} id @param {string} motif */
export async function revoquer(id, motif) {
  if (!motif) throw new Refus("motif", "Une révocation demande son motif.");
  const [d] = await q("UPDATE cpt_droits SET revoque_le=?, motif=? WHERE id=? AND revoque_le=0 RETURNING *", [maintenant(), motif, id]);
  if (!d) throw new Refus("droit_absent", "Ce droit est introuvable ou déjà révoqué.");
  await noter(d.compte, "droit révoqué", motif);
  return d;
}

/** @param {string} droit Un nouveau code remplace les précédents qui n'ont pas servi. */
export async function nouveauCodePour(droit) {
  const { alea, code, affiche } = nouveauCode(secretCodes());
  await q("DELETE FROM cpt_codes WHERE droit=? AND utilise_le=0", [droit]);
  const expire = maintenant() + DUREE_CODE;
  await q("INSERT INTO cpt_codes(empreinte,droit,alea,cree_le,expire_le) VALUES(?,?,?,?,?)", [empreinteCode(code), droit, alea, maintenant(), expire]);
  return { affiche, expire };
}

const EN_COURS = "revoque_le=0 AND CAST(? AS INTEGER) BETWEEN debut AND fin-1";

/** Un droit futur ne donne rien : LCPI refuserait d'écrire avec une licence qui n'a pas commencé. @param {number | string} debut */
function pasAvant(debut) {
  if (Number(debut) <= maintenant()) return;
  throw new Refus("pas_commence", `Votre licence commence le ${jour(debut)}. Recommencez à partir de ce jour : votre code reste valable.`, 403);
}

/**
 * Droits du compte, avec les ordinateurs qui les occupent.
 * @param {string} compte
 * @returns {Promise<{droits: import("./base.mjs").Ligne[], postes: import("./base.mjs").Ligne[]}>}
 */
export async function droitsDe(compte) {
  const droits = await q("SELECT * FROM cpt_droits WHERE compte=? ORDER BY revoque_le>0, fin DESC", [compte]);
  const postes = await q("SELECT * FROM cpt_postes WHERE compte=? AND libere_le=0 ORDER BY vu_le DESC", [compte]);
  return {
    droits: droits.map((d) => ({ ...d, postes: postes.filter((p) => p.droit === d.id) })),
    postes,
  };
}

/**
 * Prend une place pour cet ordinateur. Rend le poste, ou rien si toutes les places sont prises.
 * Le compte des places et l'écriture tiennent dans la même instruction.
 * @param {string} compte @param {string} droit vide : l'ordinateur est relié au compte, sans licence
 * @param {{machine: string, nom: string, version: string}} pc @param {string} secret jeton du poste
 */
async function occuper(compte, droit, pc, secret) {
  const t = maintenant();
  const libre = droit
    ? "(SELECT COUNT(*) FROM cpt_postes WHERE droit=? AND libere_le=0 AND machine<>?) < (SELECT places FROM cpt_droits WHERE id=?)"
    : "?=? AND ''=?";
  const [poste] = await q(
    `INSERT INTO cpt_postes(id,compte,machine,nom,version,jeton,droit,cree_le,vu_le) SELECT ?,?,?,?,?,?,?,?,? WHERE ${libre}
     ON CONFLICT(compte,machine) DO UPDATE SET nom=excluded.nom, version=excluded.version, droit=excluded.droit, vu_le=excluded.vu_le,
       libere_le=0, jeton=CASE WHEN excluded.jeton='' THEN jeton ELSE excluded.jeton END RETURNING *`,
    [randomUUID(), compte, pc.machine, pc.nom, pc.version, secret && empreinte(secret), droit, t, t, ...(droit ? [droit, pc.machine, droit] : ["", "", ""])],
  );
  return poste;
}

/** @param {string} droit */
async function occupants(droit) {
  const noms = (await q("SELECT nom FROM cpt_postes WHERE droit=? AND libere_le=0 ORDER BY vu_le DESC LIMIT 3", [droit])).map((p) => `« ${p.nom} »`);
  return noms.join(", ");
}
/** @param {string} droit */
const complet = async (droit) =>
  new Refus("place_prise", `Votre licence est déjà active sur ${await occupants(droit)}. Libérez cet ordinateur depuis votre compte, puis recommencez.`, 409);

/** @param {any} pc */
export function lirePoste(pc) {
  const machine = lireMachine(pc?.machine ?? "");
  if (!machine) throw new Refus("machine", "Le code de cet ordinateur est incomplet ou mal recopié.");
  const propre = (/** @type {any} */ s, /** @type {number} */ n) => String(s ?? "").replace(/[\p{C}<>]/gu, "").trim().slice(0, n);
  return { machine, nom: propre(pc.nom, 60) || "Ordinateur", version: propre(pc.version, 20) };
}

/**
 * Signe une licence pour cet ordinateur, bornée par la fin du droit.
 * @param {import("./base.mjs").Ligne} droit @param {string} machine @param {boolean} horsLigne
 */
async function signerPour(droit, machine, horsLigne = false) {
  const cle = await emission();
  const compte = await lireCompte(droit.compte);
  const t = maintenant();
  // Près du terme, la copie va jusqu'au bout : LCPI affiche alors la vraie échéance.
  const duree = horsLigne ? COPIE_HORS_LIGNE : COPIE;
  const expire = Number(droit.fin) - t <= duree + RENOUVELER ? Number(droit.fin) : t + duree;
  const [{ serie }] = await q("INSERT INTO cpt_licences(compte,droit,machine,emise_le,expire_le) VALUES(?,?,?,?,?) RETURNING serie", [droit.compte, droit.id, machine, t, expire]);
  const titulaire = { id: droit.source === "beta" ? droit.reference : compte.id, nom: compte.nom, courriel: compte.courriel };
  const licence = etablir({ serie: Number(serie), palier: droit.palier, debut: Number(droit.debut), expire, maintenant: t, machine, titulaire }, cle);
  await q("UPDATE cpt_licences SET contenu=? WHERE serie=?", [JSON.stringify(licence), serie]);
  return licence;
}

/** La dernière licence encore longue, ou une nouvelle. @param {import("./base.mjs").Ligne} droit @param {string} machine */
async function licencePour(droit, machine) {
  const [l] = await q("SELECT * FROM cpt_licences WHERE droit=? AND machine=? AND contenu<>'' ORDER BY serie DESC LIMIT 1", [droit.id, machine]);
  const assez = l && (Number(l.expire_le) - maintenant() > RENOUVELER || Number(l.expire_le) >= Number(droit.fin));
  return assez ? { licence: JSON.parse(l.contenu), renouvelee: false } : { licence: await signerPour(droit, machine), renouvelee: true };
}

/** @param {string} saisie */
async function trouverCode(saisie) {
  const code = lireCode(saisie);
  if (!code) throw new Refus("code_mal_ecrit", "Ce code est incomplet ou mal recopié. Il compte 16 signes, sans O, I, 0 ni 1.");
  const [l] = await q(
    `SELECT k.empreinte, k.expire_le, k.utilise_le, k.machine, d.id AS droit, d.compte, d.revoque_le, d.fin, d.debut
     FROM cpt_codes k JOIN cpt_droits d ON d.id=k.droit WHERE k.empreinte=?`, [empreinteCode(code)]);
  if (!l) throw new Refus("code_inconnu", "Ce code n'existe pas ou a été remplacé par un plus récent. Vérifiez votre dernier courriel.", 404);
  if (Number(l.revoque_le) || Number(l.fin) <= maintenant()) throw new Refus("droit_echu", "La licence liée à ce code n'est plus en vigueur.", 410);
  pasAvant(l.debut);
  return l;
}

/**
 * Active une licence avec le code reçu par courriel. Le même code redonné par le même ordinateur rend la même licence :
 * une réponse perdue en route ne coûte pas le code.
 * @param {string} saisie @param {any} poste @param {string} ip @param {{compte?: string, horsLigne?: boolean}} [o]
 */
export async function activer(saisie, poste, ip, o = {}) {
  await limiter(`code:${ip}`, 20, 900);
  const pc = lirePoste(poste);
  const l = await trouverCode(saisie);
  if (o.compte && o.compte !== l.compte) throw new Refus("autre_compte", "Ce code a été envoyé à un autre compte.", 403);
  if (Number(l.utilise_le) ? l.machine !== pc.machine : Number(l.expire_le) <= maintenant()) {
    throw Number(l.utilise_le)
      ? new Refus("code_utilise", "Ce code a déjà servi sur un autre ordinateur. Connectez LCPI à votre compte, ou libérez cet ordinateur depuis votre compte.", 409)
      : new Refus("code_expire", "Ce code a expiré. Demandez-en un nouveau depuis votre compte.", 410);
  }
  await emission(); // le service signe-t-il ? on le sait avant d'employer le code
  const secret = o.horsLigne ? "" : jeton();
  const place = await occuper(l.compte, l.droit, pc, secret);
  if (!place) throw await complet(l.droit);
  await q("UPDATE cpt_codes SET utilise_le=?, machine=? WHERE empreinte=? AND utilise_le=0", [maintenant(), pc.machine, l.empreinte]);
  const [droit] = await q("SELECT * FROM cpt_droits WHERE id=?", [l.droit]);
  const licence = o.horsLigne ? await signerPour(droit, pc.machine, true) : (await licencePour(droit, pc.machine)).licence;
  await noter(l.compte, "licence activée", pc.nom);
  return { licence, jeton: secret, compte: await resume(l.compte) };
}

/** @param {string} id */
async function resume(id) {
  const c = await lireCompte(id);
  return { nom: c.nom, courriel: c.courriel };
}

/** Le meilleur droit en cours dont une place est libre, ou déjà tenue par cet ordinateur. @param {string} compte @param {any} pc @param {string} secret */
async function placer(compte, pc, secret) {
  const droits = await q(`SELECT * FROM cpt_droits WHERE compte=? AND ${EN_COURS} ORDER BY CASE palier WHEN 'max' THEN 0 WHEN 'pro' THEN 1 WHEN 'beta' THEN 2 ELSE 3 END, fin DESC`, [compte, maintenant()]);
  for (const droit of droits) {
    const poste = await occuper(compte, droit.id, pc, secret);
    if (poste) return { poste, droit };
  }
  return { poste: await occuper(compte, "", pc, secret), droit: undefined, plein: droits[0] };
}

/** @param {{droit?: any, plein?: any}} place @param {string} machine */
async function reponse(place, machine) {
  if (place.droit) {
    const { licence, renouvelee } = await licencePour(place.droit, machine);
    return { licence, etat: renouvelee ? "renouvelee" : "a_jour", message: "" };
  }
  if (place.plein) return { licence: null, etat: "place_prise", message: (await complet(place.plein.id)).message };
  return { licence: null, etat: "gratuit", message: "" };
}

// Connexion de LCPI par le navigateur : LCPI affiche un code court, la personne le retrouve sur la page et accepte.

/** @param {any} poste @param {string} ip */
export async function demander(poste, ip) {
  await limiter(`demande:${ip}`, 20, 900);
  const pc = lirePoste(poste);
  const secret = jeton();
  const code = codeCourt();
  await q("DELETE FROM cpt_demandes WHERE expire_le<?", [maintenant() - JOUR]);
  await q("INSERT INTO cpt_demandes(secret,code,machine,nom,version,expire_le) VALUES(?,?,?,?,?,?)", [empreinte(secret), code, pc.machine, pc.nom, pc.version, maintenant() + DUREE_DEMANDE]);
  return { demande: secret, code, expire_dans: DUREE_DEMANDE, intervalle: 3 };
}
/** @param {string} saisie */
export async function lireDemande(saisie) {
  const code = lireCodeCourt(saisie);
  return code ? (await q("SELECT code,nom,version,etat FROM cpt_demandes WHERE code=? AND etat='attente' AND expire_le>?", [code, maintenant()]))[0] : undefined;
}
/** @param {string} code @param {string} compte @param {boolean} accepte */
export async function trancher(code, compte, accepte) {
  const [d] = await q("UPDATE cpt_demandes SET etat=?, compte=? WHERE code=? AND etat='attente' AND expire_le>? RETURNING nom", [accepte ? "acceptee" : "refusee", compte, code, maintenant()]);
  if (!d) throw new Refus("demande_perimee", "Cette demande n'est plus en attente. Recommencez depuis LCPI.", 410);
  return d;
}
/** @param {string} secret Interrogé par LCPI. Le jeton ne se remet qu'une fois. */
export async function suivre(secret) {
  const [d] = await q("SELECT * FROM cpt_demandes WHERE secret=?", [empreinte(String(secret ?? ""))]);
  if (!d || d.etat === "servie" || (d.etat === "attente" && Number(d.expire_le) <= maintenant())) return { etat: "expiree" };
  if (d.etat !== "acceptee") return { etat: d.etat };
  const [prise] = await q("UPDATE cpt_demandes SET etat='servie' WHERE secret=? AND etat='acceptee' RETURNING *", [d.secret]);
  if (!prise) return { etat: "expiree" };
  const cle = jeton();
  const place = await placer(d.compte, d, cle);
  await noter(d.compte, "ordinateur connecté", d.nom);
  // La clé du serveur peut manquer un moment : la connexion tient quand même, la licence viendra à la prochaine synchronisation.
  const suite = await reponse(place, d.machine).catch((e) => {
    if (e instanceof Refus) return { licence: null, etat: e.code, message: e.message };
    throw e;
  });
  return { ...suite, etat: "acceptee", droit: suite.etat, jeton: cle, compte: await resume(d.compte) };
}

/** Le poste désigné par son jeton. @param {string} secret @param {any} poste */
async function posteDe(secret, poste) {
  const pc = lirePoste(poste);
  const [p] = await q("SELECT * FROM cpt_postes WHERE jeton=? AND jeton<>''", [empreinte(String(secret ?? ""))]);
  if (!p || Number(p.libere_le) || p.machine !== pc.machine) {
    throw new Refus("poste_libere", "Cet ordinateur n'est plus relié à votre compte. Reconnectez LCPI pour retrouver votre licence.", 401);
  }
  return { p, pc };
}

/** @param {string} secret @param {any} poste */
export async function synchroniser(secret, poste) {
  const { p, pc } = await posteDe(secret, poste);
  await limiter(`synchro:${p.id}`, 60, 3600);
  const [connu] = p.droit ? await q("SELECT * FROM cpt_droits WHERE id=? AND revoque_le=0", [p.droit]) : [];
  const tenu = connu && Number(connu.fin) > maintenant() ? connu : undefined;
  if (connu && !tenu) {
    // Fin naturelle : la copie du poste garde sa période de grâce. Seul un droit plus récent la remplace.
    const [{ n }] = await q(`SELECT COUNT(*) AS n FROM cpt_droits WHERE compte=? AND ${EN_COURS}`, [p.compte, maintenant()]);
    if (!Number(n)) return { licence: null, etat: "echue", message: "Votre licence est arrivée à son terme. Vos travaux restent ouvrables et exportables.", compte: await resume(p.compte) };
  }
  if (tenu) await q("UPDATE cpt_postes SET vu_le=?, version=?, nom=? WHERE id=?", [maintenant(), pc.version, pc.nom, p.id]);
  const place = tenu ? { droit: tenu } : await placer(p.compte, pc, "");
  return { ...(await reponse(place, pc.machine)), compte: await resume(p.compte) };
}

/** @param {string} secret @param {any} poste */
export async function deconnecter(secret, poste) {
  const { p } = await posteDe(secret, poste);
  await q("UPDATE cpt_postes SET libere_le=?, jeton='', droit='' WHERE id=?", [maintenant(), p.id]);
  await noter(p.compte, "ordinateur déconnecté", p.nom);
}

/** @param {string} compte @param {string} id Depuis la page du compte. */
export async function liberer(compte, id) {
  const depuis = maintenant() - 30 * JOUR;
  const [{ n }] = await q("SELECT COUNT(*) AS n FROM cpt_journal WHERE compte=? AND action='ordinateur libéré' AND le>?", [compte, depuis]);
  if (Number(n) >= LIBERATIONS) throw new Refus("trop_de_liberations", `Vous avez déjà libéré ${LIBERATIONS} ordinateurs en trente jours. Écrivez-nous pour aller plus loin.`, 429);
  const [p] = await q("UPDATE cpt_postes SET libere_le=?, jeton='', droit='' WHERE id=? AND compte=? AND libere_le=0 RETURNING nom", [maintenant(), id, compte]);
  if (!p) throw new Refus("poste_absent", "Cet ordinateur est introuvable ou déjà libéré.", 404);
  await noter(compte, "ordinateur libéré", p.nom);
  return p.nom;
}

/** Fichier de licence pour un ordinateur sans Internet. @param {string} compte @param {string} droitId @param {any} poste */
export async function fichierHorsLigne(compte, droitId, poste) {
  await limiter(`hors-ligne:${compte}`, 10, 3600);
  const pc = lirePoste(poste);
  const [futur] = await q("SELECT debut FROM cpt_droits WHERE id=? AND compte=?", [droitId, compte]);
  if (futur) pasAvant(futur.debut);
  const [droit] = await q(`SELECT * FROM cpt_droits WHERE id=? AND compte=? AND ${EN_COURS}`, [droitId, compte, maintenant()]);
  if (!droit) throw new Refus("droit_absent", "Cette licence n'est plus en vigueur.", 410);
  await emission();
  if (!(await occuper(compte, droit.id, pc, ""))) throw await complet(droit.id);
  await noter(compte, "fichier hors ligne remis", pc.nom);
  return signerPour(droit, pc.machine, true);
}
