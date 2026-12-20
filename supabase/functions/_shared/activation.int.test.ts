// Essais d'intégration contre une VRAIE base Supabase de test (SUPABASE_DB_URL). Ignorés sans cette variable.
// Tout se déroule dans une transaction annulée à la fin : aucune donnée ne reste dans le projet.
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { traiterActivation, type Deps } from "./activer.ts";
import { emettreCleEtEnvoyer } from "./emettre.ts";
import { SCHEMA_CERTIFICAT, signer, verifierChaine, type Certificat, type Licence, type Tarifs } from "./licence.ts";
import tarifs from "./tarifs.gen.json" with { type: "json" };

const URL_BASE = process.env.SUPABASE_DB_URL;
const b64 = (b: ArrayBuffer) => Buffer.from(b).toString("base64");
const FORMAT = /^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){3}$/;
const M1 = "00112233445566778899aabbccddeeff", M2 = "ffeeddccbbaa99887766554433221100", M3 = "0123456789abcdef0123456789abcdef";
const USER = "00000000-0000-0000-0000-0000000000f1";

describe.skipIf(!URL_BASE)("A3 sur le vrai projet de test (transaction annulée)", () => {
  let c: pg.Client; let deps: Deps; let racinePub: string;
  const mails: { a: string; sujet: string; texte: string; html: string }[] = [];
  const dernierMail = () => mails[mails.length - 1];
  const cleDuMail = () => dernierMail().texte.match(/\b[2-9A-HJ-NP-Z]{4}(?:-[2-9A-HJ-NP-Z]{4}){3}\b/)![0];
  const sql = async (q: string, p: unknown[] = []) => (await c.query(q, p)).rows;

  const rpc: Deps["rpc"] = async (nom, params) => {
    const cles = Object.keys(params);
    await c.query("savepoint s");
    try {
      const r = await c.query(`select public.${nom}(${cles.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as r`, cles.map((k) => params[k]));
      await c.query("release s");
      return { data: r.rows[0].r, error: null };
    } catch (e) {
      await c.query("rollback to s");
      return { data: null, error: { message: (e as Error).message } };
    }
  };
  const emettre = (o: Partial<Parameters<typeof emettreCleEtEnvoyer>[0]> = {}) => emettreCleEtEnvoyer(
    { compte: { id: USER, email: "essai@intrepidcore.test", prenom: "Essai" }, commandeId: null, offre: "starter", periode: "annuel", finPeriode: null, ...o },
    { rpc, hmacSecret: deps.hmacSecret, mailer: { envoyer: async (m) => { mails.push(m); } } },
  );
  const activer = (cle: string, machine = M1, ip = "203.0.113.7") => traiterActivation({ cle, code_machine: machine, version: "0.1.0" }, ip, deps);

  beforeAll(async () => {
    c = new pg.Client({ connectionString: URL_BASE, ssl: /127\.0\.0\.1|localhost/.test(URL_BASE!) ? false : { rejectUnauthorized: false } });
    await c.connect();
    await c.query("begin");
    const racine = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
    const em = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
    racinePub = b64(await crypto.subtle.exportKey("raw", racine.publicKey));
    const now = Math.floor(Date.now() / 1000);
    const certificat = await signer<Certificat>({ schema: SCHEMA_CERTIFICAT, key_id: "em-t", public_key: b64(await crypto.subtle.exportKey("raw", em.publicKey)), issuer: "r", not_before: now - 5, expires_at: now + 90 * 86400 }, "r", racine.privateKey);
    deps = { rpc, hmacSecret: "h".repeat(40), emetteur: { keyId: "em-t", cle: em.privateKey }, certificat, tarifs: tarifs as unknown as Tarifs };
    await c.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, 'essai@intrepidcore.test',
      '{"pays":"TG","nom":"Essai","prenom":"Essai","indicatif":"+228","telephone":"+22890000077","cgu":"true"}')`, [USER]);
  });
  afterAll(async () => { await c?.query("rollback"); await c?.end(); });

  let cleStarter = "";
  it("Starter : une demande envoie un mail avec une clé de 16 caractères ; la base ne garde que l'empreinte (CA6, CA9)", async () => {
    const r = await emettre();
    expect(r.status).toBe(200);
    expect(mails).toHaveLength(1);
    expect(dernierMail().a).toBe("essai@intrepidcore.test");
    expect(dernierMail().sujet).toBe("Votre clé d'activation LCPI");
    cleStarter = cleDuMail();
    expect(cleStarter).toMatch(FORMAT);
    expect(dernierMail().texte).not.toMatch(/https?:\/\//);
    expect(dernierMail().html).not.toMatch(/https?:\/\//);
    const lignes = await sql("select c::text as t, quatre_derniers, statut, expire_le > now() + interval '29 days' as trente from public.cles c where compte_id = $1", [USER]);
    expect(lignes).toHaveLength(1);
    const brut = cleStarter.replace(/-/g, "");
    expect(lignes[0].t).not.toContain(brut);
    expect(lignes[0].t).not.toContain(cleStarter);
    expect(lignes[0].quatre_derniers).toBe(brut.slice(-4));
    expect(lignes[0].statut).toBe("envoyee");
    expect(lignes[0].trente).toBe(true);
    const journal = await sql("select details::text t from public.journal where compte_id = $1", [USER]);
    expect(journal.map((j) => j.t).join()).not.toContain(brut);
  });

  it("une deuxième demande Starter dans la minute est refusée (429)", async () => {
    expect((await emettre()).status).toBe(429);
  });

  it("activer (200) : licence liée au poste, vérifiée jusqu'à la racine, limites Starter", async () => {
    const res = await activer(cleStarter.toLowerCase().replace(/-/g, " "));
    expect(res.status).toBe(200);
    const { licence, certificat } = res.body as { licence: Licence; certificat: Certificat };
    expect(await verifierChaine(licence, certificat, racinePub, Math.floor(Date.now() / 1000))).toBe("ok");
    expect(licence.tier).toBe("starter");
    expect(licence.machine).toBe(M1);
    expect(licence.copy_serial).toBe(1);
    expect(licence.limits).toEqual({ max_aep_nodes: 50, max_drainage_nodes: 15, max_struct_elements: 100 });
    expect(licence.expires_at - licence.issued_at).toBe(60 * 86400);
    const [cle] = await sql("select statut, expire_le, activee_le is not null a from public.cles where compte_id = $1", [USER]);
    expect(cle).toMatchObject({ statut: "active", expire_le: null, a: true });
  });

  it("même poste : réactivation, numéro de copie suivant (200)", async () => {
    const res = await activer(cleStarter);
    expect(res.status).toBe(200);
    expect((res.body.licence as Licence).copy_serial).toBe(2);
  });

  it("autre poste : 409 avec un numéro de demande valable 15 minutes, le même à la relance (CA13, première moitié)", async () => {
    const a = await activer(cleStarter, M2);
    expect(a.status).toBe(409);
    expect(a.body.etat).toBe("autre_poste");
    expect(String(a.body.demande)).toMatch(/^[0-9a-f-]{36}$/);
    const b = await activer(cleStarter, M2);
    expect(b.body.demande).toBe(a.body.demande);
    const [d] = await sql("select statut, expire_le between now() + interval '14 minutes' and now() + interval '15 minutes 1 second' ok from public.demandes_transfert where id = $1", [a.body.demande]);
    expect(d).toMatchObject({ statut: "en_attente", ok: true });
    expect((await sql("select count(*)::int n from public.postes where actif and cle_id = (select id from public.cles where compte_id = $1)", [USER]))[0].n).toBe(1);
  });

  it("CA14 : cinq essais faux répondent 404, le sixième 429 avec attente de 15 minutes, même avec la bonne clé", async () => {
    for (let i = 0; i < 5; i++) expect((await activer("ABCD-EFGH-JKLM-NP2" + (i + 3), M3, "198.51.100.5")).status).toBe(404);
    const sixieme = await activer("ABCD-EFGH-JKLM-NP29", M3, "198.51.100.5");
    expect(sixieme.status).toBe(429);
    const apres = new Date(String(sixieme.body.reessayer_apres)).getTime();
    expect(apres - Date.now()).toBeGreaterThan(14 * 60_000);
    expect(apres - Date.now()).toBeLessThan(15 * 60_000 + 5_000);
    // la bonne clé est refusée aussi pendant l'attente, depuis ce poste comme depuis cette adresse
    expect((await activer(cleStarter, M3, "198.51.100.5")).status).toBe(429);
    expect((await activer(cleStarter, M1, "198.51.100.5")).status).toBe(429);
    expect((await activer(cleStarter, M3, "192.0.2.1")).status).toBe(429);
    // un autre poste depuis une autre adresse n'est pas touché
    expect((await activer(cleStarter, M1, "192.0.2.77")).status).toBe(200);
  });

  it("clé expirée (410), abonnement terminé (402), clé révoquée (402)", async () => {
    mails.length = 0;
    await emettre({ offre: "pro", periode: "annuel", finPeriode: new Date(Date.now() + 200 * 864e5), remplace: null });
    const exp = cleDuMail();
    await sql("update public.cles set expire_le = now() - interval '1 day' where compte_id = $1 and offre = 'pro'", [USER]);
    const r = await activer(exp, M1, "192.0.2.10");
    expect(r.status).toBe(410);
    expect((await sql("select statut from public.cles where offre = 'pro' and compte_id = $1", [USER]))[0].statut).toBe("expiree");

    await emettre({ offre: "etudiant", periode: "annuel", finPeriode: new Date(Date.now() + 200 * 864e5) });
    const fin = cleDuMail();
    await sql("update public.cles set fin_periode = now() - interval '1 hour' where compte_id = $1 and offre = 'etudiant'", [USER]);
    expect((await activer(fin, M1, "192.0.2.11")).status).toBe(402);

    await emettre({ offre: "max", periode: "mensuel", finPeriode: new Date(Date.now() + 20 * 864e5) });
    const rev = cleDuMail();
    await sql("update public.cles set statut = 'revoquee' where compte_id = $1 and offre = 'max'", [USER]);
    expect((await activer(rev, M1, "192.0.2.12")).status).toBe(402);
  });

  it("la copie ne dépasse jamais la période payée ; le mensuel dure 30 jours ; la limite du certificat est respectée", async () => {
    await emettre({ offre: "pro", periode: "annuel", finPeriode: new Date(Date.now() + 10 * 864e5) });
    const court = await activer(cleDuMail(), M2, "192.0.2.20");
    const l1 = court.body.licence as Licence;
    expect(Math.round((l1.expires_at - l1.issued_at) / 86400)).toBe(10);
    expect(l1.limits.max_aep_nodes).toBeNull();

    await emettre({ offre: "max", periode: "mensuel", finPeriode: new Date(Date.now() + 100 * 864e5) });
    const m = await activer(cleDuMail(), M2, "192.0.2.21");
    const l2 = m.body.licence as Licence;
    expect(l2.tier).toBe("max");
    expect(l2.expires_at - l2.issued_at).toBe(30 * 86400);

    await emettre({ offre: "etudiant", periode: "annuel", finPeriode: new Date(Date.now() + 300 * 864e5) });
    const certCourt: Deps = { ...deps, certificat: { ...deps.certificat, expires_at: Math.floor(Date.now() / 1000) + 5 * 86400 } };
    const e = await traiterActivation({ cle: cleDuMail(), code_machine: M2, version: "0.1.0" }, "192.0.2.22", certCourt);
    const l3 = e.body.licence as Licence;
    expect(Math.round((l3.expires_at - l3.issued_at) / 86400)).toBe(5);
  });

  it("nouvelle clé : remplace l'ancienne, l'ancienne devient inconnue, le poste activé reste", async () => {
    const premiere = await emettre({ offre: "pro", periode: "annuel", finPeriode: new Date(Date.now() + 300 * 864e5) });
    const ancienne = cleDuMail();
    const id = premiere.body.cle_id as string;
    expect((await activer(ancienne, M1, "192.0.2.30")).status).toBe(200);
    const r = await emettre({ offre: "pro", periode: "annuel", finPeriode: new Date(Date.now() + 300 * 864e5), remplace: id });
    expect(r.status).toBe(200);
    const nouvelle = cleDuMail();
    expect(nouvelle).not.toBe(ancienne);
    expect((await activer(ancienne, M1, "192.0.2.31")).status).toBe(404);
    const re = await activer(nouvelle, M1, "192.0.2.32");
    expect(re.status).toBe(200);
    expect((re.body.licence as Licence).copy_serial).toBe(2); // le poste déjà activé est resté, la numérotation continue
    expect((await activer(nouvelle, M2, "192.0.2.33")).status).toBe(409);
  });
});
