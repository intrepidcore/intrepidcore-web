/**
 * Lecture des offres pour l'espace client. Les montants et les règles viennent de tarifs.ts, source unique :
 * rien n'est recopié ici. Le serveur calcule le montant d'une commande avec montantCommande(), jamais à partir
 * d'un montant venu du navigateur.
 */
import { OFFRES, type Offre, type OffreId } from "@/lib/tarifs";

/** L'offre portant la mention « Recommandé » sur la page des offres (cahier, tableau 4). */
export const OFFRE_RECOMMANDEE: OffreId = "pro";
export const POSTES_MAX_MIN = 3;
export const POSTES_MAX_MAX = 50;
/** Majoration du mensuel : celle de tarifs.ts (REGLES.periode) ; le mensuel lui-même vient de la table. */
export type Periode = "annuel" | "mensuel";

export const offreParId = (id: string): Offre | undefined => OFFRES.find((o) => o.id === id);

export type Commande = { offre: OffreId; periode: Periode; postes: number; montant: number };

export class CommandeInvalide extends Error {}

/** Montant en FCFA. Max : annuel ou mensuel multiplié par le nombre de postes (trois au moins). */
export function montantCommande(offreId: string, periode: string, postes: number): Commande {
  const offre = offreParId(offreId);
  if (!offre) throw new CommandeInvalide("Offre inconnue.");
  if (periode !== "annuel" && periode !== "mensuel") throw new CommandeInvalide("Période inconnue.");
  const unitaire = periode === "annuel" ? offre.annuel : offre.mensuel;
  if (unitaire === null) throw new CommandeInvalide("Montant non publié pour cette offre.");
  if (!Number.isInteger(postes)) throw new CommandeInvalide("Nombre de postes invalide.");
  if (offre.parPoste) {
    if (postes < POSTES_MAX_MIN || postes > POSTES_MAX_MAX) throw new CommandeInvalide(`Max se souscrit pour ${POSTES_MAX_MIN} postes au moins.`);
  } else if (postes !== 1) {
    throw new CommandeInvalide("Cette offre porte un seul poste.");
  }
  return { offre: offre.id, periode, postes, montant: unitaire * postes };
}
