"use client";

import { useEffect, useRef, useState } from "react";

/*
  Calcul réel, exécuté dans le navigateur : méthode de Hardy Cross (1936) sur la
  topologie du réseau public à deux boucles d'Alperovits et Shamir (1977).
  Demandes du cas publié ; longueurs de 1 000 m ; diamètres et coefficient de
  Hazen-Williams choisis pour l'illustration. Ce n'est pas le moteur de LCPI,
  qui utilise la méthode du gradient global : c'est le principe qu'il partage,
  itérer jusqu'à passer sous une tolérance écrite avant le calcul.
*/

type Pipe = { id: string; a: number; b: number; d: number };
const NODES: Record<number, { x: number; y: number; label: string }> = {
  1: { x: 52, y: 58, label: "Réservoir" },
  2: { x: 196, y: 58, label: "2" },
  3: { x: 372, y: 58, label: "3" },
  4: { x: 196, y: 190, label: "4" },
  5: { x: 372, y: 190, label: "5" },
  6: { x: 196, y: 322, label: "6" },
  7: { x: 372, y: 322, label: "7" },
};
const PIPES: Pipe[] = [
  { id: "1-2", a: 1, b: 2, d: 0.5 },
  { id: "2-3", a: 2, b: 3, d: 0.25 },
  { id: "2-4", a: 2, b: 4, d: 0.4 },
  { id: "3-5", a: 3, b: 5, d: 0.2 },
  { id: "4-5", a: 4, b: 5, d: 0.2 },
  { id: "4-6", a: 4, b: 6, d: 0.35 },
  { id: "5-7", a: 5, b: 7, d: 0.15 },
  { id: "6-7", a: 6, b: 7, d: 0.2 },
];
// Boucles orientées : [identifiant, signe] (signe +1 si le sens de la conduite suit la boucle).
const LOOPS: [string, number][][] = [
  [["2-3", 1], ["3-5", 1], ["4-5", -1], ["2-4", -1]],
  [["4-5", 1], ["5-7", 1], ["6-7", -1], ["4-6", -1]],
];
const TOLERANCE = 0.001; // mètre, fixée avant le calcul
const C = 130;
const L = 1000;

function resistance(d: number) {
  return (10.67 * L) / (Math.pow(C, 1.852) * Math.pow(d, 4.87));
}

type Step = { q: Record<string, number>; residual: number };

function solve(): Step[] {
  // Débits initiaux (m³/h) qui respectent la continuité aux nœuds.
  const q: Record<string, number> = { "1-2": 1120, "2-3": 400, "2-4": 620, "3-5": 300, "4-5": 100, "4-6": 400, "5-7": 130, "6-7": 70 };
  const r = Object.fromEntries(PIPES.map((p) => [p.id, resistance(p.d)]));
  const head = (id: string) => {
    const Q = q[id] / 3600;
    return r[id] * Q * Math.pow(Math.abs(Q), 0.852);
  };
  const imbalance = () => Math.max(...LOOPS.map((loop) => Math.abs(loop.reduce((s, [id, sg]) => s + sg * head(id), 0))));
  const steps: Step[] = [{ q: { ...q }, residual: imbalance() }];
  for (let it = 0; it < 30 && steps[steps.length - 1].residual > TOLERANCE; it++) {
    for (const loop of LOOPS) {
      let num = 0;
      let den = 0;
      for (const [id, sg] of loop) {
        const h = head(id);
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

// Le calcul est déterministe : il est fait une fois, au chargement du module.
const STEPS = solve();

export function LoopSolver({ tone = "paper" }: { tone?: "paper" | "night" }) {
  const steps = STEPS;
  const [i, setI] = useState(0);
  const [running, setRunning] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // Préférence respectée : on montre directement l'état convergé.
      const id = requestAnimationFrame(() => setI(steps.length - 1));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          setRunning(true);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [steps.length]);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setI((v) => {
        if (v >= steps.length - 1) {
          setRunning(false);
          return v;
        }
        return v + 1;
      });
    }, 620);
    return () => window.clearInterval(t);
  }, [running, steps.length]);

  const cur = steps[i];
  const done = i === steps.length - 1;
  const night = tone === "night";
  const ink = night ? "var(--night-ink)" : "var(--ink)";
  const muted = night ? "var(--night-ink-2)" : "var(--ink-3)";
  const lineC = night ? "var(--night-line)" : "var(--line)";
  const maxLog = Math.log10(steps[0].residual);
  const minLog = Math.log10(TOLERANCE) - 1;
  const yOf = (res: number) => 34 + ((maxLog - Math.log10(Math.max(res, 1e-6))) / (maxLog - minLog)) * 100;

  return (
    <div ref={ref} className="select-none">
      <svg viewBox="0 0 440 500" className="w-full" role="img" aria-labelledby="loop-title loop-desc">
        <title id="loop-title">Réseau maillé à deux boucles résolu par itérations</title>
        <desc id="loop-desc">
          L&apos;épaisseur de chaque conduite est proportionnelle à son débit. À chaque itération, les débits sont corrigés jusqu&apos;à ce que le
          déséquilibre de charge des deux boucles passe sous la tolérance de 1 millimètre.
        </desc>
        {PIPES.map((p) => {
          const A = NODES[p.a];
          const B = NODES[p.b];
          const Q = cur.q[p.id];
          const w = 1 + Math.min(Math.abs(Q) / 90, 9);
          const fwd = Q >= 0;
          return (
            <g key={p.id}>
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={lineC} strokeWidth={w + 3} />
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="var(--cyan)" strokeWidth={w} style={{ transition: "stroke-width 500ms var(--ease)" }} />
              {/* Particules du sens d'écoulement. */}
              <line
                x1={fwd ? A.x : B.x}
                y1={fwd ? A.y : B.y}
                x2={fwd ? B.x : A.x}
                y2={fwd ? B.y : A.y}
                stroke={night ? "var(--night)" : "var(--paper)"}
                strokeOpacity={0.75}
                strokeWidth={Math.max(1, w * 0.35)}
                strokeDasharray="3 21"
                style={{ animation: "flow-dash 900ms linear infinite" }}
              />
              <text
                x={(A.x + B.x) / 2 + (A.x === B.x ? 12 : 0)}
                y={(A.y + B.y) / 2 + (A.y === B.y ? -10 : 4)}
                className="text-[16px] tabular-nums lg:text-[11px]"
                fill={muted}
                textAnchor={A.x === B.x ? "start" : "middle"}
              >
                {(Math.abs(Q) / 3.6).toFixed(0)} L/s
              </text>
            </g>
          );
        })}
        {Object.entries(NODES).map(([k, n]) => (
          <g key={k}>
            {k === "1" ? (
              <rect x={n.x - 12} y={n.y - 12} width="24" height="24" fill={night ? "var(--night)" : "var(--paper)"} stroke={ink} strokeWidth="1.5" />
            ) : (
              <circle cx={n.x} cy={n.y} r="7" fill={night ? "var(--night)" : "var(--paper)"} stroke={ink} strokeWidth="1.5" />
            )}
            <text
              x={k === "1" ? n.x : n.x + (n.x > 300 ? 14 : -14)}
              y={k === "1" ? n.y + 30 : n.y - 12}
              className="text-[16px] lg:text-[11px]"
              fill={muted}
              textAnchor={k === "1" ? "middle" : n.x > 300 ? "start" : "end"}
            >
              {n.label}
            </text>
          </g>
        ))}
        {/* Courbe d'erreur, échelle logarithmique. */}
        <g transform="translate(40 358)">
          <line x1="0" x2="360" y1="0" y2="0" stroke={lineC} />
          <text x="0" y="18" className="text-[16px] lg:text-[11px]" fill={muted}>
            Déséquilibre des boucles, échelle log
          </text>
          <line x1="0" x2="360" y1={yOf(TOLERANCE)} y2={yOf(TOLERANCE)} stroke={ink} strokeDasharray="3 3" strokeWidth="1" />
          <text x="0" y={yOf(TOLERANCE) + 14} className="text-[15px] lg:text-[10.5px]" fill={muted}>
            tolérance de 1 mm, fixée avant le calcul
          </text>
          <polyline
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
            points={steps
              .slice(0, i + 1)
              .map((s, k) => `${(k / Math.max(steps.length - 1, 1)) * 360},${yOf(s.residual)}`)
              .join(" ")}
          />
          {steps.slice(0, i + 1).map((s, k) => (
            <circle key={k} cx={(k / Math.max(steps.length - 1, 1)) * 360} cy={yOf(s.residual)} r="3" fill={k === i ? "var(--cyan)" : ink} />
          ))}
        </g>
      </svg>
      <div className={`mt-3 flex flex-wrap items-center justify-between gap-3 text-caption ${night ? "text-night-ink-2" : "text-ink-3"}`}>
        <p className="tabular-nums" aria-live="polite">
          Itération {i} sur {steps.length - 1}, déséquilibre {(cur.residual * 1000).toFixed(cur.residual < 0.01 ? 2 : 0)} mm
          {done ? ", sous la tolérance" : ""}
        </p>
        <button
          type="button"
          onClick={() => {
            setI(0);
            setRunning(true);
          }}
          className={`underline underline-offset-4 ${night ? "hover:text-night-ink" : "hover:text-ink"}`}
        >
          Relancer le calcul
        </button>
      </div>
    </div>
  );
}
