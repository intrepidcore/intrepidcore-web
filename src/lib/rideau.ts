/**
 * Le rideau : l'écran du pictogramme qui couvre la page au premier chargement
 * et à chaque changement de page. Ce qui doit être vu dès l'arrivée (la frappe
 * d'un titre d'ouverture) attend ici que la page soit découverte.
 */
/** Premier chargement : à cet instant, la barre claire a découvert la moitié de l'écran. */
const DECOUVERT_AU_CHARGEMENT = 1000;

let ferme = false;
const enAttente = new Set<() => void>();

export function fermerRideau() {
  ferme = true;
}

export function ouvrirRideau() {
  ferme = false;
  const suites = [...enAttente];
  enAttente.clear();
  suites.forEach((f) => f());
}

/** Appelle « suite » dès que la page est visible, aussitôt si elle l'est déjà. Renvoie l'annulation. */
export function quandDecouvert(suite: () => void): () => void {
  if (ferme) {
    enAttente.add(suite);
    return () => enAttente.delete(suite);
  }
  const ecoule = document.querySelector(".pt-boot")?.getAnimations()[0]?.currentTime;
  const reste = typeof ecoule === "number" ? DECOUVERT_AU_CHARGEMENT - ecoule : 0;
  if (reste <= 0) {
    suite();
    return () => {};
  }
  const t = window.setTimeout(suite, reste);
  return () => window.clearTimeout(t);
}
