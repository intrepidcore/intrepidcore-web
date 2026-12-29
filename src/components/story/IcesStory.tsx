"use client";

import data from "@/content/ices-demo.json";
import { clamp, ease, segment } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ScrollStory, type StoryStep } from "./ScrollStory";

/* Temps forts du récit. */
const A = { note: 0, transit: 0.13, empreintes: 0.29, sceau: 0.45, verif: 0.61, alteration: 0.75, limites: 0.89 } as const;

const D = data as {
  entrees: Record<string, string | number>;
  moteur: Record<string, string>;
  resultat: Record<string, number>;
  empreintes: { entrees: string; moteur: string; resultat: string; racine: string };
  signature: string;
  signature_slh: string;
  alteration: { entrees: Record<string, string | number>; empreintes: { entrees: string; racine: string }; signature_valide: boolean };
};

const fr = (v: number, d = 1) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Une empreinte qui se tape au fil du défilement, avec, si demandé, les caractères qui diffèrent d'une autre. */
function Hex({ v: plein, part, contre, className, max }: { v: string; part: number; contre?: string; className?: string; max?: number }) {
  const v = max ? plein.slice(0, max) : plein;
  const n = Math.round(clamp(part) * v.length);
  return (
    <code className={cn("block break-all font-mono text-[11px] leading-[1.45] tabular-nums md:text-[12px]", className)}>
      {Array.from(v.slice(0, n)).map((c, i) => (
        <span key={i} className={contre && contre[i] !== c ? "bg-[#fde2e1] text-[#b42318]" : undefined}>
          {c}
        </span>
      ))}
      <span className="opacity-0">{v.slice(n)}</span>
      {max && n >= v.length ? <span className="text-ink-3">…</span> : null}
    </code>
  );
}

function Bloc({
  titre,
  lignes,
  empreinte,
  part,
  contre,
  altere,
  visible,
  max,
}: {
  max?: number;
  titre: string;
  lignes: [string, string, boolean?][];
  empreinte: string;
  part: number;
  contre?: string;
  altere?: boolean;
  visible: number;
}) {
  return (
    <div
      className={cn("flex flex-col border bg-paper p-2.5 transition-colors md:p-4", altere ? "border-[#b42318]" : "border-line-strong")}
      style={{ opacity: visible, transform: `translateY(${(1 - visible) * 14}px)` }}
    >
      <p className="text-caption text-ink-3">{titre}</p>
      <dl className="mt-2 space-y-1 text-[12px] md:text-small">
        {lignes.map(([k, v, rouge]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-ink-2">{k}</dt>
            <dd className={cn("tabular-nums", rouge ? "font-medium text-[#b42318]" : "text-ink")}>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2 border-t border-line pt-2 md:mt-3" style={{ opacity: part > 0 ? 1 : 0 }}>
        <p className="text-[10px] uppercase tracking-[0.08em] text-ink-3">SHA3-256</p>
        <Hex v={empreinte} part={part} contre={contre} max={max} />
      </div>
    </div>
  );
}

function IcesScene({ progress: p, narrow }: { progress: number; narrow: boolean }) {
  const e = D.entrees;
  const altere = p >= A.alteration && p < A.limites;
  const diametre = altere ? D.alteration.entrees.diametre_mm : e.diametre_mm;
  // Le passage silencieux du transit : le diamètre change sans que rien ne le signale.
  const transitAltere = p >= A.transit + 0.08 && p < A.empreintes;
  const dTransit = transitAltere ? D.alteration.entrees.diametre_mm : diametre;
  const apparition = (i: number) => ease.out(segment(p, 0.01 + i * 0.03, 0.06 + i * 0.03));
  const hashPart = (i: number) => segment(p, A.empreintes + 0.02 + i * 0.03, A.empreintes + 0.09 + i * 0.03);
  const racinePart = segment(p, A.sceau + 0.01, A.sceau + 0.06);
  const signPart = segment(p, A.sceau + 0.06, A.sceau + 0.14);
  const verif = ease.out(segment(p, A.verif + 0.01, A.verif + 0.06));
  const limites = ease.out(segment(p, A.limites, A.limites + 0.05));
  const entreesHash = altere ? D.alteration.empreintes.entrees : D.empreintes.entrees;
  const racine = altere ? D.alteration.empreintes.racine : D.empreintes.racine;
  const enTransit = p >= A.transit && p < A.empreintes;
  const etapeTransit = Math.min(3, Math.floor(segment(p, A.transit, A.empreintes - 0.02) * 4));
  const MAINS = ["Étude", "Exécution", "Chantier", "Réception"];

  const ligneDiametre: [string, string, boolean?] = ["Diamètre", `${enTransit ? dTransit : diametre} mm`, (enTransit && transitAltere) || altere];
  const lignesEntrees: [string, string, boolean?][] = narrow
    ? [["Longueur", `${e.longueur_m} m`], ligneDiametre, ["Débit", `${e.debit_l_s} L/s`]]
    : [
        ["Conduite", String(e.conduite)],
        ["Longueur", `${e.longueur_m} m`],
        ligneDiametre,
        ["Rugosité Hazen-Williams", String(e.rugosite_hw)],
        ["Débit", `${e.debit_l_s} L/s`],
      ];
  if (!narrow) lignesEntrees.push(["Charge amont, cote aval", `${fr(Number(e.charge_amont_m))} m, ${fr(Number(e.cote_aval_m))} m`]);

  return (
    <div className="relative flex h-full w-full flex-col justify-center gap-2 md:gap-4">
      {/* Passages de main : la note voyage, rien ne trace ce qui change. */}
      <div className="flex items-center gap-1 text-[10px] md:gap-1.5 md:text-caption" style={{ opacity: enTransit ? 1 : 0.35 }}>
        {MAINS.map((m, i) => (
          <div key={m} className="flex flex-1 items-center gap-1.5">
            <span className={cn("border px-1.5 py-0.5 transition-colors md:px-2 md:py-1", enTransit && i === etapeTransit ? "border-ink bg-ink text-paper" : "border-line-strong text-ink-2")}>{m}</span>
            {i < 3 ? <span aria-hidden className="h-px flex-1 bg-line-strong" /> : null}
          </div>
        ))}
      </div>

      <div className={cn("grid gap-2 md:gap-3", narrow ? "grid-cols-2" : "grid-cols-3")}>
        <Bloc max={narrow ? 20 : undefined} titre="Entrées" lignes={lignesEntrees} empreinte={entreesHash} part={hashPart(0)} contre={altere ? D.empreintes.entrees : undefined} altere={altere} visible={apparition(0)} />
        {narrow ? null : (
          <Bloc
            titre="Moteur"
            lignes={[
              ["Méthode", "Hazen-Williams"],
              ["Objet", "conduite seule"],
            ]}
            empreinte={D.empreintes.moteur}
            part={hashPart(1)}
            visible={apparition(1)}
          />
        )}
        <Bloc
          max={narrow ? 20 : undefined}
          titre="Résultat"
          lignes={
            narrow
              ? [
                  ["Pertes", `${fr(D.resultat.perte_de_charge_m, 3)} m`],
                  ["Pression", `${fr(D.resultat.pression_aval_m, 2)} m`],
                ]
              : [
                  ["Perte de charge", `${fr(D.resultat.perte_de_charge_m, 3)} m`],
                  ["Pression aval", `${fr(D.resultat.pression_aval_m, 2)} m`],
                ]
          }
          empreinte={D.empreintes.resultat}
          part={hashPart(2)}
          visible={apparition(2)}
        />
      </div>

      {/* Sceau : racine des trois empreintes, puis signature. Vérification : recalcul et comparaison. */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-[1.2fr_1fr] md:gap-3" style={{ opacity: (p >= A.sceau ? 1 : 0.15) * (1 - 0.92 * limites) }}>
        <div className="border border-ink bg-paper p-2.5 md:p-4">
          <p className="text-[10px] uppercase tracking-[0.08em] text-ink-3">Racine du dossier</p>
          <Hex v={racine} part={racinePart} contre={altere ? D.empreintes.racine : undefined} max={narrow ? 20 : undefined} />
          {narrow ? null : (
            <>
              <p className="mt-3 text-[10px] uppercase tracking-[0.08em] text-ink-3">Signature Ed25519, 64 octets</p>
              <Hex v={D.signature} part={signPart} max={36} className="text-ink-2" />
              <p className="mt-2 text-[10px] uppercase tracking-[0.08em] text-ink-3">Signature SLH-DSA, 16 224 octets</p>
              <Hex v={D.signature_slh} part={signPart} max={36} className="text-ink-2" />
            </>
          )}
        </div>
        <div
          className={cn("flex flex-col justify-center border p-2.5 md:p-4", altere ? "border-[#b42318] bg-[#fff5f4]" : "border-cyan bg-[#effbfd]")}
          style={{ opacity: verif }}
        >
          <p className="text-caption text-ink-3">Vérificateur, hors ligne</p>
          <p className={cn("mt-1 text-[15px] font-normal md:text-h4", altere ? "text-[#b42318]" : "text-cyan-ink")}>{altere ? "Sceau invalide" : "Sceau valide"}</p>
          <p className="mt-1 hidden text-small text-ink-2 md:block">
            {altere
              ? "L'empreinte des entrées recalculée ne correspond plus : aucune des deux signatures ne vaut pour ce dossier."
              : "Les empreintes recalculées sont identiques et les deux signatures correspondent à la racine."}
          </p>
        </div>
      </div>

      {/* Ce que le sceau ne dit pas : les trois garanties, bornées. */}
      <div className="absolute inset-x-0 bottom-0 bg-paper/95 p-3 backdrop-blur-sm md:p-4" style={{ opacity: limites, pointerEvents: "none" }}>
        {[
          ["Intégrité du calcul", "Forte", 3],
          ["Attribution", "Conditionnelle", 2],
          ["Véracité physique", "Nulle par construction", 0],
        ].map(([t, f, n]) => (
          <div key={t as string} className="flex items-center justify-between gap-3 border-t border-line py-2 text-small first:border-t-0">
            <span>{t}</span>
            <span className="flex items-center gap-3 text-ink-2">
              {f}
              <span className="flex gap-1">
                {[1, 2, 3].map((k) => (
                  <span key={k} className="h-1.5 w-6" style={{ background: k <= (n as number) * limites ? "var(--ink)" : "var(--line-strong)" }} />
                ))}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const STEPS: StoryStep[] = [
  { at: A.note, titre: "Une note de calcul", texte: "Des entrées, un moteur, un résultat : ici une conduite de 420 m calculée par Hazen-Williams, perte de charge 0,811 m." },
  {
    at: A.transit,
    titre: "Quatre mains, aucune trace",
    texte: "De l'étude à la réception, le document change de mains. Un diamètre remplacé en route ne laisse rien qui le signale.",
  },
  { at: A.empreintes, titre: "Trois empreintes", texte: "Chaque partie du dossier reçoit son empreinte SHA3-256. Le moindre caractère modifié en change l'empreinte." },
  { at: A.sceau, titre: "Le sceau", texte: "Les trois empreintes donnent la racine du dossier. L'émetteur la signe deux fois, avec deux familles de maths : casser l'une ne suffit pas." },
  { at: A.verif, titre: "La vérification, hors ligne", texte: "N'importe qui recalcule les empreintes avec un outil public, sans réseau ni compte, et contrôle les deux signatures." },
  { at: A.alteration, titre: "Une altération", texte: "Le diamètre passe de 200 à 150 mm. L'empreinte des entrées change, la racine aussi : le sceau ne vaut plus." },
  { at: A.limites, titre: "Ce que le sceau ne dit pas", texte: "Il prouve l'intégrité du calcul. Il ne prouve pas que l'ouvrage construit est conforme : cela relève d'un témoin indépendant." },
];

export function IcesStory() {
  return (
    <ScrollStory
      label="Récit animé : sceller une note de calcul et la vérifier hors ligne"
      steps={STEPS}
      vhPerStep={90}
      reducedAt={0.8}
      scene={(p, o) => <IcesScene progress={p} narrow={o.narrow} />}
    />
  );
}
