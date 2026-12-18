"use client";

import { ease, lerp, segment } from "@/lib/motion";
import { BASIN, ROUTING, fr } from "@/lib/demo-calc";
import {
  DECALAGE,
  DEVERSOIR,
  HMAX,
  PEAK_IN,
  PEAK_OUT_B,
  PIPES,
  Q_MAX_SANS_DEBORDEMENT,
  VOLUME_DEBORDE,
  VOLUME_STOCKE,
  pipeFlows,
  qIn,
  routingAt,
} from "@/lib/drainage";

/** Temps forts du récit, en fraction de la progression. */
export const DRAIN_AT = { ville: 0, plongee: 0.14, regard: 0.3, simulation: 0.44, ouvrage: 0.6, comparaison: 0.76, retour: 0.9 } as const;
const A = DRAIN_AT;

const WATER = "#38bdf8";
const WATER_DEEP = "#0284c7";
const INK = "#13171b";
const INK2 = "#5b6670";
const LINE = "#c9d0d6";

/* ---------- Ville en projection axonométrique ---------- */
const S = 34.64;
const iso = (x: number, y: number, z: number): [number, number] => [380 + (x - y) * S, 120 + (x + y) * 20 - z * 40];
const pt = (x: number, y: number, z: number) => iso(x, y, z).join(",");
const ground = (x: number) => 0.5 * (1 - x / 15); // relief : pente douce vers l'ouvrage et l'exutoire
const poly = (pts: [number, number, number][]) => pts.map((p) => pt(...p)).join(" ");

type Bld = [number, number, number, number, number];
const BUILDINGS: Bld[] = (
  [
  [0.6, 0.6, 2.6, 1.6, 1.6],
  [0.6, 2.6, 1.4, 1.6, 2.4],
  [2.2, 2.6, 1.2, 1.6, 1.2],
  [5, 0.6, 3.2, 1.4, 2.0],
  [5, 2.4, 1.5, 1.8, 3.0],
  [6.8, 2.4, 1.4, 1.8, 1.4],
  [0.6, 5.9, 2.8, 1.6, 1.8],
  [0.6, 7.9, 1.4, 1.6, 1.0],
  [2.2, 7.9, 1.2, 1.6, 2.6],
  [5, 5.9, 1.6, 3.4, 2.2],
  [6.9, 5.9, 1.3, 1.6, 1.2],
  [6.9, 7.8, 1.3, 1.6, 3.2],
  [10, 0.6, 1.6, 2.6, 1.4],
  [10, 7.2, 1.4, 2.2, 1.8],
  ] as Bld[]
).sort((a, b) => a[0] + a[1] - (b[0] + b[1]));

function Box({ b }: { b: [number, number, number, number, number] }) {
  const [x, y, w, d, h] = b;
  const z0 = ground(x + w / 2);
  const z1 = z0 + h;
  return (
    <g strokeWidth={0.6} stroke="#9aa5ae">
      <polygon points={poly([[x, y + d, z0], [x + w, y + d, z0], [x + w, y + d, z1], [x, y + d, z1]])} fill="#dfe4e8" />
      <polygon points={poly([[x + w, y, z0], [x + w, y + d, z0], [x + w, y + d, z1], [x + w, y, z1]])} fill="#cfd6dc" />
      <polygon points={poly([[x, y, z1], [x + w, y, z1], [x + w, y + d, z1], [x, y + d, z1]])} fill="#f4f6f7" />
    </g>
  );
}

/* Réseau enterré : regards et conduites (profondeurs schématiques). */
const ZC = -1.5; // collecteur principal
const ZL = -1.0; // branchement
const ZR = -2.2; // restitution
const MANHOLES: [number, number, number][] = [
  [0.8, 5, ZC],
  [4, 5, ZC],
  [6.5, 5, ZC],
  [9, 5, ZC],
  [9, 7, ZL],
  [9, 9, ZL],
];
const J = iso(9, 5, ZC);
const BASSIN_IN = iso(11.6, 5, ZC);
const CAM = {
  ville: [10, 10, 920, 680],
  plongee: [120, 250, 700, 500],
  regard: [J[0] - 110, J[1] - 80, 220, 160],
  bassin: [BASSIN_IN[0] - 60, BASSIN_IN[1] - 120, 300, 218],
};
const mixCam = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));

function City({ groundFade, netIn, follow, labels }: { groundFade: number; netIn: number; follow: number; labels: number }) {
  const c1 = `M${pt(0.8, 5, ZC)} L${pt(9, 5, ZC)}`;
  const c2 = `M${pt(9, 9, ZL)} L${pt(9, 5, ZC)}`;
  const c3 = `M${pt(9, 5, ZC)} L${pt(11.6, 5, ZC)}`;
  const r = `M${pt(13.8, 5, ZR)} L${pt(14.8, 5, ZR)}`;
  const lenC1 = Math.hypot(...([0, 1].map((i) => iso(9, 5, ZC)[i] - iso(0.8, 5, ZC)[i]) as [number, number]));
  return (
    <g>
      {/* Coupe du terrain : faces avant teintées et tramées. */}
      <defs>
        <pattern id="drain-sol" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.7" fill="#b8c1c8" />
        </pattern>
      </defs>
      <g opacity={lerp(1, 0.55, groundFade)}>
        <polygon points={poly([[0, 10, ground(0)], [15, 10, ground(15)], [15, 10, -3], [0, 10, -3]])} fill="#e7e9eb" />
        <polygon points={poly([[0, 10, ground(0)], [15, 10, ground(15)], [15, 10, -3], [0, 10, -3]])} fill="url(#drain-sol)" />
        <polygon points={poly([[15, 0, ground(15)], [15, 10, ground(15)], [15, 10, -3], [15, 0, -3]])} fill="#dde1e5" />
      </g>
      {/* Surface : sol, rues, rivière à l'exutoire. Elle devient transparente pendant la plongée. */}
      <g opacity={lerp(1, 0.18, groundFade)}>
        <polygon points={poly([[0, 0, ground(0)], [15, 0, ground(15)], [15, 10, ground(15)], [0, 10, ground(0)]])} fill="#f2f3f4" stroke={LINE} strokeWidth={0.8} />
        <polygon points={poly([[0, 4.6, ground(0)], [15, 4.6, ground(15)], [15, 5.4, ground(15)], [0, 5.4, ground(0)]])} fill="#d9dee2" />
        {[4, 9].map((x) => (
          <polygon key={x} points={poly([[x - 0.4, 0, ground(x)], [x + 0.4, 0, ground(x)], [x + 0.4, 10, ground(x)], [x - 0.4, 10, ground(x)]])} fill="#d9dee2" />
        ))}
        <polygon points={poly([[14.6, 0, ground(15)], [15, 0, ground(15)], [15, 10, ground(15)], [14.6, 10, ground(15)]])} fill="#bae6fd" />
        <polygon points={poly([[11.4, 3.4, ground(12)], [13.9, 3.4, ground(13)], [13.9, 6.6, ground(13)], [11.4, 6.6, ground(12)]])} fill="#e3ece5" stroke="#b9c9bd" strokeWidth={0.8} />
        {BUILDINGS.map((b, i) => (
          <Box key={i} b={b} />
        ))}
      </g>
      {/* Sous-bassins versants et sens du ruissellement. */}
      <g opacity={labels * (1 - groundFade * 0.7)} fill="none" strokeWidth={1.4} strokeDasharray="5 4">
        <polygon points={poly([[0.2, 0.2, 0.6], [8.6, 0.2, 0.3], [8.6, 6.4, 0.3], [4.4, 6.4, 0.4], [4.4, 9.8, 0.4], [0.2, 9.8, 0.6]])} stroke={INK} />
        <polygon points={poly([[4.6, 6.6, 0.4], [11.4, 6.6, 0.2], [11.4, 9.8, 0.2], [4.6, 9.8, 0.4]])} stroke={WATER_DEEP} />
      </g>
      <g opacity={labels * (1 - groundFade)} stroke={WATER_DEEP} strokeWidth={1.2} fill="none" markerEnd="url(#drain-fleche)">
        <defs>
          <marker id="drain-fleche" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L6,3 L0,6 z" fill={WATER_DEEP} />
          </marker>
        </defs>
        {[
          [2, 4.3, 2, 4.8],
          [6.5, 4.3, 6.5, 4.8],
          [2, 5.7, 2, 5.2],
          [3.3, 9, 3.9, 9],
          [6.4, 9.5, 8.5, 9.5],
          [6.4, 7.2, 8.5, 7.2],
          [10.6, 8, 9.5, 8],
        ].map(([x0, y0, x1, y1], i) => (
          <path key={i} d={`M${pt(x0, y0, ground(x0) + 0.05)} L${pt(x1, y1, ground(x1) + 0.05)}`} />
        ))}
      </g>
      {/* Réseau enterré. */}
      <g opacity={netIn} fill="none" strokeLinecap="round">
        {MANHOLES.map(([x, y, z]) => {
          const top = iso(x, y, ground(x));
          const bot = iso(x, y, z);
          return (
            <g key={`${x}-${y}`}>
              <line x1={top[0]} y1={top[1]} x2={bot[0]} y2={bot[1]} stroke={INK2} strokeWidth={5} opacity={0.35} />
              <ellipse cx={top[0]} cy={top[1]} rx={5} ry={2.6} fill="#ffffff" stroke={INK2} strokeWidth={1} />
            </g>
          );
        })}
        {/* Branchements des avaloirs. */}
        {[
          [2, 4.6, 0.8],
          [6.5, 4.6, 6.5],
          [2, 5.4, 4],
          [8.6, 8, 9],
        ].map(([x, y, xm], i) => (
          <path key={i} d={`M${pt(x, y, ground(x))} L${pt(xm, y < 5 ? 5 : y > 7 ? 7 : 5, xm === 9 && y > 7 ? ZL : ZC)}`} stroke={INK2} strokeWidth={1} opacity={0.7} />
        ))}
        <path d={c1} stroke={INK} strokeWidth={7} />
        <path d={c3} stroke={INK} strokeWidth={7} />
        <path d={c2} stroke={INK} strokeWidth={3.6} />
        <path d={`M${pt(13.8, 5, ZR)} L${pt(14.8, 5, ZR)}`} stroke={INK} strokeWidth={4.4} />
        <path d={c1} stroke={WATER} strokeWidth={3} strokeDasharray={`${lenC1 * 0.18} ${lenC1}`} strokeDashoffset={lenC1 * (1.05 - follow * 1.25)} opacity={follow > 0 && follow < 1 ? 1 : 0} />
        {/* Ouvrage enterré. */}
        <polygon points={poly([[11.6, 3.6, -2.6], [13.8, 3.6, -2.6], [13.8, 6.4, -2.6], [11.6, 6.4, -2.6]])} fill="#e0f2fe" stroke={INK2} strokeWidth={1} />
        <polygon points={poly([[11.6, 6.4, -2.6], [13.8, 6.4, -2.6], [13.8, 6.4, ground(13)], [11.6, 6.4, ground(12)]])} fill="#ffffff" fillOpacity={0.5} stroke={INK2} strokeWidth={1} />
        <polygon points={poly([[13.8, 3.6, -2.6], [13.8, 6.4, -2.6], [13.8, 6.4, ground(13)], [13.8, 3.6, ground(13)]])} fill="#ffffff" fillOpacity={0.35} stroke={INK2} strokeWidth={1} />
        <path d={r} stroke={WATER_DEEP} strokeWidth={0} />
      </g>
      {/* Étiquettes du réseau. */}
      <g opacity={netIn * labels} fontSize={11} fill={INK}>
        <text {...xy(iso(2.4, 5, ZC - 0.5))}>DN 1000</text>
        <text {...xy(iso(9.3, 8, ZL - 0.3))}>DN 500</text>
        <text {...xy(iso(14, 5, ZR - 0.6))}>DN 600</text>
        <text {...xy(iso(12.4, 6.6, -3.1))} textAnchor="middle">
          Ouvrage de régulation
        </text>
        <text {...xy(iso(15.2, 1, ground(15)))}>Exutoire</text>
      </g>
      <g opacity={labels * (1 - groundFade)} fontSize={11} fill={INK}>
        <text {...xy(iso(1.4, 1.2, 0.9))}>Sous-bassin 1, 75 % du débit</text>
        <text {...xy(iso(7.2, 9.6, 0.8))} fill={WATER_DEEP}>
          Sous-bassin 2, 25 %
        </text>
      </g>
    </g>
  );
}
const xy = ([x, y]: [number, number]) => ({ x, y });

/* ---------- Coupe du regard de jonction ---------- */
function RegardSection({ t }: { t: number }) {
  const f = pipeFlows(t, "B");
  const px = 120; // pixels par mètre de diamètre (DN 1000 = 120 px)
  const inv = 300; // radier du collecteur
  const yC1 = inv - f.c1.fill * px;
  const yC3 = inv - f.c3.fill * px;
  const yCh = Math.min(yC1, yC3);
  const arrow = (x: number, y: number, v: number, dir = 1) => {
    const len = 18 + v * 26;
    return <path d={`M${x},${y} l${dir * len},0 m${-dir * 7},-4 l${dir * 7},4 l${-dir * 7},4`} stroke={INK} strokeWidth={1.6} fill="none" />;
  };
  return (
    <svg viewBox="0 0 640 400" className="h-full w-full" role="img" aria-label="Coupe du regard de jonction : conduites entrantes et sortante, hauteurs d'eau et vitesses">
      {/* Sol et remblai */}
      <rect x="0" y="40" width="640" height="340" fill="#eef1f3" />
      <rect x="0" y="40" width="640" height="340" fill="url(#drain-sol2)" />
      <defs>
        <pattern id="drain-sol2" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.8" fill="#c3cbd2" />
        </pattern>
      </defs>
      <line x1="0" y1="40" x2="640" y2="40" stroke={INK2} strokeWidth={1.5} />
      <text x="12" y="32" fontSize="12" fill={INK2}>
        Chaussée
      </text>
      {/* Chambre du regard, avec sa paroi du fond en retrait pour donner la profondeur */}
      <polygon points="268,40 408,40 408,302 268,302" fill="#f4f6f7" stroke={INK2} strokeWidth={1.5} />
      <line x1="250" y1="40" x2="268" y2="28" stroke={INK2} strokeWidth={1.5} />
      <line x1="390" y1="40" x2="408" y2="28" stroke={INK2} strokeWidth={1.5} />
      <rect x="250" y="40" width="140" height="280" fill="#ffffff" fillOpacity={0.55} stroke={INK} strokeWidth={6} />
      {/* Conduite entrante amont DN 1000 */}
      <rect x="0" y={inv - px} width="252" height={px} fill="#ffffff" stroke={INK} strokeWidth={3} />
      <rect x="2" y={yC1} width="248" height={inv - yC1} fill={WATER} opacity={0.75} />
      {/* Conduite sortante aval DN 1000 */}
      <rect x="388" y={inv - px + 4} width="252" height={px} fill="#ffffff" stroke={INK} strokeWidth={3} />
      <rect x="390" y={yC3 + 4} width="248" height={inv + 4 - (yC3 + 4)} fill={WATER} opacity={0.75} />
      {/* Embouchures des conduites dans les parois */}
      <ellipse cx="252" cy={inv - px / 2} rx="12" ry={px / 2} fill="none" stroke={INK} strokeWidth={2} />
      <ellipse cx="388" cy={inv - px / 2 + 4} rx="12" ry={px / 2} fill="none" stroke={INK} strokeWidth={2} />
      {/* Eau dans la chambre : cunette et surface libre */}
      <rect x="253" y={yCh} width="134" height={inv + 4 - yCh} fill={WATER} opacity={0.75} />
      <line x1="0" y1={yC1} x2="250" y2={yC1} stroke={WATER_DEEP} strokeWidth={1.5} />
      <line x1="390" y1={yC3 + 4} x2="640" y2={yC3 + 4} stroke={WATER_DEEP} strokeWidth={1.5} />
      {/* Branchement latéral DN 500, vu en face sur la paroi du fond */}
      <circle cx="320" cy={inv - 0.6 * px} r={0.25 * px} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
      <clipPath id="drain-c2">
        <circle cx="320" cy={inv - 0.6 * px} r={0.25 * px - 1} />
      </clipPath>
      <rect clipPath="url(#drain-c2)" x="280" y={inv - 0.6 * px + 0.25 * px - f.c2.fill * 0.5 * px} width="80" height={f.c2.fill * 0.5 * px} fill={WATER} opacity={0.8} />
      {/* Vitesses */}
      {f.c1.v > 0 ? arrow(110, yC1 + (inv - yC1) / 2, f.c1.v) : null}
      {f.c3.v > 0 ? arrow(470, yC3 + 4 + (inv - yC3) / 2, f.c3.v) : null}
      {/* Cotes et valeurs */}
      <g fontSize="12" fill={INK}>
        <text x="12" y={inv - px - 10}>Amont, DN 1000</text>
        <text x="400" y={inv - px - 8}>Aval, DN 1000</text>
        <text x="320" y={inv - 0.6 * px - 0.25 * px - 8} textAnchor="middle">
          Branchement DN 500
        </text>
        <text x="12" y={inv + 26}>
          Remplissage {fr(f.c1.fill * 100, 0)} %, {fr(f.c1.v, 2)} m/s
        </text>
        <text x="400" y={inv + 30}>
          Remplissage {fr(f.c3.fill * 100, 0)} %, {fr(f.c3.v, 2)} m/s
        </text>
        <text x="320" y="364" textAnchor="middle" fill={INK2}>
          Branchement : remplissage {fr(f.c2.fill * 100, 0)} %, {fr(f.c2.v, 2)} m/s
        </text>
      </g>
    </svg>
  );
}

/* ---------- Coupe de l'ouvrage de régulation ---------- */
function RegulationSection({ t }: { t: number }) {
  const r = routingAt(t);
  const mpx = 90; // pixels par mètre de hauteur
  const fond = 330;
  const yW = fond - r.h * mpx;
  const yDev = fond - DEVERSOIR * mpx;
  return (
    <svg viewBox="0 0 640 400" className="h-full w-full" role="img" aria-label="Coupe de l'ouvrage de régulation : arrivée, stockage, tranquillisation, orifice, restitution et déversoir">
      <rect x="0" y="40" width="640" height="340" fill="#eef1f3" />
      <line x1="0" y1="40" x2="640" y2="40" stroke={INK2} strokeWidth={1.5} />
      {/* Chambre d'arrivée */}
      <rect x="20" y="60" width="90" height={fond - 60} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <rect x="0" y={fond - 120 - 30} width="24" height="30" fill={WATER} opacity={qIn(t) > 0 ? 0.8 : 0} />
      {/* Volume de stockage */}
      <rect x="110" y="60" width="380" height={fond - 60} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <rect x="23" y={Math.max(yW, 62)} width="465" height={fond - Math.max(yW, 62)} fill={WATER} opacity={0.6} />
      {/* Mur de tranquillisation, ajouré en pied */}
      <rect x="150" y="90" width="8" height={fond - 120} fill={INK} />
      {/* Déversoir de sécurité */}
      <line x1="490" y1={yDev} x2="560" y2={yDev} stroke={INK} strokeWidth={4} />
      <line x1="490" y1="60" x2="490" y2={yDev} stroke={INK} strokeWidth={5} />
      {/* Chambre de régulation et orifice */}
      <rect x="490" y={yDev} width="110" height={fond - yDev} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <circle cx="490" cy={fond - 14} r="11" fill={r.qout > 0 ? WATER_DEEP : "#ffffff"} stroke={INK} strokeWidth={2} />
      {/* Conduite de restitution */}
      <rect x="600" y={fond - 54} width="40" height="54" fill="#ffffff" stroke={INK} strokeWidth={3} />
      <rect x="602" y={fond - 54 * Math.min(1, r.qout / 0.434)} width="38" height={54 * Math.min(1, r.qout / 0.434)} fill={WATER} opacity={0.8} />
      {/* Échelle des hauteurs */}
      <g fontSize="11" fill={INK2}>
        {[0, 1, 2].map((m) => (
          <g key={m}>
            <line x1="112" x2="122" y1={fond - m * mpx} y2={fond - m * mpx} stroke={INK2} />
            <text x="126" y={fond - m * mpx + 4}>{m} m</text>
          </g>
        ))}
      </g>
      <g fontSize="12" fill={INK}>
        <text x="20" y="54">
          Chambre d&apos;arrivée
        </text>
        <text x="300" y="80" textAnchor="middle">
          Volume de stockage
        </text>
        <text x="162" y="104">
          Tranquillisation
        </text>
        <text x="636" y={yDev - 10} textAnchor="end">
          Déversoir, crête à {fr(DEVERSOIR, 1)} m
        </text>
        <text x="636" y={fond + 24} textAnchor="end">
          Orifice de 30 cm
        </text>
        <text x="636" y={fond + 42} textAnchor="end">Restitution DN 600</text>
        <text x="300" y={Math.min(fond - 8, Math.max(yW + 18, 100))} textAnchor="middle" fill={WATER_DEEP}>
          Hauteur d&apos;eau {fr(r.h, 2)} m
        </text>
      </g>
    </svg>
  );
}

/* ---------- Hydrogrammes ---------- */
function Hydrogram({ t, compare }: { t: number; compare: number }) {
  const W = 600;
  const H = 220;
  const X = (tm: number) => 40 + (tm / BASIN.tEnd) * (W - 80);
  const Y = (q: number) => H - 30 - (q / 1.3) * (H - 50);
  const inPath = "M" + ROUTING.map((p) => `${X(p.t)},${Y(p.qin)}`).join("L");
  const outPath = "M" + ROUTING.map((p) => `${X(p.t)},${Y(p.qout)}`).join("L");
  const area = inPath + "L" + [...ROUTING].reverse().map((p) => `${X(p.t)},${Y(p.qout)}`).join("L") + "Z";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label="Hydrogrammes comparés : débit entrant et débit sortant de l'ouvrage">
      <g fontSize="11" fill={INK2}>
        {[0, 0.4, 0.8, 1.2].map((q) => (
          <g key={q}>
            <line x1={40} x2={W - 20} y1={Y(q)} y2={Y(q)} stroke="#e1e5e8" />
            <text x={34} y={Y(q) + 4} textAnchor="end">
              {fr(q, 1)}
            </text>
          </g>
        ))}
        {[0, 30, 60, 90, 120, 150, 180].map((m) => (
          <text key={m} x={X(m)} y={H - 12} textAnchor="middle">
            {m}
          </text>
        ))}
        <text x={W - 6} y={H - 12} textAnchor="end">
          min
        </text>
        <text x={40} y={14}>
          m³/s
        </text>
      </g>
      <path d={area} fill={WATER} opacity={0.18 * compare} />
      <path d={inPath} fill="none" stroke={INK} strokeWidth={2} />
      <path d={outPath} fill="none" stroke={WATER_DEEP} strokeWidth={2.4} opacity={compare} />
      <line x1={X(t)} x2={X(t)} y1={20} y2={H - 30} stroke={INK2} strokeDasharray="3 3" opacity={1 - compare} />
      <g opacity={compare} fontSize="11">
        <circle cx={X(PEAK_IN.t)} cy={Y(PEAK_IN.q)} r={3.5} fill={INK} />
        <circle cx={X(PEAK_OUT_B.t)} cy={Y(PEAK_OUT_B.qout)} r={3.5} fill={WATER_DEEP} />
        <path d={`M${X(PEAK_IN.t)},${Y(PEAK_OUT_B.qout) - 22} L${X(PEAK_OUT_B.t)},${Y(PEAK_OUT_B.qout) - 22}`} stroke={INK2} markerEnd="url(#drain-fleche2)" />
        <defs>
          <marker id="drain-fleche2" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L6,3 L0,6 z" fill={INK2} />
          </marker>
        </defs>
        <text x={(X(PEAK_IN.t) + X(PEAK_OUT_B.t)) / 2} y={Y(PEAK_OUT_B.qout) - 28} textAnchor="middle" fill={INK2}>
          {DECALAGE} min
        </text>
        <text x={X(PEAK_IN.t) + 8} y={Y(PEAK_IN.q) + 4} fill={INK}>
          A, sans ouvrage : {fr(PEAK_IN.q, 2)} m³/s
        </text>
        <text x={X(112)} y={Y(routingAt(112).qout) - 10} fill={WATER_DEEP}>
          B, avec ouvrage : {fr(PEAK_OUT_B.qout, 2)} m³/s
        </text>
      </g>
    </svg>
  );
}

/** Jauges de remplissage : une grandeur, une échelle, une unité. */
function FillGauges({ t }: { t: number }) {
  const f = pipeFlows(t, "B");
  const rows: [string, number, number][] = [
    ["Amont DN 1000", f.c1.fill, f.c1.v],
    ["Branchement DN 500", f.c2.fill, f.c2.v],
    ["Aval DN 1000", f.c3.fill, f.c3.v],
  ];
  return (
    <div className="space-y-2">
      {rows.map(([k, fill, v]) => (
        <div key={k} className="grid grid-cols-[9.5rem_1fr_6.5rem] items-center gap-3">
          <span>{k}</span>
          <span className="h-2 bg-paper-3">
            <span className="block h-2 bg-[#0284c7]" style={{ width: `${fill * 100}%` }} />
          </span>
          <span className="tabular-nums">
            {fr(fill * 100, 0)} %, {fr(v, 2)} m/s
          </span>
        </div>
      ))}
    </div>
  );
}

export function DrainageScene({ progress: p, narrow }: { progress: number; narrow: boolean }) {
  const labels = ease.out(segment(p, 0.03, 0.1));
  const groundFade = ease.inOut(segment(p, A.plongee, A.plongee + 0.08)) * (1 - ease.inOut(segment(p, A.retour, A.retour + 0.06)) * 0.75);
  const netIn = ease.out(segment(p, A.plongee + 0.03, A.plongee + 0.09));
  const follow = segment(p, A.plongee + 0.08, A.regard);
  const toRegard = ease.inOut(segment(p, A.regard - 0.02, A.regard + 0.05));
  const toBassin = ease.inOut(segment(p, A.ouvrage - 0.02, A.ouvrage + 0.04));
  const back = ease.inOut(segment(p, A.retour, A.retour + 0.07));

  let cam = mixCam(CAM.ville, CAM.plongee, ease.inOut(segment(p, A.plongee, A.plongee + 0.1)));
  cam = mixCam(cam, CAM.regard, toRegard);
  cam = mixCam(cam, CAM.bassin, toBassin);
  cam = mixCam(cam, CAM.ville, back);

  // Temps de l'orage (minutes) : faible débit dans le regard, montée pendant la simulation, cycle complet dans l'ouvrage.
  const t =
    p < A.simulation
      ? lerp(4, 12, segment(p, A.regard, A.simulation))
      : p < A.ouvrage
        ? lerp(12, 90, segment(p, A.simulation, A.ouvrage - 0.02))
        : p < A.comparaison
          ? lerp(0, BASIN.tEnd, segment(p, A.ouvrage + 0.03, A.comparaison))
          : 90;

  const regardIn = ease.out(segment(p, A.regard + 0.04, A.regard + 0.08)) * (1 - ease.out(segment(p, A.ouvrage - 0.03, A.ouvrage)));
  const ouvrageIn = ease.out(segment(p, A.ouvrage + 0.03, A.ouvrage + 0.07)) * (1 - ease.out(segment(p, A.comparaison - 0.01, A.comparaison + 0.02)));
  const compareIn = ease.out(segment(p, A.comparaison, A.comparaison + 0.04)) * (1 - ease.out(segment(p, A.retour, A.retour + 0.04)));
  const simul = p >= A.simulation && p < A.ouvrage;
  const finalIn = ease.out(segment(p, A.retour + 0.05, A.retour + 0.09));
  const fNow = pipeFlows(t, "B");

  return (
    <div className="relative flex h-full w-full flex-col gap-3">
      <div className={`relative min-h-0 flex-1 ${narrow ? "[&_text]:text-[19px]" : ""}`}>
        <svg viewBox={cam.join(" ")} className="absolute inset-0 h-full w-full" role="img" aria-label="Quartier en vue axonométrique, réseau pluvial enterré et ouvrage de régulation">
          <City groundFade={groundFade} netIn={netIn} follow={follow} labels={labels} />
        </svg>
        {/* Gros plans : la caméra a rejoint l'ouvrage, la coupe prend le relais. */}
        {regardIn > 0.01 ? (
          <div className="absolute inset-0 bg-paper" style={{ opacity: regardIn }}>
            <RegardSection t={t} />
          </div>
        ) : null}
        {ouvrageIn > 0.01 ? (
          <div className="absolute inset-0 bg-paper" style={{ opacity: ouvrageIn }}>
            <RegulationSection t={t} />
          </div>
        ) : null}
        {compareIn > 0.01 ? (
          <div className="absolute inset-0 flex flex-col justify-center bg-paper" style={{ opacity: compareIn }}>
            <Hydrogram t={t} compare={1} />
          </div>
        ) : null}
        <p className="absolute right-0 top-0 bg-paper/90 px-2 py-1 text-caption tabular-nums text-ink-2">
          {p < A.regard ? "Temps sec" : `Orage, ${fr(p >= A.comparaison ? BASIN.tEnd : t, 0)} min`}
        </p>
      </div>

      {/* Données : elles changent avec le défilement, chacune avec son unité. */}
      <div className="shrink-0 text-caption text-ink-2">
        {simul && !narrow ? <FillGauges t={t} /> : null}
        {simul && narrow ? (
          <p className="tabular-nums">
            Débit entrant {fr(qIn(t), 2)} m³/s. Aval DN 1000 : {fr(fNow.c3.fill * 100, 0)} %, {fr(fNow.c3.v, 2)} m/s.
          </p>
        ) : null}
        {p >= A.regard && p < A.simulation ? (
          <p className="tabular-nums">
            Débit entrant {fr(qIn(t), 2)} m³/s. Surface libre : la ligne piézométrique se confond avec la surface de l&apos;eau.
          </p>
        ) : null}
        {ouvrageIn > 0.5 ? (
          <p className="tabular-nums">
            Entrée {fr(routingAt(t).qin, 2)} m³/s, sortie {fr(routingAt(t).qout, 2)} m³/s, volume stocké {fr(BASIN.area * routingAt(t).h, 0)} m³.
          </p>
        ) : null}
        {compareIn > 0.5 ? (
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Pointe entrante", `${fr(PEAK_IN.q, 2)} m³/s`],
              ["Pointe sortante B", `${fr(PEAK_OUT_B.qout, 2)} m³/s`],
              ["Volume stocké B", `${fr(VOLUME_STOCKE, 0)} m³`],
              ["Débordement A", `${fr(VOLUME_DEBORDE, 0)} m³`],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-line pt-1.5">
                <dt>{k}</dt>
                <dd className="text-body text-ink tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {finalIn > 0.05 ? (
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4" style={{ opacity: finalIn }}>
            {[
              ["Sous-bassins", "2"],
              ["Collecteur", `${PIPES.c1.L + PIPES.c3.L} m, DN 1000`],
              ["Hauteur maximale", `${fr(HMAX, 2)} m`],
              ["Restitution maximale", `${fr(PEAK_OUT_B.qout, 2)} m³/s`],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-line pt-1.5">
                <dt>{k}</dt>
                <dd className="text-body text-ink tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <span className="sr-only">Débit maximal de la restitution avant débordement : {fr(Q_MAX_SANS_DEBORDEMENT, 2)} m³/s.</span>
    </div>
  );
}
