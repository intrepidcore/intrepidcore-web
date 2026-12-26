import { bilanReservoir, fr, volumeAStocker, type CalculateurId, type Sortie } from "@/lib/calculateurs";

type Props = { v: Record<string, number>; s: Record<string, Sortie | undefined> };
const n = (x: Sortie | undefined) => (typeof x?.valeur === "number" ? x.valeur : 0);
const T = "fill-ink-2 text-[20px]";

/** Courbe simple : axes, tracé, un repère vertical commenté. */
function Courbe({ points, xMax, xNom, yNom, repere, zero, titre }: { points: [number, number][]; xMax: number; xNom: string; yNom: string; repere?: { x: number; y: number; nom: string }; zero?: boolean; titre: string }) {
  const ys = points.map((p) => p[1]);
  const haut = Math.max(...ys, 0);
  const bas = Math.min(...ys, 0);
  const X = (x: number) => 14 + (x / xMax) * 372;
  const Y = (y: number) => 62 + ((haut - y) / (haut - bas || 1)) * 112;
  const droite = repere && X(repere.x) > 220;
  return (
    <svg viewBox="0 0 400 210" className="w-full" role="img" aria-label={titre}>
      <text x="14" y="20" className={T}>{yNom}</text>
      <line x1="14" x2="14" y1="30" y2="180" className="stroke-line-strong" />
      <line x1="14" x2="386" y1={Y(zero ? 0 : bas)} y2={Y(zero ? 0 : bas)} className="stroke-line-strong" />
      <polyline points={points.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")} fill="none" className="stroke-cyan-ink" strokeWidth="2" />
      {repere ? (
        <>
          <circle cx={X(repere.x)} cy={Y(repere.y)} r="4" className="fill-cyan" />
          <text x={X(repere.x) + (droite ? -8 : 8)} y={Y(repere.y) - 10} textAnchor={droite ? "end" : "start"} className="fill-ink text-[20px]">{repere.nom}</text>
        </>
      ) : null}
      <text x="386" y="204" textAnchor="end" className={T}>{xNom}</text>
    </svg>
  );
}

/** Dessin qui suit les valeurs saisies. Les calculateurs sans dessin n'en ont pas besoin pour être compris. */
export function Schema({ id, v, s }: Props & { id: CalculateurId }) {
  if (id === "reservoir") {
    const b = bilanReservoir(v.jour, v.debut, v.duree);
    const haut = Math.max(...b);
    return <Courbe titre="Volume cumulé dans le réservoir au fil de la journée" points={b.map((y, x) => [x, y])} xMax={24} xNom="24 h" yNom="Excédent ou déficit cumulé" zero repere={{ x: b.indexOf(haut), y: haut, nom: `+ ${fr(haut)} m³` }} />;
  }
  if (id === "bassin") {
    const t = n(s.t);
    const xMax = t * 2.6;
    const f = (x: number) => volumeAStocker(n(s.sa), v.a, v.b, n(s.fuite), x);
    return <Courbe titre="Volume à stocker selon la durée de la pluie" points={Array.from({ length: 61 }, (_, i) => [(i * xMax) / 60, i ? f((i * xMax) / 60) : 0])} xMax={xMax} xNom={`Durée de la pluie, ${fr(xMax)} min`} yNom="Volume à stocker" repere={{ x: t, y: f(t), nom: `${fr(f(t))} m³ à ${fr(t)} min` }} />;
  }
  if (id === "collecteur") {
    const plein = !s.t;
    const taux = plein ? 1 : n(s.t) / 100;
    const y = 170 - 140 * taux;
    return (
      <svg viewBox="0 0 400 200" className="w-full" role="img" aria-label={`Conduite remplie à ${fr(taux * 100)} %`}>
        <clipPath id="eau-conduite"><rect x="50" y={y} width="140" height={170 - y} /></clipPath>
        <circle cx="120" cy="100" r="70" className="fill-cyan-soft" clipPath="url(#eau-conduite)" />
        <circle cx="120" cy="100" r="70" fill="none" className="stroke-ink" strokeWidth="3" />
        <line x1="205" x2="205" y1={y} y2="170" className="stroke-cyan-ink" />
        <path d={`M200 ${y}h10M200 170h10`} className="stroke-cyan-ink" />
        <text x="220" y={(y + 170) / 2 + 4} className="fill-ink text-[20px]">{plein ? "en charge" : `${fr(n(s.y), 1)} cm, ${fr(taux * 100)} %`}</text>
      </svg>
    );
  }
  if (id === "poutre") {
    const k = 130 / Math.max(v.d * 1.11, v.b);
    const [L, H] = [v.b * k, v.d * 1.11 * k];
    const x0 = 120 - L / 2;
    const nb = Number(/^(\d+) HA/.exec(String(s.barres?.valeur ?? ""))?.[1] ?? 0);
    const axe = n(s.xi) * v.d * k;
    return (
      <svg viewBox="0 0 400 180" className="w-full" role="img" aria-label="Section de la poutre, zone comprimée en haut et aciers tendus en bas">
        <rect x={x0} y="20" width={L} height={H} className="fill-paper-3 stroke-ink" strokeWidth="2" />
        <rect x={x0} y="20" width={L} height={0.8 * axe} className="fill-cyan-soft stroke-cyan-ink" />
        {Array.from({ length: nb }, (_, i) => (
          <circle key={i} cx={x0 + 12 + (i * (L - 24)) / Math.max(1, nb - 1)} cy={20 + v.d * k} r="4.5" className="fill-ink" />
        ))}
        <text x="215" y={20 + Math.max(10, 0.4 * axe + 5)} className={T}>béton comprimé</text>
        <text x="215" y={24 + v.d * k} className={T}>{nb ? String(s.barres?.valeur).split(",")[0] : "aciers tendus"}</text>
      </svg>
    );
  }
  if (id === "semelle") {
    const k = 200 / n(s.cote);
    const h = Math.max(8, (n(s.h) / 100) * k);
    const c = (v.c / 100) * k;
    return (
      <svg viewBox="0 0 400 186" className="w-full" role="img" aria-label="Coupe de la semelle sous le poteau">
        <rect x={150 - c / 2} y="14" width={c} height={126 - h} className="fill-paper-3 stroke-ink" strokeWidth="2" />
        <rect x="50" y={140 - h} width="200" height={h} className="fill-paper-3 stroke-ink" strokeWidth="2" />
        <line x1="58" x2="242" y1={140 - Math.min(h / 2, (v.enr / 100) * k)} y2={140 - Math.min(h / 2, (v.enr / 100) * k)} className="stroke-cyan-ink" strokeWidth="3" />
        <path d="M50 154h200M50 149v10M250 149v10" className="stroke-ink-3" />
        <text x="150" y="177" textAnchor="middle" className={T}>{fr(n(s.cote), 2)} m</text>
        <text x="262" y={145 - h / 2} className={T}>{fr(n(s.h))} cm</text>
      </svg>
    );
  }
  if (id === "hmt") {
    return (
      <svg viewBox="0 0 400 200" className="w-full" role="img" aria-label="Forage, conduite de refoulement et réservoir surélevé">
        <path d="M10 130H390" className="stroke-line-strong" />
        <path d="M60 130v56h24v-56" fill="none" className="stroke-ink" strokeWidth="2" />
        <rect x="61" y="160" width="22" height="25" className="fill-cyan-soft" />
        <path d="M72 176V118H290V40H300" fill="none" className="stroke-cyan-ink" strokeWidth="3" />
        <path d="M300 34h56v34h-56zM312 68v62M344 68v62" className="fill-paper-3 stroke-ink" strokeWidth="2" />
        <path d="M20 160v-120M14 160h12M14 40h12" className="stroke-ink-3" />
        <text x="30" y="28" className={T}>{fr(n(s.geo), 1)} m à monter</text>
        <text x="182" y="108" textAnchor="middle" className={T}>{fr(n(s.pertes), 1)} m de pertes</text>
      </svg>
    );
  }
  return null;
}
