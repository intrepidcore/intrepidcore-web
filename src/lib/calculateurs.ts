/**
 * Calculateurs des guides : des méthodes classiques et publiques, exécutées
 * dans le navigateur. Ce ne sont pas les moteurs de LCPI.
 *
 * Les valeurs par défaut sont celles de l'exemple traité dans le guide, et le
 * texte du guide lit ses nombres ici, à la compilation : l'exemple écrit et le
 * calculateur ne peuvent pas se contredire.
 */
export type Champ = { id: string; label: string; unite: string; defaut: number; min: number; max: number; dec?: number };
export type Sortie = { id: string; label: string; valeur: number | string; unite?: string; dec?: number; principal?: boolean };
export type Resultat = { sorties: Sortie[]; alertes: string[] };
type Valeurs = Record<string, number>;
export type Calculateur = { titre: string; champs: Champ[]; calculer: (v: Valeurs) => Resultat; note: string };

const G = 9.81;

/** Perte de charge de Hazen-Williams, en mètres (débit en m³/s, diamètre en m). */
export const hazen = (q: number, d: number, l: number, c: number) => (10.667 * l * Math.pow(q, 1.852)) / (Math.pow(c, 1.852) * Math.pow(d, 4.871));

/** Coefficient de frottement de Colebrook-White, par itérations ; régime laminaire sous 2 000. */
export function colebrook(re: number, rugositeRelative: number) {
  if (re < 2000) return 64 / re;
  let x = 7;
  for (let i = 0; i < 60; i++) x = -2 * Math.log10(rugositeRelative / 3.71 + (2.51 * x) / re);
  return 1 / (x * x);
}

/** Section mouillée et rayon hydraulique d'une conduite circulaire remplie sur la hauteur y. */
function sectionMouillee(d: number, y: number) {
  const th = 2 * Math.acos(1 - (2 * y) / d);
  const a = ((d * d) / 8) * (th - Math.sin(th));
  return { a, r: a / ((d * th) / 2) };
}

/** Répartition horaire illustrative de la consommation, en part du jour ; la pointe vaut 2 fois la moyenne. */
const PROFIL_BRUT = [0.3, 0.2, 0.2, 0.3, 0.5, 1.0, 1.7, 2.0, 1.6, 1.2, 1.0, 1.1, 1.3, 1.1, 0.8, 0.8, 1.0, 1.4, 1.8, 1.6, 1.2, 0.9, 0.6, 0.4];
export const PROFIL = PROFIL_BRUT.map((x) => x / PROFIL_BRUT.reduce((s, y) => s + y, 0));

/** Volume présent dans la cuve, heure par heure, à partir d'un niveau de départ nul. */
export function bilanReservoir(jour: number, debut: number, duree: number) {
  const etat = [0];
  for (let h = 0; h < 24; h++) {
    // Part de l'heure h pendant laquelle les pompes tournent, le cycle pouvant passer minuit.
    const part = [0, 24].reduce((s, k) => s + Math.max(0, Math.min(h + 1 + k, debut + duree) - Math.max(h + k, debut)), 0);
    etat.push(etat[h] + (jour * part) / duree - jour * PROFIL[h]);
  }
  return etat;
}

/** Hauteur de pluie en mm pour une durée en minutes, avec i = a · t^(−b), i en mm/h. */
export const hauteurPluie = (a: number, b: number, t: number) => (a * Math.pow(t, 1 - b)) / 60;

/** Volume à stocker (m³) pour une pluie de durée t (min). Surface active en ha, fuite en mm/h. */
export const volumeAStocker = (sa: number, a: number, b: number, fuite: number, t: number) => 10 * sa * (hauteurPluie(a, b, t) - (fuite * t) / 60);

const arrondi5cm = (x: number) => Math.ceil(x / 0.05 - 1e-9) * 0.05;

const BARRES = [12, 14, 16, 20, 25];
/** Barres identiques sur un seul lit : le moins de barres possible, avec 20 % d'acier en trop au plus. */
function choixBarres(besoin: number, largeur: number) {
  const permis: { n: number; d: number; s: number }[] = [];
  for (const d of BARRES)
    for (let n = 2; n <= 8; n++) {
      const s = (n * Math.PI * d * d) / 400;
      // 35 mm d'enrobage de chaque côté, au moins 25 mm entre barres.
      if (s >= besoin && n * d + (n - 1) * Math.max(d, 25) <= largeur * 10 - 70) permis.push({ n, d, s });
    }
  const proches = permis.filter((x) => x.s <= 1.2 * besoin).sort((x, y) => x.n - y.n || x.s - y.s);
  return proches[0] ?? permis.sort((x, y) => x.s - y.s)[0] ?? null;
}

/** Une maille carrée : A alimente, B, C et D consomment. Débits en L/s. */
const MAILLE = { entree: 40, b: 10, c: 20, d: 10, l: { ab: 500, bc: 400, ad: 400, dc: 500 }, C: 130 };
export function resoudreMaille(v: Valeurs) {
  const { l, C } = MAILLE;
  const troncons = [
    { d: v.ab, l: l.ab, s: 1 },
    { d: v.bc, l: l.bc, s: 1 },
    { d: v.ad, l: l.ad, s: -1 },
    { d: v.dc, l: l.dc, s: -1 },
  ];
  let q = [20, 10, 20, 10];
  const etapes: { q: number[]; ecart: number; dq: number }[] = [];
  for (let i = 0; i < 50; i++) {
    const h = troncons.map((t, k) => Math.sign(q[k]) * hazen(Math.abs(q[k]) / 1000, t.d / 1000, t.l, C));
    const ecart = h.reduce((s, x, k) => s + troncons[k].s * x, 0);
    const dq = -ecart / (1.852 * h.reduce((s, x, k) => s + Math.abs(x / (q[k] || 1e-6)), 0));
    etapes.push({ q, ecart, dq });
    if (Math.abs(ecart) < 0.001) break;
    q = q.map((x, k) => x + troncons[k].s * dq);
  }
  return etapes;
}

export const CALCULATEURS = {
  besoins: {
    titre: "Besoins en eau et débit de pointe",
    note: "Les pertes sont comptées à débit constant : elles ne suivent pas la pointe de consommation.",
    champs: [
      { id: "pop", label: "Population actuelle", unite: "habitants", defaut: 8000, min: 1, max: 5e6 },
      { id: "taux", label: "Croissance annuelle", unite: "%", defaut: 2.8, min: -5, max: 10, dec: 1 },
      { id: "ans", label: "Horizon du projet", unite: "ans", defaut: 15, min: 0, max: 50 },
      { id: "dot", label: "Dotation domestique", unite: "L/j/habitant", defaut: 60, min: 5, max: 500 },
      { id: "autres", label: "Autres usages", unite: "% du domestique", defaut: 15, min: 0, max: 300 },
      { id: "rend", label: "Rendement du réseau", unite: "%", defaut: 80, min: 20, max: 100 },
      { id: "kj", label: "Coefficient de pointe journalière", unite: "", defaut: 1.3, min: 1, max: 3, dec: 1 },
      { id: "kh", label: "Coefficient de pointe horaire", unite: "", defaut: 2, min: 1, max: 6, dec: 1 },
    ],
    calculer: (v) => {
      const pop = v.pop * Math.pow(1 + v.taux / 100, v.ans);
      const conso = ((pop * v.dot) / 1000) * (1 + v.autres / 100);
      const pertes = conso / (v.rend / 100) - conso;
      const jour = conso * v.kj + pertes;
      const pointe = (conso * v.kj * v.kh + pertes) / 24;
      return {
        sorties: [
          { id: "popf", label: "Population à l'horizon", valeur: pop, unite: "habitants" },
          { id: "conso", label: "Consommation du jour moyen", valeur: conso, unite: "m³/j" },
          { id: "pertes", label: "Pertes du réseau", valeur: pertes, unite: "m³/j" },
          { id: "jour", label: "Volume du jour de pointe", valeur: jour, unite: "m³/j", principal: true },
          { id: "pointe", label: "Débit de l'heure de pointe", valeur: pointe, unite: "m³/h", dec: 1 },
          { id: "pointels", label: "Soit", valeur: pointe / 3.6, unite: "L/s", dec: 1, principal: true },
        ],
        alertes: v.rend < 60 ? ["Avec un rendement sous 60 %, réduire les fuites peut coûter moins cher qu'agrandir la ressource. Étudiez les deux."] : [],
      };
    },
  },
  "perte-de-charge": {
    titre: "Perte de charge dans une conduite pleine",
    note: "Eau à 20 °C, viscosité cinématique de 1,0 × 10⁻⁶ m²/s. Pertes linéaires seules, sans coudes ni vannes.",
    champs: [
      { id: "q", label: "Débit", unite: "L/s", defaut: 12, min: 0.01, max: 20000, dec: 1 },
      { id: "d", label: "Diamètre intérieur", unite: "mm", defaut: 150, min: 10, max: 3000 },
      { id: "l", label: "Longueur", unite: "m", defaut: 1200, min: 1, max: 200000 },
      { id: "c", label: "Coefficient C de Hazen-Williams", unite: "", defaut: 130, min: 40, max: 160 },
      { id: "k", label: "Rugosité pour Darcy-Weisbach", unite: "mm", defaut: 0.1, min: 0, max: 10, dec: 2 },
    ],
    calculer: (v) => {
      const q = v.q / 1000;
      const d = v.d / 1000;
      const vit = q / ((Math.PI * d * d) / 4);
      const re = (vit * d) / 1e-6;
      const la = colebrook(re, v.k / v.d);
      const hw = hazen(q, d, v.l, v.c);
      const dw = (la * v.l * vit * vit) / (d * 2 * G);
      const alertes: string[] = [];
      if (vit < 0.3) alertes.push("Vitesse sous 0,3 m/s : l'eau séjourne longtemps et des dépôts se forment. Le diamètre est sans doute trop grand pour ce débit.");
      if (vit > 2) alertes.push("Vitesse au-dessus de 2 m/s : pertes fortes, bruit et coups de bélier plus sévères. Essayez le diamètre supérieur.");
      return {
        sorties: [
          { id: "v", label: "Vitesse", valeur: vit, unite: "m/s", dec: 2, principal: true },
          { id: "hw", label: "Perte de charge, Hazen-Williams", valeur: hw, unite: "m", dec: 2, principal: true },
          { id: "j", label: "Soit par kilomètre", valeur: (hw / v.l) * 1000, unite: "m/km", dec: 2 },
          { id: "re", label: "Nombre de Reynolds", valeur: Math.round(re / 100) * 100 },
          { id: "la", label: "Coefficient de frottement de Colebrook", valeur: la, dec: 4 },
          { id: "dw", label: "Perte de charge, Darcy-Weisbach", valeur: dw, unite: "m", dec: 2 },
        ],
        alertes,
      };
    },
  },
  "hardy-cross": {
    titre: "Une maille résolue par Hardy Cross",
    note: "40 L/s entrent en A ; B, C et D en prennent 10, 20 et 10. Longueurs de 500 m pour AB et DC, de 400 m pour BC et AD, C = 130. Arrêt quand l'écart de charge passe sous 1 mm.",
    champs: [
      { id: "ab", label: "Diamètre de AB", unite: "mm", defaut: 200, min: 60, max: 600 },
      { id: "bc", label: "Diamètre de BC", unite: "mm", defaut: 150, min: 60, max: 600 },
      { id: "ad", label: "Diamètre de AD", unite: "mm", defaut: 150, min: 60, max: 600 },
      { id: "dc", label: "Diamètre de DC", unite: "mm", defaut: 125, min: 60, max: 600 },
    ],
    calculer: (v) => {
      const e = resoudreMaille(v);
      const fin = e[e.length - 1];
      return {
        sorties: [
          { id: "ecart0", label: "Écart de charge au départ", valeur: Math.abs(e[0].ecart), unite: "m", dec: 2 },
          { id: "dq1", label: "Première correction", valeur: e[0].dq, unite: "L/s", dec: 2 },
          { id: "ecart1", label: "Écart après cette correction", valeur: Math.abs((e[1] ?? fin).ecart), unite: "m", dec: 2 },
          { id: "n", label: "Corrections nécessaires", valeur: e.length - 1 },
          { id: "qab", label: "Débit final de AB", valeur: fin.q[0], unite: "L/s", dec: 2, principal: true },
          { id: "qbc", label: "Débit final de BC", valeur: fin.q[1], unite: "L/s", dec: 2 },
          { id: "qad", label: "Débit final de AD", valeur: fin.q[2], unite: "L/s", dec: 2, principal: true },
          { id: "qdc", label: "Débit final de DC", valeur: fin.q[3], unite: "L/s", dec: 2 },
        ],
        alertes: fin.q.some((x) => x < 0) ? ["Un débit négatif circule dans le sens inverse de celui supposé au départ. Le calcul reste juste."] : [],
      };
    },
  },
  reservoir: {
    titre: "Volume d'un réservoir de distribution",
    note: "Répartition horaire illustrative, avec une pointe à deux fois la moyenne. Remplacez-la par des mesures dès que vous en avez.",
    champs: [
      { id: "jour", label: "Volume du jour de pointe", unite: "m³/j", defaut: 1300, min: 1, max: 1e6 },
      { id: "debut", label: "Début du pompage", unite: "h", defaut: 5, min: 0, max: 23 },
      { id: "duree", label: "Durée du pompage", unite: "h/j", defaut: 16, min: 1, max: 24 },
      { id: "incendie", label: "Réserve incendie", unite: "m³", defaut: 120, min: 0, max: 5000 },
    ],
    calculer: (v) => {
      const b = bilanReservoir(v.jour, v.debut, v.duree);
      const haut = Math.max(...b);
      const bas = Math.min(...b);
      const total = haut - bas + v.incendie;
      return {
        sorties: [
          { id: "qp", label: "Débit de pompage", valeur: v.jour / v.duree, unite: "m³/h", dec: 1 },
          { id: "plus", label: "Plus grand excédent cumulé", valeur: haut, unite: "m³" },
          { id: "moins", label: "Plus grand déficit cumulé", valeur: -bas, unite: "m³" },
          { id: "utile", label: "Volume de régulation", valeur: haut - bas, unite: "m³" },
          { id: "part", label: "Soit, du jour de pointe", valeur: ((haut - bas) / v.jour) * 100, unite: "%" },
          { id: "total", label: "Volume avec réserve incendie", valeur: total, unite: "m³", principal: true },
        ],
        alertes: v.duree < 10 ? ["Un pompage court demande un grand réservoir et une grosse conduite de refoulement. Comparez le coût avec une durée plus longue."] : [],
      };
    },
  },
  hmt: {
    titre: "Hauteur manométrique et puissance d'une pompe",
    note: "Pertes linéaires de Hazen-Williams, majorées pour les pièces singulières.",
    champs: [
      { id: "q", label: "Débit", unite: "L/s", defaut: 10, min: 0.05, max: 5000, dec: 1 },
      { id: "za", label: "Niveau dynamique à l'aspiration", unite: "m", defaut: 120, min: -500, max: 6000 },
      { id: "zr", label: "Niveau d'arrivée au réservoir", unite: "m", defaut: 185, min: -500, max: 6000 },
      { id: "pr", label: "Pression voulue à l'arrivée", unite: "m", defaut: 2, min: 0, max: 200 },
      { id: "l", label: "Longueur du refoulement", unite: "m", defaut: 1800, min: 1, max: 200000 },
      { id: "d", label: "Diamètre intérieur", unite: "mm", defaut: 125, min: 15, max: 2000 },
      { id: "c", label: "Coefficient C de Hazen-Williams", unite: "", defaut: 130, min: 40, max: 160 },
      { id: "s", label: "Pertes singulières", unite: "% des linéaires", defaut: 10, min: 0, max: 100 },
      { id: "r", label: "Rendement du groupe", unite: "%", defaut: 60, min: 5, max: 95 },
    ],
    calculer: (v) => {
      const q = v.q / 1000;
      const d = v.d / 1000;
      const geo = v.zr - v.za;
      const pertes = hazen(q, d, v.l, v.c) * (1 + v.s / 100);
      const hmt = geo + pertes + v.pr;
      const ph = G * q * hmt;
      const pa = ph / (v.r / 100);
      const alertes: string[] = [];
      if (hmt <= 0) alertes.push("La hauteur est négative : l'eau descend seule, une pompe est inutile à ce débit.");
      if (hmt > 0 && pertes > geo && geo > 0) alertes.push("Les pertes dépassent la hauteur à franchir : l'énergie part en frottement. Essayez le diamètre supérieur.");
      return {
        sorties: [
          { id: "geo", label: "Hauteur géométrique", valeur: geo, unite: "m", dec: 1 },
          { id: "vit", label: "Vitesse dans le refoulement", valeur: q / ((Math.PI * d * d) / 4), unite: "m/s", dec: 2 },
          { id: "pertes", label: "Pertes de charge totales", valeur: pertes, unite: "m", dec: 1 },
          { id: "hmt", label: "Hauteur manométrique totale", valeur: hmt, unite: "m", dec: 1, principal: true },
          { id: "ph", label: "Puissance hydraulique", valeur: ph, unite: "kW", dec: 1 },
          { id: "pa", label: "Puissance électrique absorbée", valeur: pa, unite: "kW", dec: 1, principal: true },
          { id: "e", label: "Énergie par mètre cube", valeur: pa / (q * 3600), unite: "kWh/m³", dec: 2 },
        ],
        alertes,
      };
    },
  },
  descente: {
    titre: "Descente de charges sur un poteau intérieur",
    note: "Niveaux identiques, terrasse comprise. Béton armé compté à 25 kN/m³. Coefficients recommandés de l'EN 1990 : 1,35 et 1,5.",
    champs: [
      { id: "lx", label: "Portée moyenne en x", unite: "m", defaut: 5, min: 1, max: 15, dec: 2 },
      { id: "ly", label: "Portée moyenne en y", unite: "m", defaut: 4, min: 1, max: 15, dec: 2 },
      { id: "n", label: "Nombre de planchers portés", unite: "", defaut: 3, min: 1, max: 30 },
      { id: "e", label: "Épaisseur de dalle", unite: "cm", defaut: 20, min: 8, max: 60 },
      { id: "g", label: "Revêtements et cloisons", unite: "kN/m²", defaut: 2, min: 0, max: 15, dec: 1 },
      { id: "q", label: "Charge d'exploitation", unite: "kN/m²", defaut: 1.5, min: 0, max: 30, dec: 1 },
      { id: "bw", label: "Largeur des poutres", unite: "cm", defaut: 30, min: 10, max: 100 },
      { id: "ret", label: "Retombée sous dalle", unite: "cm", defaut: 30, min: 0, max: 150 },
      { id: "c", label: "Côté du poteau carré", unite: "cm", defaut: 30, min: 15, max: 150 },
      { id: "h", label: "Hauteur d'étage", unite: "m", defaut: 3, min: 2, max: 10, dec: 2 },
    ],
    calculer: (v) => {
      const s = v.lx * v.ly;
      const dalle = s * (v.e / 100) * 25;
      const rev = s * v.g;
      const poutres = (v.lx + v.ly) * (v.bw / 100) * (v.ret / 100) * 25;
      const poteau = Math.pow(v.c / 100, 2) * v.h * 25;
      const gn = dalle + rev + poutres + poteau;
      const gk = gn * v.n;
      const qk = s * v.q * v.n;
      const nu = 1.35 * gk + 1.5 * qk;
      const sigma = nu / Math.pow(v.c / 100, 2) / 1000;
      return {
        sorties: [
          { id: "s", label: "Surface reprise par niveau", valeur: s, unite: "m²", dec: 1 },
          { id: "dalle", label: "Dalle, par niveau", valeur: dalle, unite: "kN", dec: 1 },
          { id: "rev", label: "Revêtements et cloisons, par niveau", valeur: rev, unite: "kN", dec: 1 },
          { id: "poutres", label: "Poutres, par niveau", valeur: poutres, unite: "kN", dec: 1 },
          { id: "poteau", label: "Poteau, par niveau", valeur: poteau, unite: "kN", dec: 1 },
          { id: "gn", label: "Permanentes, par niveau", valeur: gn, unite: "kN", dec: 1 },
          { id: "gk", label: "Permanentes en pied", valeur: gk, unite: "kN", dec: 1 },
          { id: "qk", label: "Exploitation en pied", valeur: qk, unite: "kN", dec: 1 },
          { id: "nser", label: "Effort de service, G + Q", valeur: gk + qk, unite: "kN", principal: true },
          { id: "nu", label: "Effort ultime, 1,35 G + 1,5 Q", valeur: nu, unite: "kN", principal: true },
          { id: "sigma", label: "Contrainte moyenne ultime sur le béton", valeur: sigma, unite: "MPa", dec: 1 },
        ],
        alertes: sigma > 16.7 ? ["La contrainte moyenne dépasse 16,7 MPa, la résistance de calcul d'un béton C25/30 : agrandissez le poteau avant tout calcul d'armatures."] : [],
      };
    },
  },
  poutre: {
    titre: "Armatures d'une poutre en flexion simple",
    note: "Section rectangulaire sur deux appuis simples, charge uniforme, flexion à l'état limite ultime seulement. Valeurs recommandées de l'EN 1992-1-1, αcc = 1. Votre annexe nationale prime.",
    champs: [
      { id: "l", label: "Portée", unite: "m", defaut: 6, min: 0.5, max: 25, dec: 2 },
      { id: "g", label: "Charge permanente, poids propre compris", unite: "kN/m", defaut: 20, min: 0, max: 500, dec: 1 },
      { id: "q", label: "Charge d'exploitation", unite: "kN/m", defaut: 10, min: 0, max: 500, dec: 1 },
      { id: "b", label: "Largeur b", unite: "cm", defaut: 30, min: 10, max: 200 },
      { id: "d", label: "Hauteur utile d", unite: "cm", defaut: 45, min: 10, max: 250 },
      { id: "fck", label: "Résistance du béton fck", unite: "MPa", defaut: 25, min: 12, max: 50 },
      { id: "fyk", label: "Limite d'élasticité de l'acier fyk", unite: "MPa", defaut: 500, min: 400, max: 600 },
    ],
    calculer: (v) => {
      const pu = 1.35 * v.g + 1.5 * v.q;
      const m = (pu * v.l * v.l) / 8;
      const b = v.b / 100;
      const d = v.d / 100;
      const fcd = v.fck / 1.5;
      const fyd = v.fyk / 1.15;
      const mu = m / 1000 / (b * d * d * fcd);
      const xLim = 3.5 / (3.5 + (fyd / 200000) * 1000);
      const muLim = 0.8 * xLim * (1 - 0.4 * xLim);
      const base: Sortie[] = [
        { id: "pu", label: "Charge ultime", valeur: pu, unite: "kN/m", dec: 1 },
        { id: "m", label: "Moment ultime à mi-portée", valeur: m, unite: "kN·m", dec: 1, principal: true },
        { id: "fcd", label: "Résistance de calcul du béton", valeur: fcd, unite: "MPa", dec: 1 },
        { id: "fyd", label: "Résistance de calcul de l'acier", valeur: fyd, unite: "MPa" },
        { id: "mu", label: "Moment réduit", valeur: mu, dec: 3 },
        { id: "mulim", label: "Moment réduit limite", valeur: muLim, dec: 3 },
      ];
      if (mu > muLim) return { sorties: base, alertes: ["Le moment réduit dépasse sa limite : l'acier tendu ne travaille plus à sa pleine résistance. Augmentez la hauteur ou prévoyez des aciers comprimés."] };
      const xi = 1.25 * (1 - Math.sqrt(1 - 2 * mu));
      const z = d * (1 - 0.4 * xi);
      const as = (m / 1000 / (z * fyd)) * 1e4;
      const fctm = 0.3 * Math.pow(v.fck, 2 / 3);
      const asMin = Math.max((0.26 * fctm) / v.fyk, 0.0013) * b * d * 1e4;
      const barres = choixBarres(Math.max(as, asMin), v.b);
      return {
        sorties: [
          ...base,
          { id: "xi", label: "Hauteur relative de l'axe neutre", valeur: xi, dec: 3 },
          { id: "z", label: "Bras de levier", valeur: z * 100, unite: "cm", dec: 1 },
          { id: "as", label: "Section d'acier calculée", valeur: as, unite: "cm²", dec: 2, principal: true },
          { id: "asmin", label: "Section minimale", valeur: asMin, unite: "cm²", dec: 2 },
          { id: "barres", label: "Exemple de choix", valeur: barres ? `${barres.n} HA ${barres.d}, soit ${fr(barres.s, 2)} cm²` : "pas de solution sur un seul lit" },
        ],
        alertes: as < asMin ? ["La section calculée est inférieure au minimum : c'est le minimum qui s'applique."] : [],
      };
    },
  },
  semelle: {
    titre: "Semelle isolée carrée sous poteau centré",
    note: "Charge centrée, sans moment. Armatures par la méthode des bielles, acier B500. Le poids de la semelle est compris.",
    champs: [
      { id: "ns", label: "Effort de service", unite: "kN", defaut: 591, min: 10, max: 20000 },
      { id: "nu", label: "Effort ultime", unite: "kN", defaut: 811, min: 10, max: 30000 },
      { id: "q", label: "Contrainte admissible du sol, en service", unite: "kPa", defaut: 200, min: 20, max: 3000 },
      { id: "c", label: "Côté du poteau", unite: "cm", defaut: 30, min: 15, max: 200 },
      { id: "enr", label: "Enrobage jusqu'à l'axe des barres", unite: "cm", defaut: 5, min: 3, max: 15 },
    ],
    calculer: (v) => {
      const c = v.c / 100;
      const nu = v.nu;
      let cote = Math.max(c, Math.sqrt(v.ns / v.q));
      let h = 0.25;
      let sigma = 0;
      for (let i = 0; i < 400; i++) {
        cote = arrondi5cm(cote);
        h = Math.max(0.25, arrondi5cm((cote - c) / 4 + v.enr / 100));
        sigma = v.ns / (cote * cote) + 25 * h;
        if (sigma <= v.q) break;
        cote += 0.05;
      }
      const d = h - v.enr / 100;
      const as = ((nu * (cote - c)) / (8 * d * (500 / 1.15) * 1000)) * 1e4;
      return {
        sorties: [
          { id: "cote", label: "Côté de la semelle", valeur: cote, unite: "m", dec: 2, principal: true },
          { id: "h", label: "Hauteur", valeur: h * 100, unite: "cm", principal: true },
          { id: "d", label: "Hauteur utile", valeur: d * 100, unite: "cm" },
          { id: "poids", label: "Poids de la semelle", valeur: 25 * h * cote * cote, unite: "kN", dec: 1 },
          { id: "sigma", label: "Contrainte sur le sol, en service", valeur: sigma, unite: "kPa" },
          { id: "as", label: "Acier par direction", valeur: as, unite: "cm²", dec: 2, principal: true },
        ],
        alertes: [
          ...(sigma > v.q ? ["Ce sol ne porte pas cette charge avec une semelle isolée. Étudiez un radier ou des fondations profondes."] : []),
          ...(cote > 3 ? ["Au-delà de 3 m de côté, comparez avec un radier : les semelles voisines risquent de se toucher."] : []),
        ],
      };
    },
  },
  rationnelle: {
    titre: "Débit de pointe par la méthode rationnelle",
    note: "Loi de pluie de Montana, intensité en mm/h et durée en minutes. Les coefficients par défaut sont illustratifs : prenez ceux de votre station et de votre période de retour.",
    champs: [
      { id: "s", label: "Surface du bassin versant", unite: "ha", defaut: 12, min: 0.01, max: 2000, dec: 2 },
      { id: "c", label: "Coefficient de ruissellement", unite: "", defaut: 0.6, min: 0.02, max: 1, dec: 2 },
      { id: "l", label: "Plus long chemin de l'eau", unite: "m", defaut: 600, min: 5, max: 30000 },
      { id: "p", label: "Pente moyenne du chemin", unite: "%", defaut: 1, min: 0.05, max: 60, dec: 2 },
      { id: "a", label: "Coefficient a de la pluie", unite: "", defaut: 1200, min: 1, max: 20000 },
      { id: "b", label: "Coefficient b de la pluie", unite: "", defaut: 0.75, min: 0.1, max: 0.99, dec: 2 },
    ],
    calculer: (v) => {
      const tc = 0.0195 * Math.pow(v.l, 0.77) * Math.pow(v.p / 100, -0.385);
      const t = Math.max(tc, 5);
      const i = v.a * Math.pow(t, -v.b);
      const q = (v.c * i * v.s) / 360;
      const alertes: string[] = [];
      if (tc < 5) alertes.push("Le temps de concentration calculé est sous 5 minutes. Le calcul retient 5 minutes, car les données de pluie sont rarement fiables en dessous.");
      if (v.s > 100) alertes.push("Au-delà d'une centaine d'hectares, la méthode sort de son domaine habituel. Passez à une simulation avec hydrogramme.");
      return {
        sorties: [
          { id: "tc", label: "Temps de concentration, Kirpich", valeur: tc, unite: "min", dec: 1 },
          { id: "i", label: "Intensité de la pluie", valeur: i, unite: "mm/h" },
          { id: "q", label: "Débit de pointe", valeur: q, unite: "m³/s", dec: 2, principal: true },
          { id: "qs", label: "Soit par hectare", valeur: (q / v.s) * 1000, unite: "L/s/ha" },
        ],
        alertes,
      };
    },
  },
  collecteur: {
    titre: "Collecteur circulaire, écoulement à surface libre",
    note: "Régime uniforme, formule de Manning-Strickler. K = 1/n.",
    champs: [
      { id: "q", label: "Débit à évacuer", unite: "L/s", defaut: 180, min: 0.1, max: 50000, dec: 1 },
      { id: "p", label: "Pente", unite: "%", defaut: 0.5, min: 0.01, max: 40, dec: 2 },
      { id: "d", label: "Diamètre intérieur", unite: "mm", defaut: 500, min: 100, max: 4000 },
      { id: "n", label: "Coefficient n de Manning", unite: "", defaut: 0.013, min: 0.008, max: 0.05, dec: 3 },
    ],
    calculer: (v) => {
      const q = v.q / 1000;
      const d = v.d / 1000;
      const i = v.p / 100;
      const debit = (y: number) => {
        const { a, r } = sectionMouillee(d, y);
        return (a * Math.pow(r, 2 / 3) * Math.sqrt(i)) / v.n;
      };
      const aire = (Math.PI * d * d) / 4;
      const qp = (aire * Math.pow(d / 4, 2 / 3) * Math.sqrt(i)) / v.n;
      const dMin = Math.pow((q * v.n * Math.pow(4, 5 / 3)) / (Math.PI * Math.sqrt(i)), 3 / 8);
      const base: Sortie[] = [
        { id: "qp", label: "Débit à pleine section", valeur: qp * 1000, unite: "L/s", principal: true },
        { id: "vp", label: "Vitesse à pleine section", valeur: qp / aire, unite: "m/s", dec: 2 },
        { id: "dmin", label: "Diamètre théorique minimal", valeur: dMin * 1000, unite: "mm" },
      ];
      if (q > qp) return { sorties: base, alertes: ["Le débit dépasse la capacité à pleine section : la conduite se met en charge. Augmentez le diamètre ou la pente."] };
      let bas = 1e-6;
      let haut = 0.938 * d;
      for (let k = 0; k < 60; k++) {
        const m = (bas + haut) / 2;
        if (debit(m) < q) bas = m;
        else haut = m;
      }
      const vit = q / sectionMouillee(d, bas).a;
      const alertes: string[] = [];
      if (vit < 0.6) alertes.push("Vitesse sous 0,6 m/s : les dépôts ne sont plus entraînés. Vérifiez aussi la vitesse du débit faible, pas seulement celle de la pointe.");
      if (vit > 4) alertes.push("Vitesse au-dessus de 4 m/s : risque d'érosion. Prévoyez des regards de chute ou un matériau adapté.");
      if (bas / d > 0.8) alertes.push("Remplissage au-dessus de 80 % : il reste peu de place pour l'air et pour un imprévu.");
      return {
        sorties: [
          ...base,
          { id: "y", label: "Hauteur d'eau", valeur: bas * 100, unite: "cm", dec: 1 },
          { id: "t", label: "Taux de remplissage", valeur: (bas / d) * 100, unite: "%", principal: true },
          { id: "v", label: "Vitesse réelle", valeur: vit, unite: "m/s", dec: 2, principal: true },
        ],
        alertes,
      };
    },
  },
  bassin: {
    titre: "Bassin de rétention par la méthode des pluies",
    note: "Loi de pluie de Montana, intensité en mm/h et durée en minutes. Débit de fuite supposé constant. Coefficients de pluie illustratifs.",
    champs: [
      { id: "s", label: "Surface du bassin versant", unite: "ha", defaut: 12, min: 0.01, max: 2000, dec: 2 },
      { id: "c", label: "Coefficient d'apport", unite: "", defaut: 0.6, min: 0.02, max: 1, dec: 2 },
      { id: "f", label: "Débit de fuite autorisé", unite: "L/s", defaut: 120, min: 0.1, max: 50000, dec: 1 },
      { id: "a", label: "Coefficient a de la pluie", unite: "", defaut: 1200, min: 1, max: 20000 },
      { id: "b", label: "Coefficient b de la pluie", unite: "", defaut: 0.75, min: 0.1, max: 0.99, dec: 2 },
    ],
    calculer: (v) => {
      const sa = v.s * v.c;
      const fuite = (v.f * 0.36) / sa;
      const t = Math.pow(((1 - v.b) * v.a) / fuite, 1 / v.b);
      const vol = volumeAStocker(sa, v.a, v.b, fuite, t);
      return {
        sorties: [
          { id: "sa", label: "Surface active", valeur: sa, unite: "ha", dec: 2 },
          { id: "fuite", label: "Fuite rapportée à cette surface", valeur: fuite, unite: "mm/h", dec: 1 },
          { id: "t", label: "Durée de la pluie la plus défavorable", valeur: t, unite: "min" },
          { id: "h", label: "Pluie tombée pendant cette durée", valeur: hauteurPluie(v.a, v.b, t), unite: "mm", dec: 1 },
          { id: "vol", label: "Volume à stocker", valeur: vol, unite: "m³", principal: true },
          { id: "vide", label: "Temps de vidange", valeur: (vol / (v.f / 1000)) / 3600, unite: "h", dec: 1 },
        ],
        alertes: [
          ...(t > 1440 ? ["La durée critique dépasse 24 heures : vérifiez que vos coefficients a et b sont valables pour une durée aussi longue."] : []),
          ...(vol / (v.f / 1000) / 3600 > 48 ? ["La vidange dépasse 48 heures : une seconde pluie trouverait le bassin encore plein, et l'eau stagnante attire les moustiques."] : []),
        ],
      };
    },
  },
} satisfies Record<string, Calculateur>;

export type CalculateurId = keyof typeof CALCULATEURS;

/** Nombre à la française : virgule décimale, espace fine entre les milliers. */
export const fr = (v: number, dec = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
export const afficher = (s: Sortie) => (typeof s.valeur === "string" ? s.valeur : fr(s.valeur, s.dec ?? 0));

/** Résultat de l'exemple du guide : le calculateur, avec ses valeurs par défaut. */
export function exemple(id: CalculateurId) {
  const c: Calculateur = CALCULATEURS[id];
  const v = Object.fromEntries(c.champs.map((x) => [x.id, x.defaut]));
  return { valeurs: v, champs: c.champs, ...c.calculer(v) };
}
