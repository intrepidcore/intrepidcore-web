/** Adresse de retour acceptée : un chemin du compte, jamais une adresse extérieure. */
export function suivantSur(valeur: unknown, defaut = "/compte/offres"): string {
  if (typeof valeur !== "string") return defaut;
  if (!/^\/compte(\/[a-z0-9\-_/]*)?$/i.test(valeur)) return defaut;
  return valeur;
}
