"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ChampRecherche, Filtres } from "@/components/recherche/Champs";
import type { EntreeIndex } from "@/lib/documentation";
import { NOM_PRODUIT, PRODUITS, type Produit } from "@/lib/produits";
import { chercher } from "@/lib/recherche";

type Rubrique = { id: string; nom: string; texte: string; aVenir: readonly string[] };

function LigneFiche({ e, groupe }: { e: EntreeIndex; groupe?: boolean }) {
  return (
    <li className="border-b border-line">
      <Link href={e.href} className="group grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[1fr_auto]">
        <span className="text-body text-ink transition-colors group-hover:text-cyan-ink">{e.titre}</span>
        <span className="text-caption text-ink-3 sm:pt-1">{groupe ? `${e.groupe}, ${NOM_PRODUIT[e.produit]}` : NOM_PRODUIT[e.produit]}</span>
        <span className="text-small text-ink-2 sm:col-span-2">{e.resume}</span>
      </Link>
    </li>
  );
}

/** Centre d'aide : recherche immédiate, filtre par produit, rubriques avec leur sommaire fixe. */
export function CentreAide({ index, rubriques, maj }: { index: EntreeIndex[]; rubriques: Rubrique[]; maj: string }) {
  const [requete, setRequete] = useState("");
  const [produit, setProduit] = useState<Produit | null>(null);
  const q = useDeferredValue(requete);

  const trouvees = useMemo(() => chercher(index, q), [index, q]);
  const visibles = produit ? trouvees.filter((e) => e.produit === produit) : trouvees;
  const enRecherche = q.trim().length > 0;

  return (
    <div>
      <div className="grid-12 items-end gap-y-6">
        <ChampRecherche id="recherche-documentation" valeur={requete} onChange={setRequete} label="Que cherchez-vous ?" exemple="licence, import EPANET, fenêtre blanche" className="col-span-12 lg:col-span-7" />
        <p className="col-span-12 text-small text-ink-3 lg:col-span-5" role="status">
          {enRecherche ? `${visibles.length} ${visibles.length > 1 ? "pages trouvées" : "page trouvée"}` : `${index.length} pages, à jour du ${maj}`}
        </p>
        <div className="col-span-12">
          <Filtres
            label="Filtrer par produit"
            valeur={produit}
            onChange={setProduit}
            options={[{ id: null, nom: "Tous les produits", nombre: trouvees.length }, ...PRODUITS.map((p) => ({ id: p, nom: p === "lcpi" ? "LCPI, général" : NOM_PRODUIT[p], nombre: trouvees.filter((e) => e.produit === p).length }))]}
          />
        </div>
      </div>

      {enRecherche ? (
        visibles.length ? (
          <ul className="mt-10 border-t border-ink">
            {visibles.map((e) => (
              <LigneFiche key={e.href} e={e} groupe />
            ))}
          </ul>
        ) : (
          <div className="mt-10 border-t border-ink pt-8">
            <p className="text-h4 font-light">Aucune page ne répond à « {q.trim()} »</p>
            <p className="mt-3 max-w-[60ch] text-body text-ink-2">
              Essayez un seul mot, ou le texte exact du message affiché. Si la réponse manque vraiment,{" "}
              <Link href="/documentation/signaler-une-anomalie" className="text-cyan-ink underline underline-offset-4">
                signalez-le
              </Link>{" "}
              : c&apos;est ainsi que la documentation grandit.
            </p>
          </div>
        )
      ) : (
        <div className="mt-14 grid-12 gap-y-10">
          <nav aria-label="Rubriques" className="col-span-12 lg:col-span-3">
            <ul className="flex gap-x-6 gap-y-1 overflow-x-auto border-l-0 border-line pb-2 [scrollbar-width:none] lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:block lg:border-l lg:pl-4">
              {rubriques.map((r) => (
                <li key={r.id} className="shrink-0">
                  <a href={`#${r.id}`} className="inline-block py-1.5 text-small text-ink-2 transition-colors hover:text-cyan-ink">
                    {r.nom}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-12 space-y-14 lg:col-span-9">
            {rubriques.map((r) => {
              const fiches = visibles.filter((e) => e.groupe === r.nom);
              if (produit && !fiches.length) return null;
              return (
                <section key={r.id} id={r.id} aria-labelledby={`titre-${r.id}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b border-ink pb-4">
                    <h2 id={`titre-${r.id}`} className="text-h3 font-light tracking-[-0.015em]">
                      {r.nom}
                    </h2>
                    <p className="text-small text-ink-3">{r.texte}</p>
                  </div>
                  <ul>
                    {fiches.map((e) => (
                      <LigneFiche key={e.href} e={e} />
                    ))}
                  </ul>
                  {!produit && r.aVenir.length ? (
                    <p className="mt-4 text-small text-ink-3">
                      Pas encore rédigé : {r.aVenir.map((a) => a.charAt(0).toLowerCase() + a.slice(1)).join(" ; ")}.
                    </p>
                  ) : null}
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
