"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { controler, lireValeurs, type Erreurs, type Valeurs } from "@/lib/partenariat";
import { enregistrer, prevenir, stockagePret, TropDePropositions } from "@/lib/propositions";

export type EtatFormulaire =
  | { etape: "saisie"; essai: number }
  | { etape: "erreurs"; essai: number; valeurs: Valeurs; accord: boolean; erreurs: Erreurs }
  | { etape: "echec"; essai: number; valeurs: Valeurs; accord: boolean; message: string }
  | { etape: "recue"; essai: number; reference: string; courriel: string; accuse: boolean };

/** Cinq envois par heure et par adresse. L'adresse n'est gardée qu'en mémoire, sous forme d'empreinte. */
const passages = new Map<string, number[]>();

function tropVite(cle: string) {
  const heure = Date.now() - 3600_000;
  const recents = (passages.get(cle) ?? []).filter((t) => t > heure);
  recents.push(Date.now());
  passages.set(cle, recents);
  if (passages.size > 5000) passages.clear();
  return recents.length > 5;
}

const SECOURS = "Vos réponses sont conservées ci-dessous. Vous pouvez réessayer, ou nous écrire depuis la page Contact.";

export async function proposer(precedent: EtatFormulaire, donnees: FormData): Promise<EtatFormulaire> {
  const essai = precedent.essai + 1;
  const valeurs = lireValeurs(donnees);
  const accord = donnees.get("consentement") === "oui";
  const erreurs = controler(valeurs, accord);
  if (Object.keys(erreurs).length) return { etape: "erreurs", essai, valeurs, accord, erreurs };

  // Champ invisible rempli, ou formulaire envoyé en moins de trois secondes : un robot. On le dit, sans rien enregistrer.
  const ouvert = Number(donnees.get("ouvert_le"));
  if (donnees.get("telecopie") || (ouvert && Date.now() - ouvert < 3000)) {
    return { etape: "echec", essai, valeurs, accord, message: `L'envoi a été bloqué par la protection contre les robots. Rien n'a été transmis. ${SECOURS}` };
  }
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "inconnue";
  if (tropVite(createHash("sha256").update(ip).digest("hex"))) {
    return { etape: "echec", essai, valeurs, accord, message: `Trop d'envois depuis cette connexion en une heure. Rien n'a été transmis. ${SECOURS}` };
  }
  if (!stockagePret()) {
    return { etape: "echec", essai, valeurs, accord, message: `La réception des propositions n'est pas disponible pour le moment. Rien n'a été transmis. ${SECOURS}` };
  }

  try {
    const p = await enregistrer(valeurs);
    const { accuse } = await prevenir(p).catch(() => ({ accuse: false }));
    return { etape: "recue", essai, reference: p.reference, courriel: p.courriel, accuse };
  } catch (e) {
    if (!(e instanceof TropDePropositions)) console.error("[propositions] enregistrement impossible :", e instanceof Error ? e.message : "erreur inconnue");
    return { etape: "echec", essai, valeurs, accord, message: `Votre proposition n'a pas pu être enregistrée. Rien n'a été transmis. ${SECOURS}` };
  }
}
