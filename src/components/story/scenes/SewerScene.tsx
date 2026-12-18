import { ease, lerp, segment } from "@/lib/motion";
import { BASIN, fr, ROUTING, ROUTING_HMAX, ROUTING_PEAK_OUT } from "@/lib/demo-calc";

/*
  Scène Assainissement, pilotée par la progression du défilement :
  0,00 à 0,16  le bassin versant apparaît ; les surfaces imperméables s'allument
  0,16 à 0,30  la pluie tombe, l'eau ruisselle vers les avaloirs
  0,30 à 0,46  la caméra descend sous la chaussée : collecteur, regards, bassin
  0,46 à 0,86  l'orage se déroule (0 à 180 min) : le collecteur se charge,
               le bassin monte, l'orifice régule la sortie
  0,86 à 1,00  le bilan d'écrêtement s'affiche
  Le laminage est calculé par bilan de volume (lib/demo-calc).
*/

const DEPTH_M = 2; // profondeur utile dessinée du bassin
const BX = 590;
const BY = 430;
const BW = 170;
const BH = 160;

function atTime(tMin: number) {
  const i = Math.min(ROUTING.length - 1, Math.max(0, Math.floor(tMin)));
  const j = Math.min(ROUTING.length - 1, i + 1);
  const k = tMin - i;
  const a = ROUTING[i];
  const b = ROUTING[j];
  return { qin: lerp(a.qin, b.qin, k), qout: lerp(a.qout, b.qout, k), h: lerp(a.h, b.h, k) };
}

// Gouttes à positions fixes (pas de hasard d'un rendu à l'autre).
const DROPS = Array.from({ length: 60 }, (_, i) => ({ x: (i * 137.5) % 780 + 10, y: (i * 53) % 220 + 10, d: (i % 7) * 90 }));

export function SewerScene({ progress: p, narrow }: { progress: number; narrow: boolean }) {
  const site = segment(p, 0, 0.12);
  const imperv = segment(p, 0.08, 0.16);
  const tMin = segment(p, 0.16, 0.86) * BASIN.tEnd;
  const st = atTime(tMin);
  const rain = tMin < 60 ? Math.min(1, tMin / 10) * (tMin < 45 ? 1 : (60 - tMin) / 15) : 0;
  const descend = ease.inOut(segment(p, 0.3, 0.46));
  const net = segment(p, 0.28, 0.4);
  const chart = segment(p, 0.5, 0.56);
  const result = segment(p, 0.86, 0.94);

  // Caméra : elle descend sous la chaussée et se resserre sur le réseau.
  const cam = [lerp(0, 40, descend), lerp(90, 200, descend), lerp(800, 740, descend), lerp(440, 470, descend)];
  const fillPipe = st.qin / BASIN.Qp;
  const water = Math.min(1, st.h / DEPTH_M);
  const nDrops = Math.round((narrow ? 26 : 60) * rain);

  // Hydrogramme : courbes tracées jusqu'à l'instant courant.
  const W = 240;
  const H = 96;
  const xOf = (t: number) => (t / BASIN.tEnd) * W;
  const yOf = (q: number) => H - (q / BASIN.Qp) * (H - 8);
  const upto = ROUTING.filter((r) => r.t <= tMin);
  const line = (key: "qin" | "qout") => upto.map((r) => `${xOf(r.t).toFixed(1)},${yOf(r[key]).toFixed(1)}`).join(" ");

  return (
    <div className="relative flex h-full w-full flex-col gap-3">
      <svg viewBox={cam.join(" ")} className="min-h-0 w-full flex-1" role="img" aria-label="Bassin versant urbain sous la pluie, réseau enterré, puis bassin de rétention qui écrête le débit de pointe.">
        {/* Ciel et pluie */}
        {DROPS.slice(0, nDrops).map((d, i) => (
          <line
            key={i}
            x1={d.x}
            y1={d.y}
            x2={d.x - 3}
            y2={d.y + 12}
            stroke="var(--cyan-ink)"
            strokeOpacity={0.55}
            strokeWidth="1"
            style={{ animation: `rain-fall 700ms linear ${d.d}ms infinite` }}
          />
        ))}
        {/* Sol : terrain en coupe, teinté et tramé de points. */}
        <defs>
          <pattern id="sol-coupe" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="4" r="0.9" fill="var(--ink-3)" opacity="0.45" />
            <circle cx="10" cy="11" r="0.7" fill="var(--ink-3)" opacity="0.35" />
          </pattern>
        </defs>
        <rect x="0" y="300" width="800" height="600" fill="var(--paper-3)" opacity={site} />
        <rect x="0" y="300" width="800" height="600" fill="url(#sol-coupe)" opacity={site} />
        <line x1="0" y1="300" x2="800" y2="300" stroke="var(--ink)" strokeWidth="1.2" opacity={site} />
        {/* Bâtiments et chaussée : les surfaces imperméables s'allument. */}
        {[
          [40, 180, 120, 120],
          [200, 220, 90, 80],
          [400, 150, 110, 150],
        ].map(([x, y, w, h], i) => (
          <g key={i} opacity={segment(site, i * 0.2, i * 0.2 + 0.5)}>
            <rect x={x} y={y} width={w} height={h} fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" />
            <rect x={x} y={y - 3} width={w} height={3} fill="var(--cyan)" opacity={imperv} />
            {/* Descente d'eau pluviale */}
            <line x1={x + w - 4} y1={y} x2={x + w - 4} y2={300} stroke="var(--ink-2)" strokeWidth="1.2" />
          </g>
        ))}
        <rect x="290" y="296" width="110" height="4" fill="var(--cyan)" opacity={imperv} />
        <rect x="520" y="296" width="70" height="4" fill="var(--cyan)" opacity={imperv} />
        {/* Ruissellement vers les avaloirs */}
        {rain > 0
          ? [
              [300, 292, 340],
              [530, 292, 555],
            ].map(([x1, y, x2], i) => (
              <line key={i} x1={x1} y1={y} x2={x2} y2={y} stroke="var(--cyan-ink)" strokeWidth="2" strokeDasharray="4 8" opacity={rain} style={{ animation: "flow-dash 700ms linear infinite" }} />
            ))
          : null}

        {/* Réseau enterré */}
        <g opacity={net}>
          {/* Regards de visite */}
          {[120, 340, 470].map((x) => (
            <rect key={x} x={x - 7} y={300} width={14} height={lerp(400, 470, (x - 60) / 500) - 300} fill="var(--paper)" stroke="var(--ink-2)" strokeWidth="1" />
          ))}
          {/* Branchements des descentes */}
          {[156, 286, 506].map((x) => (
            <line key={x} x1={x} y1={300} x2={x} y2={lerp(400, 470, (x - 60) / 500) - 10} stroke="var(--ink-2)" strokeWidth="1.2" />
          ))}
          {/* Collecteur en pente */}
          <line x1="60" y1="400" x2="560" y2="470" stroke="var(--ink)" strokeWidth="24" strokeLinecap="round" />
          <line x1="60" y1="400" x2="560" y2="470" stroke="var(--paper)" strokeWidth="21" strokeLinecap="round" />
          <line x1="60" y1="400" x2="560" y2="470" stroke="var(--cyan)" strokeWidth={Math.max(0.5, 20 * fillPipe)} strokeLinecap="round" opacity={0.85} transform={`translate(0 ${(1 - fillPipe) * 9})`} />
          {st.qin > 0.02 ? (
            <line x1="60" y1="400" x2="560" y2="470" stroke="var(--paper)" strokeWidth="2" strokeDasharray="3 18" opacity={0.9} style={{ animation: "flow-dash 600ms linear infinite" }} />
          ) : null}
          {/* Bassin de rétention enterré */}
          <rect x={BX} y={BY} width={BW} height={BH} fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
          <rect x={BX + 1} y={BY + BH - BH * water} width={BW - 2} height={BH * water} fill="var(--cyan)" opacity={0.55} />
          <line x1={BX} y1={BY + BH - BH * (ROUTING_HMAX / DEPTH_M)} x2={BX + BW} y2={BY + BH - BH * (ROUTING_HMAX / DEPTH_M)} stroke="var(--ink-3)" strokeDasharray="3 3" opacity={segment(p, 0.6, 0.7)} />
          <text x={BX + 6} y={BY + 16} className="text-[11px]" fill="var(--ink-2)">
            Bassin de rétention
          </text>
          <text x={BX + 6} y={BY + 30} className="text-[11px] tabular-nums" fill="var(--ink-3)">
            h = {fr(st.h, 2)} m
          </text>
          {/* Orifice et sortie régulée */}
          <line x1={BX + BW} y1={BY + BH - 6} x2={800} y2={BY + BH - 6} stroke="var(--ink)" strokeWidth="8" />
          <line x1={BX + BW} y1={BY + BH - 6} x2={800} y2={BY + BH - 6} stroke="var(--cyan)" strokeWidth={Math.max(0.5, 6 * (st.qout / ROUTING_PEAK_OUT.qout))} />
          <circle cx={BX + BW} cy={BY + BH - 6} r="4" fill="var(--paper)" stroke="var(--ink)" />
          <text x={BX + BW - 4} y={BY + BH + 18} className="text-[11px]" fill="var(--ink-3)" textAnchor="end">
            Orifice de 30 cm
          </text>
        </g>
      </svg>

      <div className="grid shrink-0 grid-cols-1 gap-3 md:grid-cols-2">
      {/* Hydrogramme : atténuation du débit de pointe. */}
      <div className={narrow && result > 0.5 ? "hidden" : undefined}>
        <div className="border border-line bg-paper/90 p-3" style={{ opacity: chart }}>
        <p className="text-caption text-ink-3">Débits (m³/s), 0 à {BASIN.tEnd} min</p>
        <svg viewBox={`-2 0 ${W + 4} ${H + 4}`} preserveAspectRatio="none" className="mt-1 block h-16 w-full sm:h-20">
          <line x1="0" y1={H} x2={W} y2={H} stroke="var(--line-strong)" />
          <polyline fill="none" stroke="var(--ink-3)" strokeWidth="1.5" points={line("qin")} />
          <polyline fill="none" stroke="var(--cyan-ink)" strokeWidth="2" points={line("qout")} />
        </svg>
        <div className="mt-1 flex gap-4 text-caption text-ink-2">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-ink-3" /> Entrée
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-cyan-ink" /> Sortie régulée
          </span>
        </div>
      </div>
      </div>
      {/* Bilan */}
      <div className={narrow && result <= 0.5 ? "hidden" : undefined}>
      <div className="border border-ink bg-paper p-3 sm:p-4" style={{ opacity: result, transform: `translateY(${(1 - result) * 12}px)` }}>
        <p className="text-caption text-ink-3">Écrêtement par le bassin</p>
        <p className="mt-1 text-h4 font-light tabular-nums sm:text-h3">{fr((1 - ROUTING_PEAK_OUT.qout / BASIN.Qp) * 100, 0)} %</p>
        <p className="text-small text-ink-2">
          Pointe de {fr(BASIN.Qp, 2)} m³/s en entrée, {fr(ROUTING_PEAK_OUT.qout, 2)} m³/s en sortie à {fr(ROUTING_PEAK_OUT.t, 0)} min
        </p>
        <p className="mt-1 text-small tabular-nums text-ink-2">
          Hauteur maximale {fr(ROUTING_HMAX, 2)} m, volume stocké {Math.round(ROUTING_HMAX * BASIN.area).toLocaleString("fr-FR")} m³
        </p>
      </div>
      </div>
      </div>
      <p className="absolute right-0 top-0 text-caption tabular-nums text-ink-3" style={{ opacity: segment(p, 0.16, 0.2) }}>
        Orage : {fr(tMin, 0)} min
      </p>
      <p className="shrink-0 text-caption text-ink-3">Illustration pédagogique, bilan de volume : pas un résultat du solveur de LCPI.</p>
    </div>
  );
}
