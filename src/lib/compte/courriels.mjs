import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";

const jour = (/** @type {number} */ s) => new Date(s * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const FIN = "\n\nL'équipe IntrepidCore\nhttps://intrepidcore.net";
const PAS_VOUS = "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : rien ne change.";

/** Textes des courriels, séparés de l'envoi pour être relus et essayés. */
export const TEXTES = {
  bienvenue: (/** @type {{nom: string, lien: string}} */ v) => ({
    objet: "Votre compte IntrepidCore",
    texte: `Bonjour ${v.nom},\n\nPour ouvrir votre compte, choisissez votre mot de passe :\n${v.lien}\n\nCe lien vaut 24 heures et ne sert qu'une fois.\n\n${PAS_VOUS}`,
  }),
  dejaInscrit: (/** @type {{nom: string, lien: string, connexion: string}} */ v) => ({
    objet: "Vous avez déjà un compte IntrepidCore",
    texte: `Bonjour ${v.nom},\n\nUn compte existe déjà avec cette adresse. Connectez-vous ici :\n${v.connexion}\n\nMot de passe oublié ? Choisissez-en un nouveau :\n${v.lien}\n\nCe lien vaut une heure et ne sert qu'une fois.\n\n${PAS_VOUS}`,
  }),
  oubli: (/** @type {{nom: string, lien: string}} */ v) => ({
    objet: "Choisir un nouveau mot de passe",
    texte: `Bonjour ${v.nom},\n\nPour choisir un nouveau mot de passe :\n${v.lien}\n\nCe lien vaut une heure et ne sert qu'une fois. Vos ordinateurs reliés à LCPI le restent.\n\n${PAS_VOUS}`,
  }),
  motChange: (/** @type {{nom: string, oubli: string}} */ v) => ({
    objet: "Votre mot de passe a changé",
    texte: `Bonjour ${v.nom},\n\nLe mot de passe de votre compte IntrepidCore vient de changer, et les autres navigateurs ont été déconnectés.\n\nCe n'était pas vous ? Reprenez la main tout de suite :\n${v.oubli}`,
  }),
  nouvelleAdresse: (/** @type {{nom: string, lien: string}} */ v) => ({
    objet: "Confirmer votre nouvelle adresse",
    texte: `Bonjour ${v.nom},\n\nPour rattacher votre compte IntrepidCore à cette adresse, ouvrez ce lien :\n${v.lien}\n\nIl vaut une heure.\n\n${PAS_VOUS}`,
  }),
  adresseChangee: (/** @type {{nom: string, nouvelle: string}} */ v) => ({
    objet: "L'adresse de votre compte a changé",
    texte: `Bonjour ${v.nom},\n\nVotre compte IntrepidCore est maintenant rattaché à l'adresse ${v.nouvelle}. Cette ancienne adresse ne permet plus de s'y connecter.\n\nCe n'était pas vous ? Répondez à ce message.`,
  }),
  supprime: (/** @type {{nom: string}} */ v) => ({
    objet: "Votre compte IntrepidCore est supprimé",
    texte: `Bonjour ${v.nom},\n\nVotre compte et les données qui s'y rattachent sont supprimés. Vos projets restent sur vos ordinateurs : LCPI les ouvre, les lit et les exporte sans compte.`,
  }),
  code: (/** @type {{nom: string, code: string, expire: number, compte: string}} */ v) => ({
    objet: "Votre code d'activation de LCPI",
    texte: `Bonjour ${v.nom},\n\nVoici votre code d'activation :\n\n${v.code}\n\nOuvrez LCPI, cliquez sur le palier affiché en bas de la fenêtre, puis saisissez ce code. Il sert une seule fois et expire le ${jour(v.expire)}.\n\nVotre licence et vos ordinateurs :\n${v.compte}`,
  }),
  testeur: (/** @type {{nom: string, code: string, expire: number, lien: string, compte: string, fin: number}} */ v) => ({
    objet: "LCPI est prêt : votre code d'activation et votre compte",
    texte:
      `Bonjour ${v.nom},\n\nLa bêta de LCPI est ouverte. Trois étapes suffisent pour commencer.\n\n` +
      `1. Installez LCPI depuis votre espace testeur :\nhttps://beta.intrepidcore.net/mon-lien\n\n` +
      `2. Ouvrez LCPI, cliquez sur le palier affiché en bas de la fenêtre, puis saisissez ce code :\n\n${v.code}\n\n` +
      `Il sert une seule fois, sur un seul ordinateur, et expire le ${jour(v.expire)}. Votre licence court jusqu'au ${jour(v.fin)}.\n\n` +
      `3. Choisissez le mot de passe de votre compte IntrepidCore. Il vous permet de changer d'ordinateur :\n${v.lien}\n\nCe lien vaut 14 jours.\n\n` +
      `Votre ordinateur n'a pas Internet ? Ouvrez votre compte depuis un autre appareil, rubrique « Sans Internet », et prenez votre fichier de licence :\n${v.compte}\n\n` +
      `Ce code et ce lien sont à vous seul, ne les transférez pas.`,
  }),
};

export const envoiPret = () => Boolean(process.env.COMPTES_COURRIELS_DOSSIER || (process.env.SMTP_HOTE && process.env.SMTP_UTILISATEUR && process.env.SMTP_MOT_DE_PASSE));

/** @param {string} a @param {{objet: string, texte: string}} message @returns {Promise<boolean>} vrai si le serveur d'envoi l'a pris */
export async function envoyer(a, message) {
  const texte = message.texte + FIN;
  const dossier = process.env.COMPTES_COURRIELS_DOSSIER;
  if (dossier) {
    await mkdir(dossier, { recursive: true });
    await writeFile(path.join(dossier, `${Date.now()}-${a.replace(/[^a-z0-9]/gi, "_")}.txt`), `À : ${a}\nObjet : ${message.objet}\n\n${texte}\n`, "utf8");
    return true;
  }
  const { SMTP_HOTE, SMTP_PORT, SMTP_UTILISATEUR, SMTP_MOT_DE_PASSE, SMTP_EXPEDITEUR } = process.env;
  if (!SMTP_HOTE || !SMTP_UTILISATEUR || !SMTP_MOT_DE_PASSE) return false;
  const port = Number(SMTP_PORT || 465);
  try {
    await nodemailer
      .createTransport({ host: SMTP_HOTE, port, secure: port === 465, auth: { user: SMTP_UTILISATEUR, pass: SMTP_MOT_DE_PASSE }, connectionTimeout: 8000, socketTimeout: 8000 })
      .sendMail({ from: { name: "IntrepidCore", address: SMTP_EXPEDITEUR || SMTP_UTILISATEUR }, to: a, subject: message.objet, text: texte });
    return true;
  } catch {
    console.error("[comptes] un courriel n'est pas parti"); // ni adresse ni contenu dans le journal
    return false;
  }
}
