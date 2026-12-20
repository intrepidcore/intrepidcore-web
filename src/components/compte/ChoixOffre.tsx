"use client";

import { useActionState, useState } from "react";
import { demanderCleStarter, type Etat } from "@/app/compte/actions";
import { OFFRE_RECOMMANDEE, POSTES_MAX_MIN, montantCommande, type Periode } from "@/lib/compte/offres";
import { OFFRES, PERIODE_ACTIVE, fcfa, type Offre } from "@/lib/tarifs";
import { cn } from "@/lib/utils";

function BoutonStarter() {
  const [etat, action, pending] = useActionState<Etat>(async () => demanderCleStarter(), {});
  return (
    <form action={action} className="mt-5">
      {etat.erreur ? <p role="alert" className="mb-2 text-small text-[#912018]">{etat.erreur}</p> : null}
      <button type="submit" disabled={pending} className="inline-flex h-12 w-full items-center justify-center bg-ink px-6 text-small text-paper hover:bg-cyan-ink disabled:opacity-60">
        {pending ? "Un instant…" : "Recevoir ma clé"}
      </button>
    </form>
  );
}

function Carte({ offre, periode }: { offre: Offre; periode: Periode }) {
  const [postes, setPostes] = useState(offre.parPoste ? POSTES_MAX_MIN : 1);
  const gratuit = offre.annuel === 0;
  let total: number | null = null;
  try { total = montantCommande(offre.id, periode, postes).montant; } catch { total = null; }
  const recommande = offre.id === OFFRE_RECOMMANDEE;
  return (
    <article className={cn("relative flex flex-col border bg-paper p-5", recommande ? "border-cyan-ink shadow-[inset_0_3px_0_var(--cyan)]" : "border-line-strong")}>
      {recommande ? <p className="mb-2 text-caption font-medium text-cyan-ink">Recommandé</p> : <p className="mb-2 text-caption">&nbsp;</p>}
      <h3 className="text-h3 font-light">{offre.nom}</h3>
      <p className="mt-3 min-h-[4.5rem] text-small text-ink-2">{offre.pour}</p>
      <p className="mt-4 text-[1.75rem] font-light tabular-nums">
        {gratuit ? "Gratuit" : <>{fcfa(periode === "annuel" ? offre.annuel! : offre.mensuel!)} <span className="text-small text-ink-3">FCFA {periode === "annuel" ? "par an" : "par mois"}{offre.parPoste ? " et par poste" : ""}</span></>}
      </p>
      <p className="mt-1 text-caption text-ink-3">
        {gratuit ? offre.gratuit : periode === "annuel" && offre.euroAnnuel ? `Environ ${offre.euroAnnuel} € par an` : offre.regleMensuel}
      </p>
      <p className="mt-3 text-small text-ink-2">{offre.postes}</p>
      {offre.parPoste ? (
        <div className="mt-4">
          <label htmlFor={`postes-${offre.id}`} className="block text-small">Nombre de postes (trois au moins)</label>
          <input id={`postes-${offre.id}`} type="number" inputMode="numeric" min={POSTES_MAX_MIN} step={1} value={postes}
            onChange={(e) => setPostes(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
            className="mt-1.5 h-12 w-28 border border-line-strong px-3 text-[16px]" />
        </div>
      ) : null}
      {!gratuit && total !== null ? <p className="mt-4 text-small">Total : <strong className="tabular-nums">{fcfa(total)} FCFA</strong></p> : null}
      <ul className="mt-4 flex-1 space-y-1.5 text-small text-ink-2">
        {offre.change.map((c) => <li key={c}>{c}</li>)}
      </ul>
      {gratuit ? <BoutonStarter /> : (
        // Le paiement des offres payantes arrive au jalon A5.
        <button type="button" disabled aria-disabled className="mt-5 inline-flex h-12 items-center justify-center bg-ink px-6 text-small text-paper opacity-50">
          Continuer vers le paiement
        </button>
      )}
    </article>
  );
}

export function ChoixOffre() {
  const [periode, setPeriode] = useState<Periode>("annuel");
  return (
    <div>
      {PERIODE_ACTIVE ? (
        <div role="radiogroup" aria-label="Période de facturation" className="mb-6 inline-flex border border-line-strong">
          {(["annuel", "mensuel"] as const).map((p) => (
            <button key={p} type="button" role="radio" aria-checked={periode === p} onClick={() => setPeriode(p)}
              className={cn("h-12 px-5 text-small", periode === p ? "bg-ink text-paper" : "bg-paper text-ink")}>
              {p === "annuel" ? "Annuel" : "Mensuel"}
            </button>
          ))}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {OFFRES.map((o) => <Carte key={o.id} offre={o} periode={periode} />)}
      </div>
    </div>
  );
}
