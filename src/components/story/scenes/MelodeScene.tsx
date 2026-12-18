"use client";

import { memo } from "react";
import { ease, lerp, segment } from "@/lib/motion";
import { fr } from "@/lib/demo-calc";
import { DISTRIBUTION, LINKS, MELODE, NODE, PMIN_POINTE, ZONE_BASSE, bbox, nodeRank } from "@/lib/melode";

/* Temps forts du récit, en fraction de la progression. */
export const MELODE_AT = { trace: 0, production: 0.18, diametres: 0.4, pointe: 0.54, zone: 0.7, bilan: 0.86 } as const;

const FULL: [number, number, number, number] = [-30, -40, MELODE.W + 60, MELODE.H + 80];
const PROD: [number, number, number, number] = [-30, 560, 400, 160];
const ZONE = bbox(ZONE_BASSE, 40);

/** Couleur des vitesses (conduites) : du gris clair au cyan soutenu, de 0 à 0,6 m/s et au-delà. */
const VMAX = 0.6;
function velocityColor(v: number) {
  const t = Math.min(1, Math.abs(v) / VMAX);
  const a = [203, 213, 222];
  const b = [8, 145, 178];
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * t)).join(",")})`;
}
/** Couleur des pressions (nœuds) : de l'ambre (20 m) au bleu nuit (70 m). Une autre teinte que les vitesses. */
const P0 = 20;
const P1 = 70;
function pressureColor(p: number) {
  const t = Math.min(1, Math.max(0, (p - P0) / (P1 - P0)));
  const stops = [
    [217, 119, 6],
    [100, 116, 139],
    [30, 58, 138],
  ];
  const [s0, s1, u] = t < 0.5 ? [stops[0], stops[1], t / 0.5] : [stops[1], stops[2], (t - 0.5) / 0.5];
  return `rgb(${s0.map((c, i) => Math.round(c + (s1[i] - c) * u)).join(",")})`;
}
const widthOf = (dn?: number) => (dn ? 0.8 + ((dn - 80) / (300 - 80)) * 4.2 : 2);

function mix(a: number[], b: number[], t: number) {
  return a.map((v, i) => lerp(v, b[i], t));
}

/** Équipements nommés dans le fichier, avec leur rôle. */
const EQUIP = [
  { id: "J-FOR", label: "Forage F1", dx: 0, dy: -16, anchor: "start" },
  { id: "J-ST-FIL", label: "Station de traitement", dx: 0, dy: 22, anchor: "middle" },
  { id: "T1", label: "Bâche T1", dx: 0, dy: -18, anchor: "middle" },
  { id: "J-SP1-A", label: "Reprise SP1", dx: 6, dy: -12, anchor: "start" },
  { id: "J-SP2-A", label: "Reprise SP2", dx: 6, dy: 20, anchor: "start" },
] as const;

const Network = memo(function Network({ draw, widthMix, colorMix, flowShift, k }: { draw: number; widthMix: number; colorMix: number; flowShift: number; k: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {LINKS.map((l) => {
        const local = segment(draw, l.rank * 0.82, l.rank * 0.82 + 0.18);
        if (local <= 0) return null;
        const closed = l.st === "ferme";
        const w = lerp(1.4, widthOf(l.dn), widthMix) * k;
        const base = closed ? "#c4ccd3" : "#5b6670";
        const col = colorMix > 0 && l.k === "p" && !closed ? velocityColor(colorMix * l.vp) : base;
        return (
          <g key={l.id}>
            <path
              d={l.d}
              stroke={col}
              strokeWidth={l.k === "p" ? w : 2.2 * k}
              strokeDasharray={closed ? `${3 * k} ${4 * k}` : l.len}
              strokeDashoffset={closed ? 0 : l.len * (1 - local)}
              opacity={closed ? 0.8 : 1}
            />
            {/* Sens d'écoulement à la pointe : un trait qui glisse avec le défilement, dans le sens du débit. */}
            {flowShift > 0 && l.k === "p" && !closed && Math.abs(l.qp) > 0.3 ? (
              <path
                d={l.d}
                stroke="#ffffff"
                strokeWidth={Math.max(0.6, w * 0.35)}
                strokeDasharray={`${2 * k} ${14 * k}`}
                strokeDashoffset={-Math.sign(l.qp) * flowShift * k}
                opacity={0.85}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
});

export function MelodeScene({ progress: p, narrow }: { progress: number; narrow: boolean }) {
  const A = MELODE_AT;
  const draw = ease.inOut(segment(p, 0, A.production));
  const nodesIn = segment(p, 0.04, A.production);
  const prodIn = ease.inOut(segment(p, A.production, A.production + 0.06));
  const prodOut = ease.inOut(segment(p, A.production + 0.13, A.diametres - 0.02));
  const widthMix = ease.out(segment(p, A.diametres, A.diametres + 0.06));
  const colorMix = ease.out(segment(p, A.pointe, A.pointe + 0.05)) * (1 - ease.out(segment(p, A.zone, A.zone + 0.04)));
  const flowShift = p >= A.pointe && p < A.zone + 0.02 ? (p - A.pointe) * 2400 : 0;
  const zoneIn = ease.inOut(segment(p, A.zone, A.zone + 0.07));
  const zoneOut = ease.inOut(segment(p, A.bilan, A.bilan + 0.07));
  const pressMix = ease.out(segment(p, A.zone + 0.02, A.zone + 0.08));

  // Caméra : plan d'ensemble, rapprochement sur la production, retour, puis zone basse, puis retour.
  let cam = FULL as number[];
  cam = mix(cam, PROD, prodIn * (1 - prodOut));
  cam = mix(cam, ZONE, zoneIn * (1 - zoneOut));
  const scale = Math.max(cam[2] / FULL[2], cam[3] / FULL[3]); // pour garder des tracés et des textes lisibles en gros plan
  const showEquip = prodIn * (1 - prodOut);
  const showZone = zoneIn * (1 - zoneOut);
  const showLegendV = colorMix;
  const showLegendP = pressMix;

  const prv = LINKS.find((l) => l.id === "V-PRV-ZB")!;
  const fcv = LINKS.find((l) => l.id === "V-FCV-ZI")!;
  const t2 = NODE.get("T2")!;
  const r = (v: number) => v * scale; // texte et repères : taille constante à l'écran
  const rn = (v: number) => v * Math.pow(scale, 0.65); // nœuds : grossissent un peu en gros plan

  return (
    <div className="relative flex h-full w-full flex-col gap-3">
      <svg viewBox={cam.join(" ")} className="min-h-0 w-full flex-1" role="img" aria-label="Réseau d'eau potable de Melode, tracé depuis le fichier EPANET">
        <Network draw={draw} widthMix={widthMix} colorMix={colorMix} flowShift={flowShift} k={Math.pow(scale, 0.65)} />

        {/* Nœuds : apparaissent quand l'eau les atteint ; colorés par la pression à partir de la zone basse. */}
        <g>
          {MELODE.nodes.map((n) => {
            const k = segment(nodesIn, nodeRank(n.id) * 0.85, nodeRank(n.id) * 0.85 + 0.15);
            if (k <= 0) return null;
            const dist = /^J[PBI]-/.test(n.id);
            const fill = pressMix > 0 && dist ? pressureColor(n.pp) : n.k === "t" ? "#0e7490" : n.k === "r" ? "#13171b" : "#ffffff";
            const rad = n.k === "j" ? (pressMix > 0 && dist ? lerp(2.2, 4.6, pressMix) : 2.2) : 5.5;
            return (
              <circle
                key={n.id}
                cx={n.p[0]}
                cy={n.p[1]}
                r={rn(rad) * k}
                fill={fill}
                stroke={n.k === "j" && !(pressMix > 0 && dist) ? "#5b6670" : "#ffffff"}
                strokeWidth={rn(n.k === "j" ? 0.8 : 1.5)}
              />
            );
          })}
        </g>

        {/* Production : forage, traitement, bâche, reprises. */}
        {showEquip > 0.01 ? (
          <g opacity={showEquip} fontSize={r(17)} fill="#13171b">
            {EQUIP.map((e) => {
              const n = NODE.get(e.id)!;
              return (
                <text key={e.id} x={n.p[0] + r(e.dx * 2)} y={n.p[1] + r(e.dy * 2)} textAnchor={e.anchor}>
                  {e.label}
                </text>
              );
            })}
          </g>
        ) : null}

        {/* Château d'eau T2, à 176 m : il équilibre la zone haute. */}
        {p >= A.production + 0.1 && p < A.diametres + 0.04 ? (
          <g opacity={ease.out(segment(p, A.production + 0.12, A.production + 0.17)) * (1 - segment(p, A.diametres, A.diametres + 0.04))} fontSize={r(17)}>
            <circle cx={t2.p[0]} cy={t2.p[1]} r={r(18)} fill="none" stroke="#0e7490" strokeWidth={r(2)} />
            <text x={t2.p[0] - r(26)} y={t2.p[1] + r(44)} textAnchor="end" fill="#13171b">
              Réservoir T2, radier à 176 m
            </text>
          </g>
        ) : null}

        {/* Zone basse : le stabilisateur aval et la pression la plus faible à la pointe. */}
        {showZone > 0.01 ? (
          <g opacity={showZone} fontSize={r(17)} fill="#13171b">
            <circle cx={prv.mid[0]} cy={prv.mid[1]} r={r(15)} fill="none" stroke="#13171b" strokeWidth={r(2)} />
            <text x={prv.mid[0] + r(24)} y={prv.mid[1] + r(6)}>
              Stabilisateur aval, consigne 27,1 m
            </text>
            <circle cx={PMIN_POINTE.p[0]} cy={PMIN_POINTE.p[1]} r={r(15)} fill="none" stroke="#d97706" strokeWidth={r(2.4)} />
            <text x={PMIN_POINTE.p[0] - r(24)} y={PMIN_POINTE.p[1] + r(6)} textAnchor="end">
              {PMIN_POINTE.id} : {fr(PMIN_POINTE.pp, 1)} m
            </text>
          </g>
        ) : null}

        {/* Limiteur de débit vers la zone isolée, signalé à la pointe. */}
        {colorMix > 0.5 ? (
          <g opacity={colorMix} fontSize={r(17)} fill="#13171b">
            <circle cx={fcv.mid[0]} cy={fcv.mid[1]} r={r(13)} fill="none" stroke="#13171b" strokeWidth={r(2)} />
            <text x={fcv.mid[0]} y={fcv.mid[1] - r(24)} textAnchor="middle">
              Limiteur 12 L/s : {fr(fcv.qp, 1)} L/s
            </text>
          </g>
        ) : null}
      </svg>

      {/* Légendes : une grandeur, une teinte, une unité. */}
      <div className="grid shrink-0 grid-cols-1 gap-3 text-caption text-ink-2 md:grid-cols-2">
        {widthMix > 0.05 && colorMix < 0.05 && pressMix < 0.05 ? (
          <div className="flex items-center gap-3" style={{ opacity: widthMix }}>
            <span>Diamètre</span>
            {[80, 150, 300].map((dn) => (
              <span key={dn} className="flex items-center gap-1.5">
                <svg width="28" height="8" aria-hidden>
                  <line x1="2" y1="4" x2="26" y2="4" stroke="#5b6670" strokeWidth={widthOf(dn)} strokeLinecap="round" />
                </svg>
                DN {dn}
              </span>
            ))}
          </div>
        ) : null}
        {showLegendV > 0.05 ? (
          <div className="flex items-center gap-3" style={{ opacity: showLegendV }}>
            <span>Vitesse à 7 h</span>
            <span className="h-2 w-28" style={{ background: `linear-gradient(to right, ${velocityColor(0)}, ${velocityColor(VMAX)})` }} />
            <span className="tabular-nums">0 à {fr(VMAX, 1)} m/s et plus</span>
          </div>
        ) : null}
        {showLegendP > 0.05 ? (
          <div className="flex items-center gap-3" style={{ opacity: showLegendP }}>
            <span>Pression à 7 h</span>
            <span className="h-2 w-28" style={{ background: `linear-gradient(to right, ${pressureColor(P0)}, ${pressureColor(45)}, ${pressureColor(P1)})` }} />
            <span className="tabular-nums">
              {P0} à {P1} m
            </span>
          </div>
        ) : null}
        {p >= A.bilan && !narrow ? (
          <dl className="grid grid-cols-3 gap-3 md:col-span-2" style={{ opacity: ease.out(segment(p, A.bilan + 0.03, A.bilan + 0.08)) }}>
            {[
              ["Demande à 7 h", `${fr(MELODE.demandePointe, 1)} L/s`],
              ["Demande à 2 h", `${fr(MELODE.demandeNuit, 1)} L/s`],
              ["Nœuds desservis", `${DISTRIBUTION.length}`],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-line pt-2">
                <dt className="text-ink-3">{k}</dt>
                <dd className="mt-1 text-body text-ink tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </div>
  );
}
