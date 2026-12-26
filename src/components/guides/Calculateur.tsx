"use client";

import { useId, useState } from "react";
import { Schema } from "@/components/guides/Schema";
import { afficher, CALCULATEURS, type Calculateur as Modele, type CalculateurId } from "@/lib/calculateurs";
import { cn } from "@/lib/utils";

const ecrire = (x: number) => String(x).replace(".", ",");
const lire = (s: string) => (s.trim() ? Number(s.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".")) : NaN);

/** Calcul exécuté dans le navigateur : rien n'est envoyé. Les champs portent au départ l'exemple du guide. */
export function Calculateur({ id }: { id: CalculateurId }) {
  const c: Modele = CALCULATEURS[id];
  const base = useId();
  const depart = Object.fromEntries(c.champs.map((x) => [x.id, ecrire(x.defaut)]));
  const [saisie, setSaisie] = useState<Record<string, string>>(depart);
  const valeurs = Object.fromEntries(c.champs.map((x) => [x.id, lire(saisie[x.id])]));
  const faux = new Set(c.champs.filter((x) => !(valeurs[x.id] >= x.min && valeurs[x.id] <= x.max)).map((x) => x.id));
  const r = faux.size ? null : c.calculer(valeurs);
  const modifie = c.champs.some((x) => saisie[x.id] !== depart[x.id]);

  return (
    <section id="calculateur" aria-labelledby={`${base}-titre`} className="mt-10 scroll-mt-28 border border-line-strong">
      <h2 id={`${base}-titre`} className="border-b border-line bg-paper-2 px-5 py-4 text-h4 font-normal">{c.titre}</h2>
      <div className="grid md:grid-cols-2">
        <div className="space-y-3 border-b border-line p-5 md:border-b-0 md:border-r">
          {c.champs.map((x) => (
            <div key={x.id}>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor={`${base}-${x.id}`} className="text-small leading-snug text-ink-2">
                  {x.label}
                  {x.unite ? <span className="block text-caption text-ink-3">{x.unite}</span> : null}
                </label>
                <input
                  id={`${base}-${x.id}`}
                  inputMode="decimal"
                  autoComplete="off"
                  value={saisie[x.id]}
                  aria-invalid={faux.has(x.id)}
                  aria-describedby={faux.has(x.id) ? `${base}-${x.id}-aide` : undefined}
                  onChange={(e) => setSaisie((p) => ({ ...p, [x.id]: e.target.value }))}
                  className={cn("h-11 w-28 shrink-0 border bg-paper px-3 text-right text-body tabular-nums", faux.has(x.id) ? "border-2 border-ink" : "border-line-strong focus:border-ink")}
                />
              </div>
              {faux.has(x.id) ? (
                <p id={`${base}-${x.id}-aide`} className="mt-1 text-caption text-ink">
                  Entrez un nombre entre {ecrire(x.min)} et {x.max.toLocaleString("fr-FR")}.
                </p>
              ) : null}
            </div>
          ))}
          <button type="button" disabled={!modifie} onClick={() => setSaisie(depart)} className="py-1 text-small text-cyan-ink underline underline-offset-4 disabled:text-ink-3 disabled:no-underline">
            {modifie ? "Reprendre l'exemple" : "Changez une valeur, le résultat suit."}
          </button>
        </div>
        <div className="p-5" aria-live="polite">
          {r ? (
            <>
              <Schema id={id} v={valeurs} s={Object.fromEntries(r.sorties.map((s) => [s.id, s]))} />
              <dl>
                {r.sorties.map((s) => (
                  <div key={s.id} className="flex items-baseline justify-between gap-4 border-b border-line py-2 last:border-b-0">
                    <dt className={cn("text-small leading-snug", s.principal ? "text-ink" : "text-ink-2")}>{s.label}</dt>
                    <dd className={cn("text-right tabular-nums", s.principal ? "text-body font-medium text-cyan-ink" : "text-small")}>
                      {afficher(s)}
                      {s.unite ? <span className="whitespace-nowrap">{`\u00a0${s.unite}`}</span> : null}
                    </dd>
                  </div>
                ))}
              </dl>
              {r.alertes.map((a) => (
                <p key={a} className="mt-4 border-l-2 border-ink pl-3 text-small">{a}</p>
              ))}
            </>
          ) : (
            <p className="text-small text-ink-2">Corrigez la valeur signalée pour voir le résultat.</p>
          )}
        </div>
      </div>
      <p className="border-t border-line px-5 py-3 text-caption text-ink-3">{c.note} Le calcul se fait dans votre navigateur, rien n&apos;est envoyé.</p>
    </section>
  );
}
