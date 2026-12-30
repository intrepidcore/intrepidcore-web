"use client";

import { useActionState, useState } from "react";
import { inviter, preparer, poserCertificat, revoquerDroit } from "@/app/compte/administration/actions";
import type { Etat } from "@/app/compte/actions";
import { cn } from "@/lib/utils";

const BOUTON = "inline-flex h-11 items-center px-5 text-small transition-colors disabled:cursor-wait disabled:opacity-60";
const PLEIN = `${BOUTON} bg-ink text-paper hover:bg-cyan-ink`;

function Message({ etat }: { etat: Etat }) {
  const texte = etat.erreur ?? etat.succes;
  return texte ? (
    <p role={etat.erreur ? "alert" : "status"} className={cn("my-4 border-l-2 px-4 py-3 text-small", etat.erreur ? "border-[#b42318] bg-[#fef6f5]" : "border-cyan bg-cyan-soft")}>{texte}</p>
  ) : null;
}

/** Dépôt d'un fichier, ou de son contenu collé. */
export function Depot({ quoi, bouton, aide }: { quoi: "certificat" | "testeurs"; bouton: string; aide: string }) {
  const [etat, envoyer, attente] = useActionState<Etat, FormData>(quoi === "certificat" ? poserCertificat : preparer, { essai: 0 });
  return (
    <form action={envoyer} className="space-y-3">
      <Message etat={etat} />
      <p className="text-small text-ink-2">{aide}</p>
      <input type="file" name="fichier" accept=".json,.csv,.txt" aria-label="Fichier" className="block text-small file:mr-4 file:h-10 file:border file:border-solid file:border-line-strong file:bg-paper file:px-4 file:text-small" />
      <textarea name="texte" rows={3} aria-label="Ou collez le contenu ici" placeholder="Ou collez le contenu ici" className="block w-full border border-line-strong px-3 py-2 font-mono text-caption" />
      <button disabled={attente} className={PLEIN}>{attente ? "Un instant…" : bouton}</button>
    </form>
  );
}

export type Droit = { id: string; reference: string; nom: string; courriel: string; palier: string; fin: string; ouvert: boolean; code: string; postes: string; revoque: string };

export function Licences({ droits }: { droits: Droit[] }) {
  const [etat, envoyer, attente] = useActionState<Etat, FormData>(inviter, { essai: 0 });
  const [retrait, revoquer, retire] = useActionState<Etat, FormData>(revoquerDroit, { essai: 0 });
  const [choix, setChoix] = useState<string[]>([]);
  const jamais = droits.filter((d) => !d.revoque && !d.code).map((d) => d.id);
  const basculer = (id: string) => setChoix((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  return (
    <>
      <Message etat={etat} />
      <Message etat={retrait} />
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-small">
        <button type="button" className="text-cyan-ink underline underline-offset-4" onClick={() => setChoix(jamais)}>Cocher ceux qui n&apos;ont pas encore de code ({jamais.length})</button>
        <button type="button" className="text-cyan-ink underline underline-offset-4" onClick={() => setChoix([])}>Tout décocher</button>
      </div>
      <ul className="border-t border-line">
        {droits.map((d) => (
          <li key={d.id} className="border-b border-line py-3">
            <div className="flex items-start gap-3">
              <input type="checkbox" id={d.id} checked={choix.includes(d.id)} disabled={Boolean(d.revoque)} onChange={() => basculer(d.id)} className="mt-1.5 h-4 w-4 accent-[#0e7490]" />
              <label htmlFor={d.id} className="min-w-0 flex-1">
                <span className="block text-body">{d.reference}, {d.nom}</span>
                <span className="block break-words text-small text-ink-2">{d.courriel}. {d.palier} jusqu&apos;au {d.fin}.</span>
                <span className="block text-small text-ink-3">
                  {d.revoque ? `Révoquée : ${d.revoque}` : [d.code ? `code envoyé le ${d.code}` : "aucun code", d.ouvert ? "compte ouvert" : "compte pas encore ouvert", d.postes ? `active sur ${d.postes}` : "aucun ordinateur"].join(", ")}
                </span>
              </label>
              {d.revoque ? null : (
                <details className="shrink-0 text-small">
                  <summary className="cursor-pointer text-[#b42318]">Révoquer</summary>
                  <form action={revoquer} className="mt-2 flex gap-2">
                    <input type="hidden" name="droit" value={d.id} />
                    <input name="motif" required placeholder="Motif" aria-label="Motif" className="h-10 w-40 border border-line-strong px-3" />
                    <button disabled={retire} className="h-10 border border-[#b42318] px-3 text-[#b42318]">Confirmer</button>
                  </form>
                </details>
              )}
            </div>
          </li>
        ))}
      </ul>
      <form action={envoyer} className="mt-6">
        {choix.map((id) => <input key={id} type="hidden" name="droit" value={id} />)}
        <button disabled={attente || !choix.length} className={PLEIN}>{attente ? "Envoi en cours…" : `Envoyer le code à ${choix.length} personne${choix.length > 1 ? "s" : ""}`}</button>
      </form>
    </>
  );
}
