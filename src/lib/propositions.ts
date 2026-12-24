import "server-only";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomInt } from "node:crypto";
import { list, put } from "@vercel/blob";
import nodemailer from "nodemailer";
import { CONSENTEMENT, DOMAINES, FORMES, type Valeurs } from "@/lib/partenariat";

/**
 * Réception des propositions de partenariat.
 *
 * 1. La proposition est écrite dans un espace de stockage privé. Tant que cette
 *    écriture n'a pas réussi, rien n'est annoncé comme transmis.
 * 2. Si un envoi de courriels est configuré, l'équipe est prévenue et
 *    l'expéditeur reçoit un accusé de réception. Un courriel en échec ne perd
 *    rien : la proposition est déjà enregistrée.
 *
 * Suivi : npm run propositions (liste, lecture, statut, suppression).
 */
export type Proposition = Valeurs & {
  reference: string;
  recueLe: string;
  statut: "reçue" | "en examen" | "acceptée" | "déclinée" | "close";
  historique: { statut: string; le: string }[];
  consentement: { version: string; le: string };
};

const DOSSIER = "propositions";
/** Au-delà, le formulaire se ferme pour la journée : protection contre un envoi massif. */
const MAXIMUM_PAR_JOUR = 60;

const local = () => process.env.PROPOSITIONS_DOSSIER;
export const stockagePret = () => Boolean(local() || process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

/** Sans voyelle ni caractère ambigu : la référence se dicte au téléphone. */
function nouvelleReference(jour: string) {
  const lettres = "BCDFGHJKLMNPQRSTVWXZ23456789";
  const fin = Array.from({ length: 5 }, () => lettres[randomInt(lettres.length)]).join("");
  return `IC-${jour.replaceAll("-", "").slice(2)}-${fin}`;
}

async function nombreDuJour(jour: string) {
  const racine = local();
  if (racine) return (await readdir(path.join(racine, jour)).catch(() => [])).length;
  const { blobs } = await list({ prefix: `${DOSSIER}/${jour}/`, limit: MAXIMUM_PAR_JOUR + 1 });
  return blobs.length;
}

export class TropDePropositions extends Error {}

export async function enregistrer(valeurs: Valeurs): Promise<Proposition> {
  const maintenant = new Date().toISOString();
  const jour = maintenant.slice(0, 10);
  if ((await nombreDuJour(jour)) >= MAXIMUM_PAR_JOUR) throw new TropDePropositions();

  const p: Proposition = {
    reference: nouvelleReference(jour),
    recueLe: maintenant,
    statut: "reçue",
    historique: [{ statut: "reçue", le: maintenant }],
    ...valeurs,
    consentement: { version: CONSENTEMENT.version, le: maintenant },
  };
  const texte = JSON.stringify(p, null, 2);
  const racine = local();
  if (racine) {
    await mkdir(path.join(racine, jour), { recursive: true });
    await writeFile(path.join(racine, jour, `${p.reference}.json`), texte, { encoding: "utf8", flag: "wx" });
  } else {
    await put(`${DOSSIER}/${jour}/${p.reference}.json`, texte, { access: "private", addRandomSuffix: false, contentType: "application/json; charset=utf-8" });
  }
  return p;
}

function transport() {
  const { SMTP_HOTE, SMTP_PORT, SMTP_UTILISATEUR, SMTP_MOT_DE_PASSE, SMTP_EXPEDITEUR, PARTENARIATS_DESTINATAIRE } = process.env;
  if (!SMTP_HOTE || !SMTP_UTILISATEUR || !SMTP_MOT_DE_PASSE || !PARTENARIATS_DESTINATAIRE) return null;
  const port = Number(SMTP_PORT || 465);
  return {
    envoyer: nodemailer.createTransport({
      host: SMTP_HOTE,
      port,
      secure: port === 465,
      auth: { user: SMTP_UTILISATEUR, pass: SMTP_MOT_DE_PASSE },
      connectionTimeout: 8000,
      socketTimeout: 8000,
    }),
    de: { name: "IntrepidCore", address: SMTP_EXPEDITEUR || SMTP_UTILISATEUR },
    equipe: PARTENARIATS_DESTINATAIRE,
  };
}

/** Prévient l'équipe et accuse réception. Dit si l'accusé est réellement parti. */
export async function prevenir(p: Proposition): Promise<{ accuse: boolean }> {
  const t = transport();
  if (!t) return { accuse: false };
  const forme = FORMES.find((f) => f.id === p.type)!.court;
  const domaine = DOMAINES.find((d) => d.id === p.domaine)!.nom;
  const [equipe, accuse] = await Promise.allSettled([
    t.envoyer.sendMail({
      from: t.de,
      to: t.equipe,
      replyTo: { name: `${p.prenom} ${p.nom}`, address: p.courriel },
      subject: `Proposition de partenariat ${p.reference}, ${p.organisation}`,
      text: [
        `Référence : ${p.reference}`,
        `Reçue le : ${p.recueLe}`,
        `Contact : ${p.prenom} ${p.nom}, ${p.fonction}`,
        `Organisation : ${p.organisation}${p.site ? ` (${p.site})` : ""}`,
        `Courriel : ${p.courriel}`,
        `Type : ${forme}`,
        `Domaine : ${domaine}`,
        "",
        p.description,
      ].join("\n"),
    }),
    t.envoyer.sendMail({
      from: t.de,
      to: p.courriel,
      subject: `Votre proposition ${p.reference} est bien arrivée`,
      text: [
        `Bonjour ${p.prenom} ${p.nom},`,
        "",
        `Nous avons bien reçu votre proposition de partenariat pour votre organisation (${p.organisation}). Elle porte la référence ${p.reference}.`,
        "L'équipe va la lire et vous répondra à cette adresse.",
        "",
        "Vous pouvez demander à tout moment la correction ou la suppression de ces informations, en répondant à ce message.",
        "",
        "L'équipe IntrepidCore",
      ].join("\n"),
    }),
  ]);
  // Le journal ne contient ni nom, ni adresse, ni texte : seulement la référence et le résultat.
  if (equipe.status === "rejected") console.error(`[propositions] ${p.reference} : courriel à l'équipe non parti`);
  if (accuse.status === "rejected") console.error(`[propositions] ${p.reference} : accusé de réception non parti`);
  return { accuse: accuse.status === "fulfilled" };
}
