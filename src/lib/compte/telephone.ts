/** Numéro au format international E.164 (aucun code SMS n'est envoyé). */
export const E164 = /^\+[1-9][0-9]{6,14}$/;
export const INDICATIF = /^\+[1-9][0-9]{0,3}$/;

/**
 * Compose l'indicatif et le numéro national saisis. Espaces, points, tirets et parenthèses sont tolérés ;
 * un zéro initial de numérotation nationale est retiré. Renvoie null si le résultat n'est pas du E.164.
 */
export function normaliserTelephone(indicatif: string, national: string): string | null {
  const ind = "+" + indicatif.replace(/[^0-9]/g, "");
  if (!INDICATIF.test(ind)) return null;
  let num = national.replace(/[\s.\-()]/g, "");
  if (!/^[0-9]+$/.test(num)) return null;
  num = num.replace(/^0+/, "");
  const complet = ind + num;
  return E164.test(complet) ? complet : null;
}
