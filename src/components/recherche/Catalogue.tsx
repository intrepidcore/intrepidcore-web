"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useDeferredValue, useMemo, useState } from "react";
import { ChampRecherche, Filtres } from "@/components/recherche/Champs";
import { NOM_PRODUIT, PRODUITS, type Produit } from "@/lib/produits";
import { chercher } from "@/lib/recherche";
import type { Niveau, Ressource } from "@/lib/academy";

type Genre = Ressource["genre"];

type Props = { ressources: Ressource[]; niveaux: readonly Niveau[] };

/**
 * Catalogue d'IntrepidCore Academy. Un lien peut l'ouvrir sur un logiciel : /academy?logiciel=aep#catalogue.
 * La page reste statique : le catalogue complet est rendu par le serveur, puis filtré selon l'adresse.
 */
export function Catalogue(props: Props) {
  return (
    <Suspense fallback={<Liste {...props} depart={null} />}>
      <SelonAdresse {...props} />
    </Suspense>
  );
}

function SelonAdresse(props: Props) {
  const demande = useSearchParams().get("logiciel");
  const depart = PRODUITS.find((p) => p === demande) ?? null;
  return <Liste key={depart} {...props} depart={depart} />;
}

/** Recherche, puis filtres par genre, logiciel, domaine et niveau. */
function Liste({ ressources, niveaux, depart }: Props & { depart: Produit | null }) {
  const [requete, setRequete] = useState("");
  const [genre, setGenre] = useState<Genre | null>(null);
  const [logiciel, setLogiciel] = useState<Produit | null>(depart);
  const [domaine, setDomaine] = useState("");
  const [niveau, setNiveau] = useState<Niveau | null>(null);
  const q = useDeferredValue(requete);

  const trouvees = useMemo(() => chercher(ressources, q), [ressources, q]);
  const garde = (r: Ressource, sauf?: "genre" | "logiciel" | "niveau" | "domaine") =>
    (sauf === "genre" || !genre || r.genre === genre) &&
    (sauf === "logiciel" || !logiciel || r.logiciel === logiciel) &&
    (sauf === "domaine" || !domaine || r.domaine === domaine) &&
    (sauf === "niveau" || !niveau || r.niveau === niveau);
  const visibles = trouvees.filter((r) => garde(r));
  // Chaque compte tient compte des autres filtres : un bouton ne mène jamais à une liste vide par surprise.
  const compte = (sauf: "genre" | "logiciel" | "niveau", test: (r: Ressource) => boolean) => trouvees.filter((r) => garde(r, sauf) && test(r)).length;
  const domaines = [...new Set(ressources.map((r) => r.domaine))].sort((a, b) => a.localeCompare(b, "fr"));
  const actif = Boolean(requete || genre || logiciel || domaine || niveau);

  return (
    <div className="grid-12 gap-y-10">
      <div className="col-span-12 space-y-8 lg:col-span-4 xl:col-span-3">
        <div className="space-y-8 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
          <ChampRecherche id="recherche-academy" valeur={requete} onChange={setRequete} label="Chercher un sujet" exemple="sceau, maillage, pompe" />
          <div>
            <p className="mb-3 text-small text-ink-3">Genre</p>
            <Filtres
              label="Filtrer par genre"
              valeur={genre}
              onChange={setGenre}
              options={[
                { id: null, nom: "Tout", nombre: compte("genre", () => true) },
                { id: "Tutoriel", nom: "Tutoriels", nombre: compte("genre", (r) => r.genre === "Tutoriel") },
                { id: "Lecture", nom: "Lectures", nombre: compte("genre", (r) => r.genre === "Lecture") },
              ]}
            />
          </div>
          <div>
            <p className="mb-3 text-small text-ink-3">Logiciel</p>
            <Filtres
              label="Filtrer par logiciel"
              valeur={logiciel}
              onChange={setLogiciel}
              options={[{ id: null, nom: "Tous", nombre: compte("logiciel", () => true) }, ...PRODUITS.filter((p) => p !== "lcpi").map((p) => ({ id: p, nom: NOM_PRODUIT[p], nombre: compte("logiciel", (r) => r.logiciel === p) }))]}
            />
          </div>
          <div>
            <p className="mb-3 text-small text-ink-3">Niveau des tutoriels</p>
            <Filtres
              label="Filtrer par niveau"
              valeur={niveau}
              onChange={setNiveau}
              options={[{ id: null, nom: "Tous", nombre: compte("niveau", () => true) }, ...niveaux.map((n) => ({ id: n, nom: n, nombre: compte("niveau", (r) => r.niveau === n) }))]}
            />
          </div>
          <div>
            <label htmlFor="domaine-academy" className="text-small text-ink-3">
              Domaine
            </label>
            <select id="domaine-academy" value={domaine} onChange={(e) => setDomaine(e.target.value)} className="mt-3 h-12 w-full border border-line-strong bg-paper px-3 text-small">
              <option value="">Tous les domaines</option>
              {domaines.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-8 xl:col-start-5">
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-4 border-b border-ink pb-3">
          <p role="status" className="text-small text-ink-2">
            {visibles.length} {visibles.length > 1 ? "ressources" : "ressource"}
          </p>
          {actif ? (
            <button
              type="button"
              onClick={() => {
                setRequete("");
                setGenre(null);
                setLogiciel(null);
                setDomaine("");
                setNiveau(null);
              }}
              className="text-small text-cyan-ink underline underline-offset-4"
            >
              Effacer les filtres
            </button>
          ) : null}
        </div>
        {visibles.length ? (
          <ul>
            {visibles.map((r) => (
              <li key={r.href} className="border-b border-line">
                <Link href={r.href} className="group grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[7rem_1fr]">
                  <span className="text-small text-ink-3">
                    <span className={r.genre === "Tutoriel" ? "text-cyan-ink" : undefined}>{r.genre}</span>
                    {r.minutes ? <span className="block tabular-nums">{r.minutes} min</span> : null}
                  </span>
                  <span>
                    <span className="block text-h4 font-light text-balance transition-colors group-hover:text-cyan-ink">{r.titre}</span>
                    {r.resume ? <span className="mt-1 block text-small text-ink-2">{r.resume}</span> : null}
                    <span className="mt-2 block text-caption text-ink-3">
                      {NOM_PRODUIT[r.logiciel]}, {r.domaine.toLowerCase()}
                      {r.niveau ? `, niveau ${r.niveau.toLowerCase()}` : ""}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : logiciel && !ressources.some((r) => r.logiciel === logiciel) ? (
          <p className="py-10 text-body text-ink-2">
            Les tutoriels {NOM_PRODUIT[logiciel]} sont en préparation. En attendant, suivez les{" "}
            <Link href="/documentation" className="text-cyan-ink underline underline-offset-4">
              guides de la documentation
            </Link>
            .
          </p>
        ) : (
          <p className="py-10 text-body text-ink-2">Aucune ressource ne répond à ces critères. Retirez un filtre, ou essayez un autre mot.</p>
        )}
      </div>
    </div>
  );
}
