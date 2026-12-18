import data from "@/content/melode-reseau.json";

/**
 * Réseau MELÓDE : topologie et géométrie du fichier EPANET squelette, débits
 * et pressions simulés par EPANET 2.2 sur le modèle complet (même topologie,
 * avec demandes et courbes de modulation). Les valeurs ne sont pas retouchées :
 * ce module ne fait que les préparer pour le dessin.
 */
export type MNode = { id: string; k: "j" | "r" | "t"; p: [number, number]; z: number; pp: number; pn: number };
export type MLink = {
  id: string;
  k: "p" | "u" | "v";
  a: string;
  b: string;
  pts: [number, number][];
  qp: number;
  qn: number;
  vp: number;
  dn?: number;
  L?: number;
  st?: "ouvert" | "ferme";
  vt?: string;
};

export const MELODE = data as unknown as {
  source: string;
  W: number;
  H: number;
  tPointe: number;
  tNuit: number;
  demandePointe: number;
  demandeNuit: number;
  longueurKm: number;
  nodes: MNode[];
  links: MLink[];
};

export const NODE = new Map(MELODE.nodes.map((n) => [n.id, n]));

/** Rang de chaque liaison dans un parcours en largeur depuis le forage : l'ordre où l'eau l'atteint. */
function reachOrder() {
  const adj = new Map<string, MLink[]>();
  for (const l of MELODE.links) {
    for (const n of [l.a, l.b]) {
      if (!adj.has(n)) adj.set(n, []);
      adj.get(n)!.push(l);
    }
  }
  const depthNode = new Map<string, number>([["R-FOR", 0]]);
  const depthLink = new Map<string, number>();
  const queue = ["R-FOR"];
  while (queue.length) {
    const n = queue.shift()!;
    for (const l of adj.get(n) ?? []) {
      if (depthLink.has(l.id)) continue;
      depthLink.set(l.id, depthNode.get(n)!);
      const o = l.a === n ? l.b : l.a;
      if (!depthNode.has(o)) {
        depthNode.set(o, depthNode.get(n)! + 1);
        queue.push(o);
      }
    }
  }
  const max = Math.max(...depthLink.values());
  return { depthLink, depthNode, max };
}
const ORDER = reachOrder();

export type DrawLink = MLink & { d: string; len: number; rank: number; mid: [number, number]; angle: number };

export const LINKS: DrawLink[] = MELODE.links.map((l) => {
  let len = 0;
  for (let i = 1; i < l.pts.length; i++) len += Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]);
  // Milieu en longueur, et direction locale, pour le chevron du sens d'écoulement.
  let acc = 0;
  let mid: [number, number] = l.pts[0];
  let angle = 0;
  for (let i = 1; i < l.pts.length; i++) {
    const [x0, y0] = l.pts[i - 1];
    const [x1, y1] = l.pts[i];
    const s = Math.hypot(x1 - x0, y1 - y0);
    if (acc + s >= len / 2) {
      const t = s ? (len / 2 - acc) / s : 0;
      mid = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
      angle = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
      break;
    }
    acc += s;
  }
  return {
    ...l,
    d: "M" + l.pts.map((q) => `${q[0]},${q[1]}`).join("L"),
    len,
    rank: (ORDER.depthLink.get(l.id) ?? ORDER.max) / ORDER.max,
    mid,
    angle,
  };
});

export const nodeRank = (id: string) => (ORDER.depthNode.get(id) ?? ORDER.max) / ORDER.max;

/** Boîte englobante d'un ensemble de nœuds, élargie d'une marge. */
export function bbox(ids: string[], pad = 30): [number, number, number, number] {
  const ps = ids.map((i) => NODE.get(i)!.p);
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  const x0 = Math.min(...xs) - pad;
  const y0 = Math.min(...ys) - pad;
  return [x0, y0, Math.max(...xs) + pad - x0, Math.max(...ys) + pad - y0];
}

export const ZONE_BASSE = MELODE.nodes.filter((n) => n.id.startsWith("JB-")).map((n) => n.id);

/** Nœuds de distribution (hors ouvrages de production) : ceux où les abonnés sont desservis. */
export const DISTRIBUTION = MELODE.nodes.filter((n) => /^J[PBI]-/.test(n.id));
export const PMIN_POINTE = DISTRIBUTION.reduce((m, n) => (n.pp < m.pp ? n : m));
export const PMAX_POINTE = DISTRIBUTION.reduce((m, n) => (n.pp > m.pp ? n : m));
export const VMAX_POINTE = Math.max(...LINKS.filter((l) => l.k === "p").map((l) => Math.abs(l.vp)));
export const NB_CONDUITES = LINKS.filter((l) => l.k === "p").length;
export const NB_FERMEES = LINKS.filter((l) => l.st === "ferme").length;
