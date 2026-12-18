import { BASIN, ROUTING, ROUTING_HMAX, ROUTING_PEAK_OUT } from "@/lib/demo-calc";

/**
 * Anatomie d'un réseau pluvial : cas d'étude calculé, pas un réseau existant.
 *
 * Hydrologie : l'hydrogramme de projet triangulaire du bassin de rétention
 * (pointe de 1,2 m³/s à 30 min, fin à 90 min), réparti entre deux sous-bassins.
 * Hydraulique : écoulement uniforme de Manning-Strickler dans des conduites
 * circulaires (n = 0,013). Une conduite pleine se met en charge : la ligne
 * piézométrique s'élève alors au-dessus de la génératrice supérieure.
 * Ouvrage : laminage du bassin, intégré au pas de 10 s (voir demo-calc).
 */
export const MANNING_N = 0.013;
const G = 9.81;

export type Pipe = { id: string; nom: string; D: number; S: number; L: number; part: number };

/** Collecteur amont, branchement latéral, collecteur aval vers l'ouvrage, conduite de restitution. */
export const PIPES: Record<"c1" | "c2" | "c3" | "r", Pipe> = {
  c1: { id: "c1", nom: "Collecteur principal amont", D: 1.0, S: 0.005, L: 420, part: 0.75 },
  c2: { id: "c2", nom: "Branchement du sous-bassin 2", D: 0.5, S: 0.01, L: 180, part: 0.25 },
  c3: { id: "c3", nom: "Collecteur principal aval", D: 1.0, S: 0.005, L: 260, part: 1 },
  r: { id: "r", nom: "Conduite de restitution", D: 0.6, S: 0.005, L: 300, part: 1 },
};

/** Section mouillée et rayon hydraulique d'une conduite circulaire remplie sur une hauteur y. */
function section(D: number, y: number) {
  const th = 2 * Math.acos(1 - (2 * Math.min(y, D)) / D);
  const A = ((D * D) / 8) * (th - Math.sin(th));
  const P = (D * th) / 2;
  return { A, R: P > 0 ? A / P : 0 };
}
const manning = (A: number, R: number, S: number) => (A * Math.pow(R, 2 / 3) * Math.sqrt(S)) / MANNING_N;

export const qFull = (p: Pipe) => {
  const A = (Math.PI * p.D * p.D) / 4;
  return manning(A, p.D / 4, p.S);
};

export type FlowState = {
  q: number; // m³/s
  fill: number; // hauteur d'eau / diamètre, 1 si en charge
  v: number; // vitesse moyenne, m/s
  surcharge: number; // hauteur piézométrique au-dessus de la génératrice supérieure à l'amont, m
};

/** État d'écoulement d'une conduite pour un débit donné. */
export function flow(p: Pipe, q: number): FlowState {
  const qf = qFull(p);
  if (q <= 0) return { q: 0, fill: 0, v: 0, surcharge: 0 };
  if (q > qf) {
    // En charge : pente de frottement imposée par le débit, au-dessus de la pente du radier.
    const A = (Math.PI * p.D * p.D) / 4;
    const Sf = Math.pow((q * MANNING_N) / (A * Math.pow(p.D / 4, 2 / 3)), 2);
    return { q, fill: 1, v: q / A, surcharge: Math.max(0, (Sf - p.S) * p.L) };
  }
  // Surface libre : la hauteur qui écoule ce débit, par dichotomie (le débit croît jusqu'à y ≈ 0,94 D).
  let lo = 0;
  let hi = 0.938 * p.D;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    const { A, R } = section(p.D, mid);
    if (manning(A, R, p.S) < q) lo = mid;
    else hi = mid;
  }
  const y = (lo + hi) / 2;
  const { A } = section(p.D, y);
  return { q, fill: y / p.D, v: q / A, surcharge: 0 };
}

/** Débit entrant à l'instant t (min), le même pour les deux scénarios. */
export const qIn = (t: number) => (t <= 30 ? (BASIN.Qp * t) / 30 : Math.max(0, (BASIN.Qp * (90 - t)) / 60));

/** Point de laminage le plus proche de t (pas d'une minute). */
export const routingAt = (t: number) => ROUTING[Math.max(0, Math.min(ROUTING.length - 1, Math.round(t)))];

/** Profondeur du regard aval au-dessus de la génératrice de la restitution : au-delà, l'eau sort sur la chaussée. */
export const REGARD_PROF = 2.5;

/**
 * Scénario A, sans ouvrage : tout le débit entrant passe dans la conduite de
 * restitution. Débit maximal qu'elle écoule avant que l'eau ne sorte du regard
 * amont, puis volume débordé sur la durée de l'orage.
 */
export const Q_MAX_SANS_DEBORDEMENT = qFull(PIPES.r) * Math.sqrt((PIPES.r.S + REGARD_PROF / PIPES.r.L) / PIPES.r.S);
export const VOLUME_DEBORDE = (() => {
  let v = 0;
  for (let s = 0; s <= BASIN.tEnd * 60; s += 10) v += Math.max(0, qIn(s / 60) - Q_MAX_SANS_DEBORDEMENT) * 10;
  return v;
})();

export const PEAK_IN = { t: 30, q: BASIN.Qp };
export const PEAK_OUT_B = ROUTING_PEAK_OUT;
export const DECALAGE = PEAK_OUT_B.t - PEAK_IN.t;
export const VOLUME_STOCKE = BASIN.area * ROUTING_HMAX;
export const HMAX = ROUTING_HMAX;
/** Crête du déversoir de sécurité au-dessus du fond du bassin, m. */
export const DEVERSOIR = 2.0;
export const ECRETEMENT = 1 - PEAK_OUT_B.qout / PEAK_IN.q;

/** Débit de chaque conduite à l'instant t, selon le scénario. */
export function pipeFlows(t: number, scenario: "A" | "B") {
  const q = qIn(t);
  const out = scenario === "B" ? routingAt(t).qout : q;
  return {
    c1: flow(PIPES.c1, q * PIPES.c1.part),
    c2: flow(PIPES.c2, q * PIPES.c2.part),
    c3: flow(PIPES.c3, q),
    r: flow(PIPES.r, out),
  };
}

export const velocityHead = (v: number) => (v * v) / (2 * G);
