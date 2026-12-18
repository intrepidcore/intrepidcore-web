/**
 * Calculs pédagogiques exécutés dans le navigateur pour les scènes animées.
 * Ce ne sont pas les moteurs de LCPI : ce sont des méthodes classiques et
 * publiques, appliquées à des cas simples, pour que la géométrie, la déformée
 * et les valeurs affichées restent cohérentes entre elles.
 */

/* ---------- Eau potable : méthode de Hardy Cross (1936) ---------- */
// Topologie du réseau public à deux boucles d'Alperovits et Shamir (1977) :
// réservoir à 210 m, cotes des nœuds du cas publié, longueurs de 1 000 m.
// Diamètres et coefficient de Hazen-Williams (130) choisis pour l'illustration.

export type Pipe = { id: string; a: number; b: number; d: number };
export const NODES: Record<number, { x: number; y: number; label: string; z: number; demand: number }> = {
  1: { x: 52, y: 58, label: "Réservoir", z: 210, demand: 0 },
  2: { x: 196, y: 58, label: "2", z: 150, demand: 100 },
  3: { x: 372, y: 58, label: "3", z: 160, demand: 100 },
  4: { x: 196, y: 190, label: "4", z: 155, demand: 120 },
  5: { x: 372, y: 190, label: "5", z: 150, demand: 270 },
  6: { x: 196, y: 322, label: "6", z: 165, demand: 330 },
  7: { x: 372, y: 322, label: "7", z: 160, demand: 200 },
};
export const PIPES: Pipe[] = [
  { id: "1-2", a: 1, b: 2, d: 0.5 },
  { id: "2-3", a: 2, b: 3, d: 0.25 },
  { id: "2-4", a: 2, b: 4, d: 0.4 },
  { id: "3-5", a: 3, b: 5, d: 0.2 },
  { id: "4-5", a: 4, b: 5, d: 0.2 },
  { id: "4-6", a: 4, b: 6, d: 0.35 },
  { id: "5-7", a: 5, b: 7, d: 0.15 },
  { id: "6-7", a: 6, b: 7, d: 0.2 },
];
const LOOPS: [string, number][][] = [
  [["2-3", 1], ["3-5", 1], ["4-5", -1], ["2-4", -1]],
  [["4-5", 1], ["5-7", 1], ["6-7", -1], ["4-6", -1]],
];
export const TOLERANCE = 0.001; // mètre, fixée avant le calcul
const C = 130;
const LEN = 1000;
const RES = Object.fromEntries(PIPES.map((p) => [p.id, (10.67 * LEN) / (Math.pow(C, 1.852) * Math.pow(p.d, 4.87))]));

/** Perte de charge (m) d'une conduite pour un débit en m³/h, signée selon le sens. */
export function headLoss(id: string, qm3h: number) {
  const Q = qm3h / 3600;
  return RES[id] * Q * Math.pow(Math.abs(Q), 0.852);
}

export type HydroStep = { q: Record<string, number>; residual: number };

export function solveNetwork(): HydroStep[] {
  // Débits initiaux (m³/h) qui respectent la continuité aux nœuds.
  const q: Record<string, number> = { "1-2": 1120, "2-3": 400, "2-4": 620, "3-5": 300, "4-5": 100, "4-6": 400, "5-7": 130, "6-7": 70 };
  const imbalance = () => Math.max(...LOOPS.map((loop) => Math.abs(loop.reduce((s, [id, sg]) => s + sg * headLoss(id, q[id]), 0))));
  const steps: HydroStep[] = [{ q: { ...q }, residual: imbalance() }];
  for (let it = 0; it < 30 && steps[steps.length - 1].residual > TOLERANCE; it++) {
    for (const loop of LOOPS) {
      let num = 0;
      let den = 0;
      for (const [id, sg] of loop) {
        const h = headLoss(id, q[id]);
        num += sg * h;
        den += Math.abs(h / (q[id] / 3600));
      }
      const dq = (-num / (1.852 * den)) * 3600;
      for (const [id, sg] of loop) q[id] += sg * dq;
    }
    steps.push({ q: { ...q }, residual: imbalance() });
  }
  return steps;
}

/** Charges (m) aux nœuds, propagées depuis le réservoir, et pressions (m de colonne d'eau). */
export function nodePressures(q: Record<string, number>) {
  const H: Record<number, number> = { 1: NODES[1].z };
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of PIPES) {
      if (H[p.a] !== undefined && H[p.b] === undefined) {
        H[p.b] = H[p.a] - headLoss(p.id, q[p.id]);
        changed = true;
      } else if (H[p.b] !== undefined && H[p.a] === undefined) {
        H[p.a] = H[p.b] + headLoss(p.id, q[p.id]);
        changed = true;
      }
    }
  }
  const P: Record<number, number> = {};
  for (const k of Object.keys(NODES).map(Number)) if (k !== 1) P[k] = H[k] - NODES[k].z;
  return P;
}

export const NETWORK_STEPS = solveNetwork();
export const NETWORK_PRESSURES = nodePressures(NETWORK_STEPS[NETWORK_STEPS.length - 1].q);

/* ---------- Structure : poutre sur deux appuis simples ---------- */
// Poutre de 6 m, section 30 × 50 cm, béton C25/30 (module 31 GPa),
// charge uniforme de 25 kN/m. Flèche élastique exacte de la résistance des matériaux.
export const BEAM = { L: 6, b: 0.3, h: 0.5, E: 31e9, q: 25e3 } as const;
const I = (BEAM.b * Math.pow(BEAM.h, 3)) / 12;
/** Flèche (m) à l'abscisse x (m) : w(x) = q x (L³ − 2 L x² + x³) / (24 E I). */
export const beamDeflection = (x: number) => (BEAM.q * x * (Math.pow(BEAM.L, 3) - 2 * BEAM.L * x * x + Math.pow(x, 3))) / (24 * BEAM.E * I);
export const BEAM_MAX = (5 * BEAM.q * Math.pow(BEAM.L, 4)) / (384 * BEAM.E * I);
export const BEAM_MOMENT = (BEAM.q * BEAM.L * BEAM.L) / 8;

/* ---------- Assainissement : laminage dans un bassin de rétention ---------- */
// Hydrogramme d'entrée triangulaire (pointe de 1,2 m³/s à 30 min, fin à 90 min),
// bassin de 1 500 m² de surface, sortie par un orifice de 30 cm (coefficient 0,6).
// Intégration explicite au pas de 10 s du bilan dV/dt = Qe − Qs.
export const BASIN = { Qp: 1.2, area: 1500, cd: 0.6, d: 0.3, tEnd: 180 } as const;
export type RoutingPoint = { t: number; qin: number; qout: number; h: number };

export function routeBasin(): RoutingPoint[] {
  const ao = (Math.PI * BASIN.d * BASIN.d) / 4;
  const qin = (tMin: number) => (tMin <= 30 ? (BASIN.Qp * tMin) / 30 : Math.max(0, (BASIN.Qp * (90 - tMin)) / 60));
  const out: RoutingPoint[] = [];
  let h = 0;
  const dt = 10;
  for (let s = 0; s <= BASIN.tEnd * 60; s += dt) {
    const tMin = s / 60;
    const qi = qin(tMin);
    const qo = BASIN.cd * ao * Math.sqrt(2 * 9.81 * Math.max(h, 0));
    if (s % 60 === 0) out.push({ t: tMin, qin: qi, qout: qo, h });
    h = Math.max(0, h + ((qi - qo) * dt) / BASIN.area);
  }
  return out;
}

export const ROUTING = routeBasin();
export const ROUTING_PEAK_OUT = ROUTING.reduce((m, p) => (p.qout > m.qout ? p : m), ROUTING[0]);
export const ROUTING_HMAX = Math.max(...ROUTING.map((p) => p.h));

/** Nombres à la française : virgule décimale. */
export const fr = (v: number, digits = 1) => v.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
