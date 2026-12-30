"use client";

import { useActionState } from "react";
import { accepterPoste, type Etat } from "@/app/compte/actions";

export function Trancher({ code }: { code: string }) {
  const [etat, envoyer, attente] = useActionState<Etat, FormData>(accepterPoste, { essai: 0 });
  if (etat.succes || etat.erreur) {
    return (
      <p role={etat.erreur ? "alert" : "status"} className={`border-l-2 px-4 py-3 text-body ${etat.erreur ? "border-[#b42318] bg-[#fef6f5]" : "border-cyan bg-cyan-soft"}`}>
        {etat.erreur ?? etat.succes}
      </p>
    );
  }
  return (
    <form action={envoyer} className="flex flex-wrap gap-3">
      <input type="hidden" name="code" value={code} />
      <button name="geste" value="accepter" disabled={attente} className="inline-flex h-12 items-center bg-ink px-6 text-small text-paper hover:bg-cyan-ink disabled:opacity-60">Relier cet ordinateur</button>
      <button name="geste" value="refuser" disabled={attente} className="inline-flex h-12 items-center border border-ink px-6 text-small hover:bg-ink hover:text-paper disabled:opacity-60">Refuser</button>
    </form>
  );
}
