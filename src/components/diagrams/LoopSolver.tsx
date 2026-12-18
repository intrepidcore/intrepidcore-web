"use client";

import { useEffect, useRef, useState } from "react";
import { NETWORK_STEPS, NODES, PIPES, TOLERANCE } from "@/lib/demo-calc";

/*
  Calcul réel, exécuté dans le navigateur : méthode de Hardy Cross sur la
  topologie publique à deux boucles d'Alperovits et Shamir (voir lib/demo-calc).
  Ce n'est pas le moteur de LCPI : c'est le principe qu'il partage, itérer
  jusqu'à passer sous une tolérance écrite avant le calcul.
*/
const STEPS = NETWORK_STEPS;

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
