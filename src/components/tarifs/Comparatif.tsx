"use client";

import { useState } from "react";
import { INVARIANTS, MATRICE, OFFRES, REGLES, type Valeur } from "@/lib/tarifs";
import { cn } from "@/lib/utils";

function Cellule({ v, provisoire }: { v: Valeur; provisoire?: boolean }) {
  if (v === true)
    return (
      <span className="inline-flex items-center gap-2">
        <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 text-cyan-ink" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M3 8.5l3.2 3L13 4.5" />
        </svg>
        <span className="sr-only">Inclus</span>
      </span>
    );
  if (v === false)
    return (
      <span className="text-ink-3">
        <span aria-hidden>·</span>
        <span className="sr-only">Non inclus</span>
      </span>
    );
  return (
    <span className="tabular-nums">
      {v}
      {provisoire && v !== "Sans limite" ? <sup className="ml-0.5 text-ink-3">*</sup> : null}
    </span>
  );
}

/**
 * Comparatif par familles, repliable. Les lignes identiques dans toutes les offres forment le bloc
 * d'en-tête ; une ligne n'apparaît plus bas que si elle diffère d'une offre à l'autre.
 * La colonne survolée reste en surbrillance pendant le défilement.
 */
export function Comparatif() {
  const [col, setCol] = useState<number | null>(null);
  const [ouvert, setOuvert] = useState<Record<string, boolean>>(() => Object.fromEntries(MATRICE.map((f) => [f.titre, true])));
  const familles = MATRICE.map((f) => ({ ...f, lignes: f.lignes.filter((l) => new Set(l.valeurs.map(String)).size > 1) })).filter((f) => f.lignes.length);
  const provisoire = MATRICE.some((f) => f.lignes.some((l) => l.provisoire));
  const fond = (n: number) => (col === n ? "bg-[#effbfd]" : "");

  return (
    <div>
      <div className="border-t border-ink pt-5">
        <p className="text-caption text-ink-3">Identique dans toutes les offres</p>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-small sm:grid-cols-2 lg:grid-cols-4">
          {INVARIANTS.map((x) => (
            <li key={x} className="flex gap-2">
              <svg aria-hidden viewBox="0 0 16 16" className="mt-0.5 h-4 w-4 shrink-0 text-cyan-ink" fill="none" stroke="currentColor" strokeWidth={1.8}>
                <path d="M3 8.5l3.2 3L13 4.5" />
              </svg>
              {x}
            </li>
          ))}
        </ul>
      </div>

      <table className="mt-12 hidden w-full border-collapse text-small md:table">
        <caption className="sr-only">Comparatif des offres Starter, Étudiant, Pro et Max</caption>
        <thead className="sticky top-[var(--header-h)] z-10 bg-paper">
          <tr className="border-b border-ink">
            <th scope="col" className="w-[34%] py-3 pr-4 text-left text-caption font-normal text-ink-3 md:w-[40%]">
              Ce qui change d&apos;une offre à l&apos;autre
            </th>
            {OFFRES.map((o, n) => (
              <th
                key={o.id}
                scope="col"
                onMouseEnter={() => setCol(n)}
                className={cn(
                  "px-1 py-3 text-left font-normal transition-colors md:px-3",
                  fond(n),
                  o.id === "pro" && "shadow-[inset_0_2px_0_var(--cyan)]",
                )}
              >
                {o.nom}
              </th>
            ))}
          </tr>
        </thead>
        {familles.map((f) => {
          const on = ouvert[f.titre];
          return (
            <tbody key={f.titre}>
              <tr>
                <th colSpan={5} scope="colgroup" className="p-0 text-left font-normal">
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setOuvert((s) => ({ ...s, [f.titre]: !on }))}
                    className="flex w-full items-center justify-between border-b border-line-strong pb-2 pt-8 text-left text-body text-ink"
                  >
                    {f.titre}
                    <svg aria-hidden viewBox="0 0 16 16" className={cn("h-4 w-4 transition-transform duration-300", on ? "rotate-180" : "")} fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path d="M3.5 6l4.5 4.5L12.5 6" />
                    </svg>
                  </button>
                </th>
              </tr>
              {on
                ? f.lignes.map((l) => (
                    <tr key={l.libelle} className="border-b border-line align-top">
                      <th scope="row" className="py-3 pr-4 text-left font-normal text-ink-2">
                        {l.libelle}
                        {l.note ? <span className="mt-1 block text-caption text-ink-3">{l.note}</span> : null}
                      </th>
                      {l.valeurs.map((v, n) => (
                        <td key={n} onMouseEnter={() => setCol(n)} className={cn("px-1 py-3 transition-colors md:px-3", fond(n))}>
                          <Cellule v={v} provisoire={l.provisoire} />
                        </td>
                      ))}
                    </tr>
                  ))
                : null}
            </tbody>
          );
        })}
      </table>

      {/* Téléphone : chaque ligne, puis ses quatre valeurs côte à côte. */}
      <div className="mt-10 md:hidden">
        {familles.map((f) => {
          const on = ouvert[f.titre];
          return (
            <div key={f.titre}>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOuvert((s) => ({ ...s, [f.titre]: !on }))}
                className="flex w-full items-center justify-between border-b border-line-strong pb-2 pt-7 text-left text-body text-ink"
              >
                {f.titre}
                <svg aria-hidden viewBox="0 0 16 16" className={cn("h-4 w-4 transition-transform duration-300", on ? "rotate-180" : "")} fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path d="M3.5 6l4.5 4.5L12.5 6" />
                </svg>
              </button>
              {on ? (
                <ul>
                  {f.lignes.map((l) => (
                    <li key={l.libelle} className="border-b border-line py-3">
                      <p className="text-small text-ink-2">{l.libelle}</p>
                      {l.note ? <p className="text-caption text-ink-3">{l.note}</p> : null}
                      <dl className="mt-2 grid grid-cols-4 gap-x-2 text-caption">
                        {OFFRES.map((o, n) => (
                          <div key={o.id} className={cn("min-w-0 border-t pt-1.5", o.id === "pro" ? "border-cyan" : "border-line")}>
                            <dt className="text-[10px] text-ink-3">{o.nom}</dt>
                            <dd className="mt-0.5 break-words text-ink">
                              <Cellule v={l.valeurs[n]} provisoire={l.provisoire} />
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
      {provisoire ? <p className="mt-4 text-caption text-ink-3">* {REGLES.plafonds}</p> : null}
    </div>
  );
}
