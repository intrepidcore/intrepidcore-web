import { ease, lerp, segment } from "@/lib/motion";
import { fr, NETWORK_PRESSURES, NETWORK_STEPS, NODES, PIPES, TOLERANCE } from "@/lib/demo-calc";
import { colormap, LEGEND_STOPS } from "./colormap";

/*
  Scène AEP, pilotée par la progression du défilement :
  0,00 à 0,18  le réseau se dessine (conduites, nœuds, cotes)
  0,18 à 0,30  le réservoir et les demandes aux nœuds apparaissent
  0,30 à 0,64  le défilement parcourt les itérations réelles de Hardy Cross
  0,64 à 0,82  les pressions de service colorent les nœuds
  0,82 à 1,00  le bilan du calcul s'affiche
*/
const PMIN = 20;
const PMAX = 60;

export function AepScene({ progress: p, narrow }: { progress: number; narrow: boolean }) {
  const draw = ease.out(segment(p, 0, 0.18));
  const demand = segment(p, 0.18, 0.3);
  const iterT = segment(p, 0.3, 0.64) * (NETWORK_STEPS.length - 1);
  const i0 = Math.floor(iterT);
  const i1 = Math.min(NETWORK_STEPS.length - 1, i0 + 1);
  const k = iterT - i0;
  const q = (id: string) => lerp(NETWORK_STEPS[i0].q[id], NETWORK_STEPS[i1].q[id], k);
  const flowOn = segment(p, 0.3, 0.34);
  const press = segment(p, 0.64, 0.82);
  const result = segment(p, 0.82, 0.92);
  const residual = lerp(NETWORK_STEPS[i0].residual, NETWORK_STEPS[i1].residual, k);
  const pMinNode = Object.entries(NETWORK_PRESSURES).sort((a, b) => a[1] - b[1])[0];

  const maxLog = Math.log10(NETWORK_STEPS[0].residual);
  const minLog = Math.log10(TOLERANCE) - 1;
  const yOf = (r: number) => 18 + ((maxLog - Math.log10(Math.max(r, 1e-6))) / (maxLog - minLog)) * 74;

  return (
    <div className="relative flex h-full w-full flex-col gap-3">
      <svg viewBox="0 22 440 350" className="min-h-0 w-full flex-1" role="img" aria-label="Réseau d'eau potable à deux boucles : débits corrigés par itérations, puis pressions aux nœuds.">
        {PIPES.map((pp, n) => {
          const A = NODES[pp.a];
          const B = NODES[pp.b];
          const t = segment(draw, n * 0.08, n * 0.08 + 0.4);
          const Q = q(pp.id);
          const w = flowOn > 0 ? 1.5 + Math.min(Math.abs(Q) / 90, 9) * flowOn : 1.5;
          const fwd = Q >= 0;
          return (
            <g key={pp.id}>
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="var(--line)" strokeWidth={w + 3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - t} />
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="var(--cyan)" strokeWidth={w} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - t} />
              {flowOn > 0 ? (
                <line
                  x1={fwd ? A.x : B.x}
                  y1={fwd ? A.y : B.y}
                  x2={fwd ? B.x : A.x}
                  y2={fwd ? B.y : A.y}
                  stroke="var(--paper)"
                  strokeOpacity={0.8 * flowOn}
                  strokeWidth={Math.max(1, w * 0.35)}
                  strokeDasharray="3 21"
                  style={{ animation: "flow-dash 900ms linear infinite" }}
                />
              ) : null}
              {flowOn > 0 && !narrow ? (
                <text
                  x={(A.x + B.x) / 2 + (A.x === B.x ? 12 : 0)}
                  y={(A.y + B.y) / 2 + (A.y === B.y ? -10 : 4)}
                  className="text-[11px] tabular-nums"
                  fill="var(--ink-3)"
                  textAnchor={A.x === B.x ? "start" : "middle"}
                  opacity={flowOn}
                >
                  {(Math.abs(Q) / 3.6).toFixed(0)} L/s
                </text>
              ) : null}
            </g>
          );
        })}
        {Object.entries(NODES).map(([key, n]) => {
          const id = Number(key);
          const appear = segment(draw, 0.25 + id * 0.05, 0.5 + id * 0.05);
          const pres = NETWORK_PRESSURES[id];
          const fill = id === 1 ? "var(--paper)" : press > 0 ? colormap(((pres - PMIN) / (PMAX - PMIN)) * press) : "var(--paper)";
          return (
            <g key={key} opacity={appear}>
              {id === 1 ? (
                <rect x={n.x - 13} y={n.y - 13} width="26" height="26" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
              ) : (
                <circle cx={n.x} cy={n.y} r={7 + 3 * press} fill={fill} stroke="var(--ink)" strokeWidth="1.5" />
              )}
              <text
                x={id === 1 ? n.x : n.x + (n.x > 300 ? 14 : -14)}
                y={id === 1 ? n.y + 30 : n.y - 12}
                className="text-[11px]"
                fill="var(--ink-3)"
                textAnchor={id === 1 ? "middle" : n.x > 300 ? "start" : "end"}
              >
                {id === 1 ? "Réservoir, 210 m" : press > 0.5 ? `${fr(pres, 0)} m` : `${n.label}, z = ${n.z} m`}
              </text>
              {/* Demande au nœud : une flèche qui sort du réseau. */}
              {id !== 1 && demand > 0 ? (
                <g opacity={demand}>
                  <line x1={n.x} y1={n.y + 9} x2={n.x} y2={n.y + 9 + 16 * demand} stroke="var(--ink-2)" strokeWidth="1.2" />
                  <path d={`M${n.x - 3} ${n.y + 9 + 16 * demand - 4} L${n.x} ${n.y + 9 + 16 * demand} L${n.x + 3} ${n.y + 9 + 16 * demand - 4}`} fill="none" stroke="var(--ink-2)" strokeWidth="1.2" />
                  {!narrow ? (
                    <text x={n.x + 6} y={n.y + 26} className="text-[10px] tabular-nums" fill="var(--ink-3)">
                      {fr(n.demand / 3.6, 0)} L/s
                    </text>
                  ) : null}
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div className="grid shrink-0 grid-cols-1 gap-3 md:grid-cols-2">
      {/* Courbe d'erreur : elle suit les itérations parcourues. */}
      <div className={narrow && result > 0.5 ? "hidden" : undefined}>
        <div className="border border-line bg-paper/90 p-3" style={{ opacity: segment(p, 0.3, 0.36) }}>
        <p className="text-caption text-ink-3">Déséquilibre des boucles</p>
        <svg viewBox="0 0 200 100" className="mt-1 h-16 w-full sm:h-20" preserveAspectRatio="none">
          <line x1="0" x2="200" y1={yOf(TOLERANCE)} y2={yOf(TOLERANCE)} stroke="var(--ink-3)" strokeDasharray="3 3" />
          <polyline
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.5"
            points={NETWORK_STEPS.slice(0, i0 + 1)
              .map((s, n) => `${(n / (NETWORK_STEPS.length - 1)) * 200},${yOf(s.residual)}`)
              .concat(`${(iterT / (NETWORK_STEPS.length - 1)) * 200},${yOf(residual)}`)
              .join(" ")}
          />
          <circle cx={(iterT / (NETWORK_STEPS.length - 1)) * 200} cy={yOf(residual)} r="3.5" fill="var(--cyan)" />
        </svg>
        <p className="text-caption tabular-nums text-ink-2">
          Itération {fr(Math.min(iterT, NETWORK_STEPS.length - 1), 0)}, {residual < 0.01 ? `${fr(residual * 1000, 2)} mm` : `${fr(residual, 2)} m`}
        </p>
      </div>

      {/* Légende des pressions. */}
      <div className="absolute right-0 top-0 flex items-stretch gap-2" style={{ opacity: press }}>
        <svg width="10" height="96" aria-hidden>
          <defs>
            <linearGradient id="aep-leg" x1="0" y1="1" x2="0" y2="0">
              {LEGEND_STOPS.map((s) => (
                <stop key={s.offset} offset={s.offset} stopColor={s.color} />
              ))}
            </linearGradient>
          </defs>
          <rect width="10" height="96" fill="url(#aep-leg)" />
        </svg>
        <div className="flex flex-col justify-between text-caption tabular-nums text-ink-3">
          <span>{PMAX} m</span>
          <span>Pression</span>
          <span>{PMIN} m</span>
        </div>
      </div>

      </div>
      {/* Bilan du calcul. */}
      <div className={narrow && result <= 0.5 ? "hidden" : undefined}>
      <div className="border border-ink bg-paper p-3 sm:p-4" style={{ opacity: result, transform: `translateY(${(1 - result) * 12}px)` }}>
        <p className="text-caption text-ink-3">Bilan du calcul</p>
        <p className="mt-1 text-small tabular-nums">
          Convergé en {NETWORK_STEPS.length - 1} itérations, déséquilibre {fr(NETWORK_STEPS[NETWORK_STEPS.length - 1].residual * 1000, 2)} mm
        </p>
        <p className="mt-1 text-small tabular-nums">
          Pression la plus faible : {fr(pMinNode[1], 1)} m au nœud {pMinNode[0]}
        </p>
      </div>
      </div>
      </div>
    </div>
  );
}
