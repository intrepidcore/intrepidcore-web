"use client";

import { useReducedMotion, useScrollProgress } from "@/components/motion/useScrollProgress";
import { ease, lerp, segment } from "@/lib/motion";
import { cn } from "@/lib/utils";

/*
  Illustration d'ICES, liée au passage de la carte à l'écran :
  Calcul        des données se relient et se résolvent en un résultat
  Sceau         le résultat se condense en une empreinte, scellée par une signature
  Vérification  un cercle se ferme sur la validation ; deux garanties sont confirmées,
                la troisième (véracité physique) est montrée hors du périmètre d'ICES
*/

// Points de données à positions fixes, et liaisons entre voisins.
const PTS = [
  [40, 46], [86, 30], [132, 52], [178, 34], [224, 58], [262, 40],
  [56, 98], [104, 86], [150, 104], [198, 92], [246, 110],
  [34, 146], [92, 138], [140, 160], [190, 146], [236, 164], [270, 134],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 10],
  [6, 7], [7, 8], [8, 9], [9, 10], [6, 11], [7, 12], [8, 13], [9, 14], [10, 15], [10, 16],
  [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
];
const CX = 152;
const CY = 104;

export function IcesSeal() {
  const { ref, progress } = useScrollProgress<HTMLDivElement>("pass");
  const reduced = useReducedMotion();
  // La carte traverse l'écran : les trois temps occupent son passage central.
  const raw = segment(progress, 0.1, 0.47);
  const p = reduced ? (raw < 0.33 ? 0.3 : raw < 0.66 ? 0.62 : 1) : raw;

  const calc = segment(p, 0, 0.33);
  const seal = segment(p, 0.33, 0.66);
  const verify = segment(p, 0.66, 1);
  const gather = ease.inOut(segment(seal, 0, 0.6));
  const lock = segment(seal, 0.35, 1);
  const lockOut = segment(verify, 0, 0.3);
  const ring = ease.out(segment(verify, 0.1, 0.7));
  const check = segment(verify, 0.45, 0.8);
  const chips = segment(verify, 0.7, 1);

  const phases = [
    { label: "Calcul", v: calc },
    { label: "Sceau", v: seal },
    { label: "Vérification", v: verify },
  ];

  return (
    <div ref={ref} className="flex h-full flex-col">
      {/* Les intitulés servent d'indicateur : chacun se remplit pendant son temps. */}
      <ol className="flex items-center gap-3 text-small">
        {phases.map((ph, i) => (
          <li key={ph.label} className="flex flex-1 items-center gap-3">
            <span className={cn("shrink-0 transition-colors", ph.v > 0 ? "text-ink" : "text-ink-3")}>{ph.label}</span>
            {i < 2 ? (
              <span aria-hidden className="relative h-px flex-1 bg-line">
                <span className="absolute inset-y-0 left-0 bg-cyan" style={{ width: `${ph.v * 100}%` }} />
              </span>
            ) : null}
          </li>
        ))}
      </ol>

      <svg viewBox="0 0 304 210" className="mt-6 w-full flex-1" role="img" aria-label="Des données se relient, se condensent en une empreinte scellée, puis la validation confirme l'intégrité et l'origine.">
        {/* Liaisons du calcul */}
        {EDGES.map(([a, b], i) => {
          const t = segment(calc, 0.15 + (i / EDGES.length) * 0.6, 0.3 + (i / EDGES.length) * 0.6);
          const pa = PTS[a];
          const pb = PTS[b];
          const ax = lerp(pa[0], CX + ((a % 4) - 1.5) * 9, gather);
          const ay = lerp(pa[1], CY + (Math.floor(a / 4) - 2) * 9, gather);
          const bx = lerp(pb[0], CX + ((b % 4) - 1.5) * 9, gather);
          const by = lerp(pb[1], CY + (Math.floor(b / 4) - 2) * 9, gather);
          return (
            <line key={i} x1={ax} y1={ay} x2={lerp(ax, bx, t)} y2={lerp(ay, by, t)} stroke="var(--ink-3)" strokeWidth="0.9" opacity={(1 - lockOut) * 0.9} />
          );
        })}
        {/* Points de données, qui se rassemblent en un bloc compact au moment du sceau */}
        {PTS.map(([x, y], i) => {
          const appear = segment(calc, (i / PTS.length) * 0.4, (i / PTS.length) * 0.4 + 0.2);
          const gx = CX + ((i % 4) - 1.5) * 9;
          const gy = CY + (Math.floor(i / 4) - 2) * 9;
          return (
            <rect
              key={i}
              x={lerp(x, gx, gather) - 2.5}
              y={lerp(y, gy, gather) - 2.5}
              width="5"
              height="5"
              fill={calc > 0.85 && i % 3 === 0 ? "var(--cyan)" : "var(--ink)"}
              opacity={appear * (1 - lockOut * 0.85)}
            />
          );
        })}
        {/* Empreinte : une ligne de segments qui se remplit */}
        <g opacity={segment(seal, 0.4, 0.7) * (1 - lockOut)}>
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={i} x={92 + i * 7.6} y={160} width="5.2" height="8" fill={i < Math.round(16 * segment(seal, 0.4, 0.9)) ? "var(--ink)" : "var(--line)"} />
          ))}
          <text x={152} y={184} textAnchor="middle" className="text-[10px]" fill="var(--ink-3)">
            empreinte SHA3-256, signature Ed25519
          </text>
        </g>
        {/* Cadenas : la signature scelle le résultat */}
        <g transform={`translate(${CX} ${CY - 6})`} opacity={lock * (1 - lockOut)}>
          <path d="M-13 -2 v-9 a13 13 0 0 1 26 0 v9" fill="none" stroke="var(--cyan-ink)" strokeWidth="3" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - lock} />
          <rect x="-19" y="-2" width="38" height="30" fill="var(--paper)" stroke="var(--cyan-ink)" strokeWidth="2.5" />
          <circle cx="0" cy="11" r="3.5" fill="var(--cyan-ink)" />
        </g>
        {/* Vérification : le cercle se ferme, la coche se trace */}
        <circle cx={CX} cy={CY} r="46" fill="none" stroke="var(--line)" strokeWidth="2" opacity={ring} />
        <circle
          cx={CX}
          cy={CY}
          r="46"
          fill="none"
          stroke="var(--cyan)"
          strokeWidth="3"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - ring}
          transform={`rotate(-90 ${CX} ${CY})`}
          strokeLinecap="round"
        />
        <path
          d={`M${CX - 18} ${CY + 1} l12 12 l24 -26`}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - check}
        />
      </svg>

      {/* Ce que la vérification confirme, et ce qu'elle ne peut pas confirmer. */}
      <ul className="mt-4 grid grid-cols-1 gap-1.5 text-small" style={{ opacity: chips }}>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-2 w-2 bg-cyan" /> Intégrité du dossier : attestée
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-2 w-2 bg-cyan" /> Origine du dossier : attestée
        </li>
        <li className="flex items-center gap-2 text-ink-3">
          <span aria-hidden className="h-2 w-2 border border-ink-3" /> Véracité physique : hors du périmètre d&apos;ICES
        </li>
      </ul>
    </div>
  );
}
