import { ease, lerp, segment } from "@/lib/motion";
import { BEAM, BEAM_MAX, BEAM_MOMENT, beamDeflection, fr } from "@/lib/demo-calc";
import { colormap, LEGEND_STOPS } from "./colormap";

/*
  Scène Structure, pilotée par la progression du défilement :
  0,00 à 0,20  l'ossature se construit (poteaux, puis poutres)
  0,20 à 0,36  le maillage apparaît (nœuds et éléments)
  0,36 à 0,52  les charges arrivent (permanentes, exploitation, vent)
  0,52 à 0,68  la caméra s'approche d'une poutre, le reste s'efface
  0,68 à 0,86  la poutre fléchit ; la couleur suit la flèche réelle
  0,86 à 1,00  les résultats s'affichent
  La poutre isolée est calculée sur deux appuis simples (lib/demo-calc).
*/

const S = 30;
const iso = (x: number, y: number, z: number): [number, number] => [300 + (x - y) * 0.866 * S, 245 + (x + y) * 0.5 * S - z * S];

type Member = { a: [number, number, number]; b: [number, number, number]; kind: "col" | "beam"; key: string };
const XS = [0, 6, 12];
const YS = [5, 0]; // l'arrière d'abord, pour l'ordre de tracé
const ZS = [0, 3.5, 7];
const MEMBERS: Member[] = [];
for (const y of YS) for (const x of XS) for (let k = 0; k < 2; k++) MEMBERS.push({ a: [x, y, ZS[k]], b: [x, y, ZS[k + 1]], kind: "col", key: `c${x}-${y}-${k}` });
for (const z of [3.5, 7]) {
  for (const y of YS) for (let i = 0; i < 2; i++) MEMBERS.push({ a: [XS[i], y, z], b: [XS[i + 1], y, z], kind: "beam", key: `bx${i}-${y}-${z}` });
  for (const x of XS) MEMBERS.push({ a: [x, 5, z], b: [x, 0, z], kind: "beam", key: `by${x}-${z}` });
}
const STUDIED = "bx0-0-3.5";
const DIV = 4; // éléments par barre
const N_NODES = XS.length * YS.length * ZS.length + MEMBERS.length * (DIV - 1);
const N_ELEMS = MEMBERS.length * DIV;

const [BA, BB] = [iso(0, 0, 3.5), iso(BEAM.L, 0, 3.5)];
const FULL = [0, 0, 800, 520];
const ZOOM = [(BA[0] + BB[0]) / 2 - 130, (BA[1] + BB[1]) / 2 - 92, 260, 169];
const AMP = 100; // amplification visuelle de la déformée

function Arrow({ x, y, dx, dy, color, w = 1.4 }: { x: number; y: number; dx: number; dy: number; color: string; w?: number }) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const hx = x + dx;
  const hy = y + dy;
  return (
    <g stroke={color} strokeWidth={w} fill="none" strokeLinecap="round">
      <line x1={x} y1={y} x2={hx} y2={hy} />
      <path d={`M${hx - ux * 5 - uy * 3} ${hy - uy * 5 + ux * 3} L${hx} ${hy} L${hx - ux * 5 + uy * 3} ${hy - uy * 5 - ux * 3}`} />
    </g>
  );
}

export function StructureScene({ progress: p, narrow }: { progress: number; narrow: boolean }) {
  const cols = segment(p, 0, 0.11);
  const beams = segment(p, 0.08, 0.2);
  const mesh = segment(p, 0.2, 0.36);
  const gLoad = segment(p, 0.36, 0.42);
  const qLoad = segment(p, 0.42, 0.47);
  const wLoad = segment(p, 0.47, 0.52);
  const zoom = ease.inOut(segment(p, 0.52, 0.68));
  const deform = ease.inOut(segment(p, 0.68, 0.86));
  const result = segment(p, 0.86, 0.94);
  const count = ease.out(segment(p, 0.88, 0.98));

  const vb = FULL.map((v, i) => lerp(v, ZOOM[i], zoom));
  const dim = 1 - 0.8 * zoom;

  let colIdx = 0;
  let beamIdx = 0;

  return (
    <div className="relative h-full w-full">
      <svg viewBox={vb.join(" ")} className="h-full w-full" role="img" aria-label="Ossature de bâtiment : construction, maillage, charges, puis flèche d'une poutre isolée.">
        {/* Sol */}
        <path d={`M${iso(-1, -1, 0).join(" ")} L${iso(13, -1, 0).join(" ")} L${iso(13, 6, 0).join(" ")} L${iso(-1, 6, 0).join(" ")} Z`} fill="var(--paper-2)" opacity={cols * dim} />
        {MEMBERS.map((m) => {
          const studied = m.key === STUDIED;
          const t = m.kind === "col" ? segment(cols, (colIdx++ / 12) * 0.6, (colIdx / 12) * 0.6 + 0.4) : segment(beams, (beamIdx++ / 14) * 0.6, (beamIdx / 14) * 0.6 + 0.4);
          if (t <= 0) return null;
          const [x1, y1] = iso(...m.a);
          const [x2, y2] = iso(...m.b);
          const op = studied ? 1 : dim;
          const hide = studied && deform > 0;
          return (
            <g key={m.key} opacity={op}>
              {!hide ? (
                <line
                  x1={x1}
                  y1={y1}
                  x2={lerp(x1, x2, t)}
                  y2={lerp(y1, y2, t)}
                  stroke={studied && zoom > 0 ? "var(--ink)" : m.kind === "col" ? "var(--ink-2)" : "var(--ink)"}
                  strokeWidth={m.kind === "col" ? 2.2 : 2}
                  strokeLinecap="round"
                />
              ) : null}
              {/* Maillage : nœuds intermédiaires de chaque barre. */}
              {mesh > 0 && !hide
                ? Array.from({ length: DIV - 1 }, (_, k) => {
                    const f = (k + 1) / DIV;
                    const show = segment(mesh, f * 0.5, f * 0.5 + 0.4);
                    return <circle key={k} cx={lerp(x1, x2, f)} cy={lerp(y1, y2, f)} r={1.6} fill="var(--cyan)" opacity={show} />;
                  })
                : null}
            </g>
          );
        })}
        {/* Nœuds d'assemblage. */}
        {mesh > 0
          ? XS.flatMap((x) =>
              YS.flatMap((y) =>
                ZS.map((z) => {
                  const [cx, cy] = iso(x, y, z);
                  return <rect key={`${x}${y}${z}`} x={cx - 2.5} y={cy - 2.5} width="5" height="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" opacity={mesh * dim} />;
                }),
              ),
            )
          : null}

        {/* Charges permanentes (G) et d'exploitation (Q) sur les poutres. */}
        {MEMBERS.filter((m) => m.kind === "beam").map((m) => {
          const [x1, y1] = iso(...m.a);
          const [x2, y2] = iso(...m.b);
          const n = narrow ? 2 : 4;
          const studied = m.key === STUDIED;
          return (
            <g key={`l${m.key}`} opacity={studied ? 1 : dim}>
              {Array.from({ length: n }, (_, k) => {
                const f = (k + 0.5) / n;
                const x = lerp(x1, x2, f);
                const y = lerp(y1, y2, f);
                return (
                  <g key={k}>
                    {gLoad > 0 ? <Arrow x={x - 2} y={y - 22 * gLoad - 4} dx={0} dy={18 * gLoad} color="var(--ink-3)" /> : null}
                    {qLoad > 0 ? <Arrow x={x + 3} y={y - 16 * qLoad - 4} dx={0} dy={12 * qLoad} color="var(--cyan-ink)" /> : null}
                  </g>
                );
              })}
            </g>
          );
        })}
        {/* Action latérale (vent) sur la façade gauche. */}
        {wLoad > 0
          ? [3.5, 7].map((z) =>
              YS.map((y) => {
                const [x, sy] = iso(0, y, z);
                return (
                  <g key={`w${y}${z}`} opacity={dim}>
                    <Arrow x={x - 36 * wLoad - 6} y={sy} dx={30 * wLoad} dy={0} color="var(--ink)" w={1.6} />
                  </g>
                );
              }),
            )
          : null}

        {/* Poutre étudiée : appuis simples et déformée exacte, colorée par la flèche. */}
        {deform > 0 ? (
          <g>
            {[BA, BB].map(([x, y], k) => (
              <path key={k} d={`M${x} ${y + 1} l-5 8 h10 z`} fill="var(--paper)" stroke="var(--ink)" strokeWidth="1" opacity={deform} />
            ))}
            {Array.from({ length: 40 }, (_, k) => {
              const xa = (k / 40) * BEAM.L;
              const xb = ((k + 1) / 40) * BEAM.L;
              const [ax, ay] = iso(xa, 0, 3.5);
              const [bx, by] = iso(xb, 0, 3.5);
              const wa = beamDeflection(xa) * deform;
              const wb = beamDeflection(xb) * deform;
              return (
                <line
                  key={k}
                  x1={ax}
                  y1={ay + wa * AMP * S}
                  x2={bx}
                  y2={by + wb * AMP * S}
                  stroke={colormap(((wa + wb) / 2) / BEAM_MAX)}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
              );
            })}
            {/* Position initiale, en pointillé. */}
            <line x1={BA[0]} y1={BA[1]} x2={BB[0]} y2={BB[1]} stroke="var(--ink-3)" strokeWidth="0.8" strokeDasharray="2 2" opacity={deform} />
          </g>
        ) : null}
      </svg>

      {/* Légendes des charges. */}
      <ul className="absolute left-0 top-0 space-y-1 bg-paper-2/90 py-1.5 pr-3 text-caption text-ink-2" style={{ opacity: Math.max(gLoad, 0) * (1 - zoom) }}>
        <li className="flex items-center gap-2" style={{ opacity: gLoad }}>
          <span className="h-0.5 w-4 bg-ink-3" /> Charges permanentes
        </li>
        <li className="flex items-center gap-2" style={{ opacity: qLoad }}>
          <span className="h-0.5 w-4 bg-cyan-ink" /> Charges d&apos;exploitation
        </li>
        <li className="flex items-center gap-2" style={{ opacity: wLoad }}>
          <span className="h-0.5 w-4 bg-ink" /> Action du vent
        </li>
      </ul>
      <p className="absolute left-0 top-0 text-caption tabular-nums text-ink-3" style={{ opacity: mesh * (1 - gLoad) }}>
        Maillage : {N_NODES} nœuds, {N_ELEMS} éléments, {DIV} par barre
      </p>

      {/* Légende de la flèche. */}
      <div className="absolute right-0 top-0 flex items-stretch gap-2" style={{ opacity: deform }}>
        <svg width="10" height="104" aria-hidden>
          <defs>
            <linearGradient id="str-leg" x1="0" y1="1" x2="0" y2="0">
              {LEGEND_STOPS.map((s) => (
                <stop key={s.offset} offset={s.offset} stopColor={s.color} />
              ))}
            </linearGradient>
          </defs>
          <rect width="10" height="104" fill="url(#str-leg)" />
        </svg>
        <div className="flex flex-col justify-between text-caption tabular-nums text-ink-3">
          <span>{fr(BEAM_MAX * 1000, 1)} mm</span>
          <span>Flèche</span>
          <span>0 mm</span>
        </div>
      </div>
      <p className="absolute left-0 top-0 text-caption text-ink-3" style={{ opacity: deform }}>
        Déformée amplifiée {AMP} fois
      </p>

      {/* Résultat : la valeur se révèle avec le défilement. */}
      <div
        className="absolute bottom-7 left-0 w-[min(20rem,70%)] border border-ink bg-paper p-4"
        style={{ opacity: result, transform: `translateY(${(1 - result) * 12}px)` }}
      >
        <p className="text-caption text-ink-3">Poutre de {fr(BEAM.L, 0)} m, 30 × 50 cm, béton C25/30, 25 kN/m</p>
        <p className="mt-2 text-h3 font-light tabular-nums tracking-[-0.01em]">{fr(BEAM_MAX * 1000 * count, 2)} mm</p>
        <p className="text-small text-ink-2">Flèche maximale, soit L/{Math.round(BEAM.L / BEAM_MAX).toLocaleString("fr-FR")}</p>
        <p className="mt-2 text-small tabular-nums text-ink-2">Moment maximal {fr((BEAM_MOMENT / 1000) * count, 1)} kN·m</p>
        <p className="mt-1 text-small text-ink-2">Limite d&apos;aspect L/250 = 24 mm : respectée</p>
      </div>
      <p className="absolute bottom-0 left-0 text-caption text-ink-3">Illustration pédagogique, calcul analytique : pas un résultat du solveur de LCPI.</p>
    </div>
  );
}
