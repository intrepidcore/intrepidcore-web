// Essais du service de compte, sur une base SQLite jetable et une clé racine d'essai.
// Usage : npm run essais
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

const racine = randomBytes(32);
const L0 = await import("../../src/lib/compte/licence.mjs");
process.env.COMPTES_RACINE_ESSAI = L0.publiqueDe(racine);
process.env.COMPTES_BASE_LOCALE = path.join(mkdtempSync(path.join(tmpdir(), "comptes-")), "essai.sqlite3");
process.env.COMPTES_COFFRE = randomBytes(32).toString("base64");
// Relu après la pose des réglages : la racine d'essai se lit au chargement du module.
L0.RACINE.publique = process.env.COMPTES_RACINE_ESSAI;

const B = await import("../../src/lib/compte/base.mjs");
const C = await import("../../src/lib/compte/codes.mjs");
const K = await import("../../src/lib/compte/coffre.mjs");
const A = await import("../../src/lib/compte/comptes.mjs");
const P = await import("../../src/lib/compte/postes.mjs");

const refus = (/** @type {string} */ code) => (/** @type {any} */ e) => e instanceof B.Refus && e.code === code;
const JOUR = 86_400;
const pc = (/** @type {string} */ id, nom = `PC-${id}`) => ({ machine: C.afficherMachine(C.codeMachine(id)), nom, version: "0.1.3" });
const vieillir = (/** @type {string} */ sql, /** @type {any[]} */ v = []) => B.q(sql, v);
let numero = 0;

/** Compte avec une licence de test et son code. */
async function testeur(places = 1, fin = B.maintenant() + 80 * JOUR) {
  numero += 1;
  const { compte } = await A.assurer(`testeur${numero}@essai.test`, `Testeur ${numero}`, "beta");
  const { droit } = await P.accorder({ compte: compte.id, palier: "beta", debut: B.maintenant() - 60, fin, places, source: "beta", reference: `BT-${numero}` });
  return { compte, droit, code: (await P.nouveauCodePour(droit.id)).affiche };
}

test("le certificat public de la cérémonie du 16 décembre se vérifie ici comme dans LCPI", () => {
  // Signé par l'outil hors ligne, dans un autre langage : même forme canonique, à l'octet près.
  const certificat = {
    schema: "lcpi.certificat.v1", certificat_id: "cert-emission-2026-12", cle_emission_id: "emission-2026-12",
    cle_emission: "685c5b52232aa0b9ce423ac4b9763c6712e0ec8b894ca1048599ebc6e62f3911", valide_du: 1797379200, valide_au: 1812931199,
    proof: { alg: "Ed25519", key_id: "ic-racine-2026", signature: "NX6hpO9114gcIokODdJOdBTqWMVzPfebRXbIHwjn3o97kzrh7OMS39+EOhH1vM/GxK7hRKAto5/VBEpt/WnyAA==" },
  };
  const vraieRacine = "af85b8f62cd72c1afb059621631360cd6edef431f60ca8a1baa7b8cb15d86655";
  assert.ok(L0.authentique(certificat, vraieRacine));
  assert.ok(!L0.authentique({ ...certificat, valide_au: certificat.valide_au + 1 }, vraieRacine));
});

test("un code se relit malgré la casse et les espaces, et une faute se voit", () => {
  const { affiche, code } = C.nouveauCode(Buffer.from("secret"), "aa");
  assert.match(affiche, /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/);
  assert.equal(C.lireCode(` ${affiche.toLowerCase().replaceAll("-", " ")} `), code);
  let vues = 0;
  for (let i = 0; i < 16; i++) for (const s of C.ALPHABET) if (s !== code[i]) vues += C.lireCode(code.slice(0, i) + s + code.slice(i + 1)) ? 0 : 1;
  assert.equal(vues, 16 * 31, "chaque erreur sur un signe est détectée");
  assert.equal(C.lireCode("ABCD"), "");
  const m = C.codeMachine("guid");
  assert.equal(C.lireMachine(C.afficherMachine(m)), m);
  assert.equal(C.lireMachine(m), m);
});

test("avant la cérémonie, le service refuse et le code reste intact", async () => {
  const { code } = await testeur();
  await assert.rejects(P.activer(code, pc("avant"), "ip0"), refus("service_ferme"));
  assert.equal((await K.etatCle()).etape, "absente");
  const [l] = await B.q("SELECT utilise_le FROM cpt_codes ORDER BY cree_le DESC LIMIT 1");
  assert.equal(Number(l.utilise_le), 0);
});

test("la clé du serveur se certifie par la racine, et par elle seule", async () => {
  await K.creerCle();
  const pub = await K.fichierPublic();
  assert.equal(pub.graine_chiffree, "");
  const [rangee] = await B.q("SELECT privee FROM cpt_cles");
  assert.ok(rangee.privee.length > 60 && !rangee.privee.includes(pub.cle_publique));
  const corps = { schema: "lcpi.certificat.v1", certificat_id: `cert-${pub.cle_id}`, cle_emission_id: pub.cle_id, cle_emission: pub.cle_publique, valide_du: B.maintenant() - 60, valide_au: B.maintenant() + 180 * JOUR };
  const bon = L0.signer(corps, L0.clePrivee(racine), "ic-racine-2026");
  await assert.rejects(K.deposerCertificat(JSON.stringify(L0.signer(corps, L0.clePrivee(randomBytes(32)), "ic-racine-2026"))), refus("certificat_refuse"));
  await assert.rejects(K.deposerCertificat(JSON.stringify({ ...bon, valide_au: bon.valide_au + 1 })), refus("certificat_refuse"));
  await assert.rejects(K.deposerCertificat("pas du json"), refus("certificat_illisible"));
  const autre = L0.signer({ ...corps, cle_emission: "00".repeat(32) }, L0.clePrivee(racine), "ic-racine-2026");
  await assert.rejects(K.deposerCertificat(JSON.stringify(autre)), refus("certificat_autre"));
  await K.deposerCertificat(JSON.stringify(bon));
  assert.equal((await K.etatCle()).etape, "prete");
});

test("le code active la licence, une seule fois, sur un seul ordinateur", async () => {
  const { code, compte, droit } = await testeur();
  const r = await P.activer(code, pc("a"), "ip1");
  const { droit: d, certificat } = r.licence;
  assert.equal(d.machine, C.codeMachine("a"));
  assert.equal(d.tier, "beta");
  assert.equal(d.subject.holder_id, droit.reference);
  assert.equal(d.expires_at, Number(droit.fin), "près du terme, la copie va jusqu'au bout");
  const loin = await testeur(1, B.maintenant() + 200 * JOUR);
  const copie = (await P.activer(loin.code, pc("loin"), "ip1")).licence.droit;
  assert.equal(copie.expires_at - copie.issued_at, 60 * JOUR);
  assert.ok(L0.authentique(certificat, L0.RACINE.publique) && L0.authentique(d, certificat.cle_emission));
  assert.ok(!L0.authentique({ ...d, machine: C.codeMachine("b") }, certificat.cle_emission), "changer d'ordinateur casse la signature");
  // Réponse perdue : le même ordinateur retrouve la même licence.
  assert.equal((await P.activer(code, pc("a"), "ip1")).licence.droit.serie, d.serie);
  await assert.rejects(P.activer(code, pc("b"), "ip1"), refus("code_utilise"));
  assert.equal((await P.droitsDe(compte.id)).postes.length, 1);
});

test("deux ordinateurs ne prennent jamais la même place en même temps", async () => {
  const { droit, compte } = await testeur();
  const { compte: c2 } = { compte };
  const connexions = [];
  for (const id of ["x1", "x2", "x3", "x4"]) {
    const d = await P.demander(pc(id), `ip-${id}`);
    await P.trancher(d.code, c2.id, true);
    connexions.push(P.suivre(d.demande));
  }
  const etats = await Promise.all(connexions);
  assert.equal(etats.filter((e) => e.licence).length, 1);
  assert.equal(etats.filter((e) => e.droit === "place_prise").length, 3);
  assert.equal((await B.q("SELECT COUNT(*) AS n FROM cpt_postes WHERE droit=? AND libere_le=0", [droit.id]))[0].n, 1);
});

test("un code mal écrit, inconnu, expiré, remplacé ou révoqué est refusé avec sa raison", async () => {
  await assert.rejects(P.activer("AAAA-AAAA-AAAA-AAAB", pc("c"), "ip2"), refus("code_mal_ecrit"));
  await assert.rejects(P.activer(C.nouveauCode(Buffer.from("autre")).affiche, pc("c"), "ip2"), refus("code_inconnu"));
  const t = await testeur();
  const neuf = (await P.nouveauCodePour(t.droit.id)).affiche;
  await assert.rejects(P.activer(t.code, pc("c"), "ip2"), refus("code_inconnu"));
  await vieillir("UPDATE cpt_codes SET expire_le=1 WHERE droit=?", [t.droit.id]);
  await assert.rejects(P.activer(neuf, pc("c"), "ip2"), refus("code_expire"));
  const u = await testeur();
  await P.revoquer(u.droit.id, "essai");
  await assert.rejects(P.activer(u.code, pc("c"), "ip2"), refus("droit_echu"));
  await assert.rejects(P.activer(u.code, { machine: "PC-FAUX" }, "ip2"), refus("machine"));
});

test("avant son premier jour, une licence n'est ni activée ni servie, et le code reste intact", async () => {
  const { compte, code, droit } = await testeur();
  await vieillir("UPDATE cpt_droits SET debut=? WHERE id=?", [B.maintenant() + JOUR, droit.id]);
  await assert.rejects(P.activer(code, pc("tot"), "ip90"), refus("pas_commence"));
  await assert.rejects(P.fichierHorsLigne(compte.id, droit.id, pc("tot")), refus("pas_commence"));
  const d = await P.demander(pc("tot"), "ip90");
  await P.trancher(d.code, compte.id, true);
  const r = await P.suivre(d.demande);
  assert.deepEqual([r.droit, r.licence], ["gratuit", null]);
  await vieillir("UPDATE cpt_droits SET debut=? WHERE id=?", [B.maintenant() - 1, droit.id]);
  assert.equal((await P.synchroniser(r.jeton, pc("tot"))).licence.droit.tier, "beta");
  assert.equal((await P.activer(code, pc("tot"), "ip90")).licence.droit.tier, "beta");
});

test("la connexion par le navigateur relie l'ordinateur ; sans licence, il reste au palier gratuit", async () => {
  const { compte } = await A.assurer("gratuit@essai.test", "Libre", "inscription");
  const d = await P.demander(pc("g", "Portable"), "ip3");
  assert.match(d.code, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  assert.deepEqual(await P.suivre(d.demande), { etat: "attente" });
  assert.equal((await P.lireDemande(d.code.toLowerCase())).nom, "Portable");
  await P.trancher(d.code, compte.id, true);
  const r = await P.suivre(d.demande);
  assert.deepEqual([r.etat, r.droit, r.licence, r.compte.courriel], ["acceptee", "gratuit", null, "gratuit@essai.test"]);
  assert.deepEqual(await P.suivre(d.demande), { etat: "expiree" }, "le jeton ne se remet qu'une fois");
  await assert.rejects(P.trancher(d.code, compte.id, true), refus("demande_perimee"));
  // Une licence accordée plus tard arrive seule à la synchronisation.
  await P.accorder({ compte: compte.id, palier: "pro", debut: B.maintenant() - 1, fin: B.maintenant() + 365 * JOUR, source: "achat", reference: "ACH-1" });
  const s = await P.synchroniser(r.jeton, pc("g", "Portable"));
  assert.equal(s.licence.droit.tier, "pro");
  assert.deepEqual(s.licence.droit.limits, {});
  const refusee = await P.demander(pc("h"), "ip3");
  await P.trancher(refusee.code, compte.id, false);
  assert.deepEqual(await P.suivre(refusee.demande), { etat: "refusee" });
});

test("la synchronisation renouvelle, et la révocation atteint l'ordinateur", async () => {
  const { code, droit, compte } = await testeur(1, B.maintenant() + 200 * JOUR);
  const r = await P.activer(code, pc("s"), "ip4");
  assert.equal((await P.synchroniser(r.jeton, pc("s"))).etat, "a_jour");
  await vieillir("UPDATE cpt_licences SET expire_le=? WHERE droit=?", [B.maintenant() + 10 * JOUR, droit.id]);
  const s = await P.synchroniser(r.jeton, pc("s"));
  assert.equal(s.etat, "renouvelee");
  assert.ok(s.licence.droit.serie > r.licence.droit.serie);
  await assert.rejects(P.synchroniser(r.jeton, pc("autre")), refus("poste_libere"), "un jeton copié ne sert pas ailleurs");
  await P.revoquer(droit.id, "sortie du programme");
  assert.deepEqual((await P.synchroniser(r.jeton, pc("s"))).etat, "gratuit");
  const [p] = (await P.droitsDe(compte.id)).postes;
  await P.liberer(compte.id, p.id);
  await assert.rejects(P.synchroniser(r.jeton, pc("s")), refus("poste_libere"));
});

test("une licence arrivée à son terme garde sa période de grâce, puis cède à une nouvelle", async () => {
  const { code, droit, compte } = await testeur();
  const r = await P.activer(code, pc("t"), "ip8");
  await vieillir("UPDATE cpt_droits SET fin=? WHERE id=?", [B.maintenant() - 10, droit.id]);
  const s = await P.synchroniser(r.jeton, pc("t"));
  assert.deepEqual([s.etat, s.licence], ["echue", null], "« échue » ne retire rien du poste");
  await P.accorder({ compte: compte.id, palier: "pro", debut: B.maintenant() - 1, fin: B.maintenant() + 365 * JOUR, source: "achat", reference: "ACH-2" });
  assert.equal((await P.synchroniser(r.jeton, pc("t"))).licence.droit.tier, "pro");
});

test("changer d'ordinateur se fait depuis le compte, trois fois par mois", async () => {
  const { code, compte, droit } = await testeur();
  await P.activer(code, pc("v0"), "ip5");
  for (let i = 1; i <= 3; i++) {
    const [p] = (await P.droitsDe(compte.id)).postes;
    await P.liberer(compte.id, p.id);
    const d = await P.demander(pc(`v${i}`), "ip5");
    await P.trancher(d.code, compte.id, true);
    assert.ok((await P.suivre(d.demande)).licence);
  }
  const [p] = (await P.droitsDe(compte.id)).postes;
  await assert.rejects(P.liberer(compte.id, p.id), refus("trop_de_liberations"));
  await assert.rejects(P.liberer("un-autre-compte", p.id), refus("poste_absent"));
  await assert.rejects(P.fichierHorsLigne(compte.id, droit.id, pc("v9")), refus("place_prise"));
});

test("sans Internet, le fichier court jusqu'à la fin du droit", async () => {
  const fin = B.maintenant() + 87 * JOUR;
  const { compte, droit } = await testeur(1, fin);
  const l = await P.fichierHorsLigne(compte.id, droit.id, pc("loin"));
  assert.equal(l.droit.expires_at, fin);
  assert.equal(l.droit.machine, C.codeMachine("loin"));
  await assert.rejects(P.fichierHorsLigne("autre", droit.id, pc("loin")), refus("droit_absent"));
});

test("accorder deux fois la même référence ne crée qu'un droit", async () => {
  const { compte } = await testeur();
  const d = { compte: compte.id, palier: "beta", debut: 1, fin: B.maintenant() + JOUR, source: "beta", reference: "BT-double" };
  assert.equal((await P.accorder(d)).nouveau, true);
  assert.equal((await P.accorder(d)).nouveau, false);
  await assert.rejects(P.accorder({ ...d, reference: "x", palier: "starter" }), refus("palier"));
});

test("le mot de passe se choisit par le lien reçu, une seule fois", async () => {
  const { compte, nouveau } = await A.assurer("mot@essai.test", "Mot", "inscription");
  assert.ok(nouveau);
  await assert.rejects(A.connecter("mot@essai.test", "nimporte quoi", "ip6"), refus("identifiants"));
  const lien = await A.creerLien(compte.id, "mot_de_passe", 3600);
  await assert.rejects(A.choisirMotDePasse(lien, "court"), refus("mot_court"));
  await assert.rejects(A.choisirMotDePasse(lien, "aaaaaaaaaaaa"), refus("mot_faible"));
  assert.ok(await A.lireLien(lien, "mot_de_passe"), "un mot de passe refusé ne brûle pas le lien");
  const r = await A.choisirMotDePasse(lien, "une phrase assez longue");
  assert.equal(r.change, false);
  assert.ok(Number(r.compte.verifie_le) > 0);
  await assert.rejects(A.choisirMotDePasse(lien, "une autre phrase longue"), refus("lien_perime"));
  assert.equal((await A.connecter("mot@essai.test", "une phrase assez longue", "ip6")).id, compte.id);
  const session = await A.ouvrirSession(compte.id);
  const autre = await A.creerLien(compte.id, "mot_de_passe", 3600);
  assert.equal((await A.choisirMotDePasse(autre, "encore une phrase longue")).change, true);
  assert.equal(await A.lireSession(session), undefined, "changer de mot de passe ferme les sessions");
  const vieux = await A.creerLien(compte.id, "mot_de_passe", -1);
  assert.equal(await A.lireLien(vieux, "mot_de_passe"), undefined);
});

test("les essais répétés sont freinés", async () => {
  for (let i = 0; i < 10; i++) await assert.rejects(A.connecter("cible@essai.test", "faux", `ip-${i}`), refus("identifiants"));
  await assert.rejects(A.connecter("cible@essai.test", "faux", "ip-z"), refus("trop_de_tentatives"));
});

test("Google relie sans permettre de prendre le compte d'un autre", async () => {
  const g = { sub: "g-1", courriel: "marie@gmail.com", verifie: true, autorite: true, nom: "Marie" };
  const a = await A.parGoogle(g);
  assert.ok(a.nouveau && Number(a.compte.verifie_le));
  assert.equal((await A.parGoogle({ ...g, courriel: "change@gmail.com" })).compte.id, a.compte.id, "l'identifiant Google prime");
  await assert.rejects(A.parGoogle({ ...g, sub: "g-2" }), refus("google_autre"));
  await assert.rejects(A.parGoogle({ ...g, sub: "g-3", courriel: "x@y.test", verifie: false }), refus("google_adresse"));
  // Compte confirmé par mot de passe, adresse que Google ne gère pas : il faut d'abord se connecter.
  await assert.rejects(A.parGoogle({ sub: "g-4", courriel: "mot@essai.test", verifie: true, autorite: false, nom: "" }), refus("google_a_relier"));
  await assert.rejects(A.delierGoogle(a.compte), refus("dernier_acces"));
  // Testeur invité, jamais connecté : Google suffit à ouvrir son compte.
  const { compte } = await testeur();
  assert.equal((await A.parGoogle({ sub: "g-5", courriel: compte.courriel, verifie: true, autorite: false, nom: "" })).compte.id, compte.id);
});

test("changer d'adresse demande un clic à la nouvelle adresse", async () => {
  const { compte } = await A.assurer("avant@essai.test", "Avant", "inscription");
  const lien = await A.creerLien(compte.id, "courriel", 3600, "apres@essai.test");
  await assert.rejects(A.choisirMotDePasse(lien, "une phrase assez longue"), refus("lien_perime"), "un lien ne sert qu'à son usage");
  const r = await A.changerCourriel(lien);
  assert.deepEqual([r.ancien, r.compte.courriel], ["avant@essai.test", "apres@essai.test"]);
  const pris = await A.creerLien(compte.id, "courriel", 3600, "mot@essai.test");
  await assert.rejects(A.changerCourriel(pris), refus("adresse_prise"));
});

test("supprimer le compte efface tout, l'export ne montre aucun secret", async () => {
  const { code, compte } = await testeur();
  const r = await P.activer(code, pc("fin"), "ip7");
  await A.ouvrirSession(compte.id);
  const texte = JSON.stringify(await A.exporter(compte.id));
  assert.ok(texte.includes(compte.courriel) && texte.includes("PC-fin"));
  for (const secret of [r.jeton, C.empreinte(r.jeton), code.replaceAll("-", "")]) assert.ok(!texte.includes(secret));
  await A.supprimer(compte.id);
  for (const t of ["comptes", "sessions", "liens", "postes", "licences", "droits", "journal"]) {
    const [{ n }] = await B.q(`SELECT COUNT(*) AS n FROM cpt_${t} WHERE ${t === "comptes" ? "id" : "compte"}=?`, [compte.id]);
    assert.equal(Number(n), 0, t);
  }
  await assert.rejects(P.synchroniser(r.jeton, pc("fin")), refus("poste_libere"));
});
