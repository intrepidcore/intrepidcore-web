/**
 * Échelle de couleurs des résultats : bleu pour les faibles valeurs, puis cyan,
 * jaune et rouge pour les valeurs élevées. Toujours accompagnée d'une légende
 * qui nomme la grandeur et son unité.
 */
const STOPS: [number, [number, number, number]][] = [
  [0, [37, 99, 235]],
  [0.35, [6, 182, 212]],
  [0.68, [234, 179, 8]],
  [1, [220, 38, 38]],
];

export function colormap(t: number) {
  const v = Math.min(1, Math.max(0, t));
  for (let i = 1; i < STOPS.length; i++) {
    const [b, cb] = STOPS[i];
    const [a, ca] = STOPS[i - 1];
    if (v <= b) {
      const k = (v - a) / (b - a);
      const c = ca.map((x, j) => Math.round(x + (cb[j] - x) * k));
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
  }
  return "rgb(220,38,38)";
}

/** Dégradé SVG de la légende, du bas (faible) vers le haut (élevé). */
export const LEGEND_STOPS = STOPS.map(([o, c]) => ({ offset: `${o * 100}%`, color: `rgb(${c.join(",")})` }));
