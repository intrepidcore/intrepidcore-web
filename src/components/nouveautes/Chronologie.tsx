"use client";

import { useState } from "react";
import { Filtres } from "@/components/recherche/Champs";
import { TextLink } from "@/components/ui/primitives";
import type { Nouveaute } from "@/lib/nouveautes";
import { NOM_PRODUIT, PRODUITS, type Produit } from "@/lib/produits";

type Ligne = Nouveaute & { dateLabel: string; mois: string };

/** Chronologie des produits : la date à gauche reste visible pendant la lecture de l'entrée. */
export function Chronologie({ lignes }: { lignes: Ligne[] }) {
  const [produit, setProduit] = useState<Produit | null>(null);
  const visibles = produit ? lignes.filter((l) => l.produit === produit) : lignes;
  const presents = PRODUITS.filter((p) => lignes.some((l) => l.produit === p));
  return (
    <div>
      <Filtres
        label="Filtrer par produit"
        valeur={produit}
        onChange={setProduit}
        options={[{ id: null, nom: "Tous les produits", nombre: lignes.length }, ...presents.map((p) => ({ id: p, nom: NOM_PRODUIT[p], nombre: lignes.filter((l) => l.produit === p).length }))]}
      />
      <ol className="mt-10" aria-live="polite">
        {visibles.map((l) => (
          <li key={l.slug} id={l.slug} className="grid-12 gap-y-4 border-t border-line-strong py-10 md:py-14">
            <div className="col-span-12 lg:col-span-3">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                <time dateTime={l.date} className="text-h4 font-light">
                  {l.dateLabel}
                </time>
                <p className="mt-2 text-small text-ink-2">{NOM_PRODUIT[l.produit]}</p>
                <p className="text-small text-ink-3">{l.type}</p>
              </div>
            </div>
            <article className="col-span-12 lg:col-span-7 lg:col-start-5">
              <h2 className="text-h3 font-light tracking-[-0.015em] text-balance">{l.titre}</h2>
              {l.version ? <p className="mt-2 text-small text-ink-3">{l.version}</p> : null}
              <div className="article-body mt-5 text-ink-2" dangerouslySetInnerHTML={{ __html: l.html }} />
              {l.lien ? (
                <TextLink href={l.lien.href} className="mt-6 inline-block">
                  {l.lien.texte}
                </TextLink>
              ) : null}
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
