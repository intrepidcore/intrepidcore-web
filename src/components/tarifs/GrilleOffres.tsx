"use client";

import { useRef, useState } from "react";
import { TypeText } from "@/components/motion/TypeText";
import { ACTIONS, ETAT, MATRICE, OFFRES, PERIODE_ACTIVE, PUBLIE, fcfa, type Offre, type Valeur } from "@/lib/tarifs";
import { cn } from "@/lib/utils";

type Periode = "annuel" | "mensuel";

/** Montant : la période passe de l'annuel au mensuel par un glissement vertical des chiffres. */
function Prix({ o, periode, grand = true }: { o: Offre; periode: Periode; grand?: boolean }) {
  const lignes: { montant: string; periode: string }[] =
    o.annuel === 0
      ? [
          { montant: "0", periode: o.gratuit ?? "" },
          { montant: "0", periode: o.gratuit ?? "" },
        ]
      : [
          { montant: o.annuel === null ? "" : fcfa(o.annuel), periode: o.parPoste ? "par an et par poste" : "par an" },
          { montant: o.mensuel === null ? "" : fcfa(o.mensuel), periode: o.parPoste ? "par mois et par poste" : "par mois" },
        ];
  const k = periode === "annuel" ? 0 : 1;
  return (
    <div>
      <div className={cn("overflow-hidden", grand ? "h-[3.4rem] md:h-[3.9rem]" : "h-[2.6rem]")}>
        <div className="transition-transform duration-500 ease-[var(--ease-out)] motion-reduce:transition-none" style={{ transform: `translateY(-${k * 50}%)` }}>
          {lignes.map((l, i) => (
            <p
              key={i}
              aria-hidden={i !== k}
              className={cn(
                "flex items-baseline gap-2 font-light tabular-nums tracking-[-0.03em]",
                grand ? "h-[3.4rem] text-[clamp(2.6rem,3.6vw,3.4rem)] leading-[3.4rem] md:h-[3.9rem] md:leading-[3.9rem]" : "h-[2.6rem] text-[2.2rem] leading-[2.6rem]",
              )}
            >
              {l.montant}
              <span className="text-small font-normal tracking-normal text-ink-3">FCFA</span>
            </p>
          ))}
        </div>
      </div>
      <p className="mt-1 text-small text-ink-2">{lignes[k].periode}</p>
      <p className="mt-1 min-h-[1.25rem] text-caption text-ink-3">
        {o.annuel === 0
          ? "Limité en taille"
          : periode === "annuel"
            ? o.euroAnnuel
              ? `Soit ${o.euroAnnuel} € par an${o.parPoste ? " et par poste" : ""}, à titre indicatif`
              : ""
            : o.regleMensuel}
      </p>
    </div>
  );
}

/** Dans le carrousel du téléphone : le montant de l'autre période, toujours visible. */
function AutrePeriode({ o, periode }: { o: Offre; periode: Periode }) {
  if (!o.annuel || o.mensuel === null || o.annuel === null) return null;
  const poste = o.parPoste ? " et par poste" : "";
  return (
    <p className="mt-3 border-t border-line pt-3 text-small text-ink">
      {periode === "annuel" ? (
        <>
          ou <span className="tabular-nums">{fcfa(o.mensuel)}</span> FCFA par mois{poste}
          <span className="block text-caption text-ink-3">{o.regleMensuel}</span>
        </>
      ) : (
        <>
          ou <span className="tabular-nums">{fcfa(o.annuel)}</span> FCFA par an{poste}
          {o.euroAnnuel ? <span className="block text-caption text-ink-3">Soit {o.euroAnnuel} € par an{poste}, à titre indicatif</span> : null}
        </>
      )}
    </p>
  );
}

function Bouton({ o, className }: { o: Offre; className?: string }) {
  const a = o.id === "starter" ? ACTIONS.essai : ACTIONS.principale;
  const label = o.id === "starter" ? a.label : ETAT === "commercialisation" ? a.label : "Suivre l'ouverture";
  return (
    <a
      href={a.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-12 w-full items-center justify-center px-5 text-small transition-colors",
        o.id === "pro" ? "bg-ink text-paper hover:bg-cyan-ink" : "border border-ink text-ink hover:bg-ink hover:text-paper",
        className,
      )}
    >
      {label}
    </a>
  );
}

function Selecteur({ periode, setPeriode }: { periode: Periode; setPeriode: (p: Periode) => void }) {
  if (!PERIODE_ACTIVE) return null;
  return (
    <div role="radiogroup" aria-label="Période de facturation" className="relative inline-grid grid-cols-2 border border-ink p-1 text-small">
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] bg-ink transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none"
        style={{ transform: periode === "mensuel" ? "translateX(100%)" : "none" }}
      />
      {(["annuel", "mensuel"] as const).map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          aria-checked={periode === p}
          onClick={() => setPeriode(p)}
          className={cn("relative z-10 h-9 px-5 transition-colors", periode === p ? "text-paper" : "text-ink-2 hover:text-ink")}
        >
          {p === "annuel" ? "Annuel" : "Mensuel"}
        </button>
      ))}
    </div>
  );
}

const affiche = (v: Valeur) => (v === true ? "Inclus" : v === false ? "Non inclus" : v);

/** Sur téléphone : l'offre choisie entière, et en regard l'offre précédente, ligne à ligne. */
function VueTelephone({ periode }: { periode: Periode }) {
  const [i, setI] = useState(2);
  const debut = useRef<number | null>(null);
  const o = OFFRES[i];
  const prec = i > 0 ? OFFRES[i - 1] : null;
  const aller = (n: number) => setI(Math.max(0, Math.min(OFFRES.length - 1, n)));
  return (
    <div className="md:hidden">
      <div role="tablist" aria-label="Offres" className="grid grid-cols-4 border-b border-line-strong">
        {OFFRES.map((x, n) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`onglet-${x.id}`}
            aria-selected={n === i}
            aria-controls="panneau-offre"
            onClick={() => setI(n)}
            className={cn("relative h-11 text-small transition-colors", n === i ? "text-ink" : "text-ink-3")}
          >
            {x.nom}
            <span
              aria-hidden
              className={cn("absolute inset-x-0 -bottom-px h-0.5 transition-colors", n === i ? (x.id === "pro" ? "bg-cyan" : "bg-ink") : "bg-transparent")}
            />
          </button>
        ))}
      </div>
      <div
        id="panneau-offre"
        role="tabpanel"
        aria-labelledby={`onglet-${o.id}`}
        className="touch-pan-y pt-6"
        onTouchStart={(e) => (debut.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (debut.current === null) return;
          const dx = e.changedTouches[0].clientX - debut.current;
          if (Math.abs(dx) > 50) aller(i + (dx < 0 ? 1 : -1));
          debut.current = null;
        }}
      >
        <h3 className="text-h3 font-light tracking-[-0.02em]">{o.nom}</h3>
        <p className="mt-2 text-small text-ink-2">{o.pour}</p>
        <div className="mt-5">
          <Prix o={o} periode={periode} grand={false} />
          <AutrePeriode o={o} periode={periode} />
        </div>
        <p className="mt-3 text-small">{o.postes}</p>
        <Bouton o={o} className="mt-5" />

        <div className="mt-8">
          <div className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-ink pb-2 text-caption text-ink-3">
            <span>{o.nom}</span>
            <span className="text-right">{prec ? `En ${prec.nom}` : ""}</span>
          </div>
          {MATRICE.map((f) => (
            <div key={f.titre} className="mt-5">
              <p className="text-caption text-ink-3">{f.titre}</p>
              <ul>
                {f.lignes.map((l) => {
                  const v = l.valeurs[i];
                  const vp = prec ? l.valeurs[i - 1] : null;
                  const diff = prec !== null && vp !== v;
                  return (
                    <li key={l.libelle} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-2.5 text-small">
                      <span>
                        <span className="block text-ink-2">{l.libelle}</span>
                        <span className={cn("block", v === false ? "text-ink-3" : "text-ink")}>
                          {affiche(v)}
                          {l.provisoire && typeof v === "string" && v !== "Sans limite" ? " (provisoire)" : ""}
                        </span>
                      </span>
                      <span className={cn("self-end text-right text-caption", diff ? "text-ink-3" : "text-transparent")}>{vp !== null ? affiche(vp) : ""}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="mt-4 text-caption text-ink-3">Balayez pour passer d&apos;une offre à l&apos;autre.</p>
        </div>
      </div>
    </div>
  );
}

export function GrilleOffres() {
  const [periode, setPeriode] = useState<Periode>("annuel");
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
        <p className="max-w-[56ch] text-small text-ink-2">
          {ETAT === "precommercialisation"
            ? "Prix annoncés pour l'ouverture commerciale. Aucun paiement n'est accepté avant l'immatriculation de la société."
            : "Prix en vigueur, en francs CFA. Le montant en FCFA fait foi."}
        </p>
        <Selecteur periode={periode} setPeriode={setPeriode} />
      </div>

      {/* Ordinateur : quatre colonnes alignées sur des lignes de lecture communes. */}
      <div className="hidden grid-cols-4 grid-rows-[auto_auto_auto_auto_1fr_auto] gap-x-8 md:grid">
        {OFFRES.map((o, n) => (
          <article
            key={o.id}
            data-rejouer
            className={cn("row-span-6 grid grid-rows-subgrid gap-y-5 pt-6", o.id === "pro" ? "border-t-2 border-cyan" : "border-t border-ink")}
            style={{ transitionDelay: `${n * 80}ms` }}
            data-reveal="lift"
          >
            <TypeText as="h3" text={o.nom} cadence="nom" rejouerAuSurvol className="block text-[clamp(1.8rem,2.4vw,2.4rem)] font-light leading-tight tracking-[-0.02em]" />
            <p className="text-small text-ink-2">{o.pour}</p>
            <Prix o={o} periode={periode} />
            <p className="border-t border-line pt-3 text-small">{o.postes}</p>
            <ul className="space-y-2 border-t border-line pt-3 text-small text-ink-2">
              <li className="text-caption text-ink-3">{n === 0 ? "Comprend" : `En plus de ${OFFRES[n - 1].nom}`}</li>
              {o.change.map((c) => (
                <li key={c} className="flex gap-2">
                  <span aria-hidden className={cn("mt-[0.55em] h-1 w-1 shrink-0 rounded-full", o.id === "pro" ? "bg-cyan" : "bg-ink")} />
                  {c}
                </li>
              ))}
            </ul>
            <Bouton o={o} />
          </article>
        ))}
      </div>

      <VueTelephone periode={periode} />

      {!PUBLIE.mensuelEuro && periode === "mensuel" ? (
        <p className="mt-6 text-caption text-ink-3">Les montants mensuels sont fixés en FCFA seulement ; l&apos;euro n&apos;est indiqué que pour l&apos;annuel.</p>
      ) : null}
    </div>
  );
}
