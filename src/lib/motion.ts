/**
 * Système de mouvement IntrepidCore.
 *
 * Une animation a toujours une fonction : expliquer, révéler, guider, mettre
 * en valeur ou donner de la profondeur. Les valeurs ci-dessous sont les seules
 * utilisées par les composants ; les mêmes existent en variables CSS
 * (globals.css) pour les transitions déclarées en CSS.
 */

export const DURATION = {
  /** Retour d'un survol, d'un appui. */
  instant: 140,
  /** Changement d'état d'un composant (onglet, filtre, menu). */
  fast: 220,
  /** Apparition d'un bloc, déplacement court. */
  base: 360,
  /** Révélation d'un titre éditorial. */
  reveal: 720,
  /** Cycle du pictogramme pendant un chargement réel. */
  loader: 600,
  /** Délai avant d'afficher un chargement : en dessous, rien ne s'affiche. */
} as const;

/** Courbes : sortie douce pour tout ce qui arrive, symétrique pour ce qui se transforme. */
export const EASE = {
  out: "cubic-bezier(0.16, 1, 0.3, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  standard: "cubic-bezier(0.2, 0.7, 0.2, 1)",
} as const;

/** Effet de frappe : réservé aux noms de produits et à quelques intitulés courts. */
export const TYPE = {
  /** Noms courts (produits, modules) : une frappe lente, que l'œil suit lettre par lettre. */
  nom: { stagger: 85, charDuration: 320, maxTotal: 1600 },
  /** Titres : une cadence de saisie soutenue, plafonnée pour ne pas faire attendre la lecture. */
  titre: { stagger: 42, charDuration: 280, maxTotal: 2600 },
} as const;

/** Seuils de déclenchement : fraction de la hauteur de l'écran. */
export const THRESHOLD = {
  /** Un titre se révèle quand son haut passe sous 88 % de la hauteur de l'écran. */
  reveal: 0.88,
} as const;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Progression locale d'une séquence comprise entre a et b de la progression globale. */
export const segment = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/** Courbes numériques, pour les scènes dessinées en SVG. */
export const ease = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
