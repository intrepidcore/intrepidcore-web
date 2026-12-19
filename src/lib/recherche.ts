/** Recherche plein texte dans un petit index, sans service extérieur : tout se passe dans le navigateur. */
export const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, " ")
    .trim();

const VIDES = new Set(["le", "la", "les", "un", "une", "des", "de", "du", "d", "l", "et", "a", "au", "en", "je", "mon", "ma", "mes", "comment", "pour", "dans", "sur", "est", "que", "qui"]);

export function termes(requete: string) {
  const mots = normaliser(requete).split(" ").filter(Boolean);
  const utiles = mots.filter((m) => !VIDES.has(m));
  return utiles.length ? utiles : mots;
}

/** Chaque mot doit figurer dans l'entrée ; un mot du titre ou des mots-clés pèse plus qu'un mot du texte. */
export function chercher<T extends { titre: string; cle: string; corps: string }>(index: T[], requete: string): T[] {
  const mots = termes(requete);
  if (!mots.length) return index;
  return index
    .map((e) => {
      const titre = normaliser(e.titre);
      let score = 0;
      for (const m of mots) {
        // Le pluriel ne doit pas empêcher de trouver : « licences » trouve « licence ».
        const racine = m.length > 4 ? m.replace(/[sx]$/, "") : m;
        if (titre.includes(racine)) score += 6;
        else if (e.cle.includes(racine)) score += 3;
        else if (e.corps.includes(racine)) score += 1;
        else return { e, score: 0 };
      }
      return { e, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.e);
}
