"use client";

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Etat } from "@/app/compte/actions";
import { cn } from "@/lib/utils";

export type Champ = {
  nom: string;
  libelle: string;
  type?: "text" | "email" | "password";
  aide?: string;
  valeur?: string;
  auto?: string;
  facultatif?: boolean;
  minimum?: number;
  exemple?: string;
  capitales?: boolean;
};

const SAISIE =
  "block h-12 w-full border border-line-strong bg-paper px-4 text-body text-ink outline-offset-2 transition-colors placeholder:text-ink-3 hover:border-ink focus:border-ink";

function Saisie({ champ, valeur }: { champ: Champ; valeur?: string }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const secret = champ.type === "password";
  return (
    <div>
      <label htmlFor={id} className="text-small text-ink">
        {champ.libelle}
        {champ.facultatif ? <span className="text-ink-3"> (facultatif)</span> : null}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          name={champ.nom}
          type={secret && visible ? "text" : (champ.type ?? "text")}
          defaultValue={valeur ?? champ.valeur}
          autoComplete={champ.auto}
          required={!champ.facultatif}
          minLength={champ.minimum}
          placeholder={champ.exemple}
          spellCheck={false}
          autoCapitalize={champ.capitales ? "characters" : champ.type ? "none" : undefined}
          aria-describedby={champ.aide ? `${id}-aide` : undefined}
          className={cn(SAISIE, secret && "pr-24", champ.capitales && "font-mono uppercase placeholder:font-sans placeholder:normal-case")}
        />
        {secret ? (
          <button type="button" onClick={() => setVisible((v) => !v)} aria-pressed={visible} className="absolute inset-y-0 right-0 px-4 text-small text-cyan-ink hover:text-ink">
            {visible ? "Masquer" : "Afficher"}
          </button>
        ) : null}
      </div>
      {champ.aide ? (
        <p id={`${id}-aide`} className="mt-2 text-caption text-ink-3">
          {champ.aide}
        </p>
      ) : null}
    </div>
  );
}

/** Formulaire du compte : champs, erreur ou réussite annoncée, bouton qui dit ce qu'il fait. */
export function Formulaire({
  action,
  champs = [],
  cache = {},
  bouton,
  enCours = "Un instant…",
  ton = "plein",
  seul = false,
  children,
  className,
}: {
  action: (e: Etat, f: FormData) => Promise<Etat>;
  champs?: Champ[];
  cache?: Record<string, string>;
  bouton: string;
  enCours?: string;
  ton?: "plein" | "trait" | "danger";
  /** Après la réussite, le message remplace le formulaire. */
  seul?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  const [etat, envoyer, attente] = useActionState<Etat, FormData>(action, { essai: 0 });
  const annonce = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (etat.erreur || etat.succes) annonce.current?.focus({ preventScroll: Boolean(etat.fichier) });
    if (!etat.fichier) return;
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(new Blob([etat.fichier.contenu], { type: "application/json" }));
    lien.download = etat.fichier.nom;
    lien.click();
    URL.revokeObjectURL(lien.href);
  }, [etat]);

  const message =
    etat.erreur || etat.succes ? (
      <p
        ref={annonce}
        tabIndex={-1}
        role={etat.erreur ? "alert" : "status"}
        className={cn("border-l-2 px-4 py-3 text-small !outline-none", etat.erreur ? "border-[#b42318] bg-[#fef6f5] text-[#8f1d14]" : "border-cyan bg-cyan-soft text-ink")}
      >
        {etat.erreur ?? etat.succes}
      </p>
    ) : null;
  if (seul && etat.succes) return message;

  return (
    <form key={etat.essai} action={envoyer} className={cn("space-y-5", className)}>
      {message}
      {champs.map((c) => (
        <Saisie key={c.nom} champ={c} valeur={etat.valeurs?.[c.nom]} />
      ))}
      {Object.entries(cache).map(([n, v]) => (
        <input key={n} type="hidden" name={n} value={v} />
      ))}
      {children}
      <button
        type="submit"
        disabled={attente}
        className={cn(
          "inline-flex h-12 items-center justify-center px-6 text-small transition-colors disabled:cursor-wait disabled:opacity-60",
          ton === "plein" && "bg-ink text-paper hover:bg-cyan-ink",
          ton === "trait" && "border border-ink text-ink hover:bg-ink hover:text-paper",
          ton === "danger" && "border border-[#b42318] text-[#b42318] hover:bg-[#b42318] hover:text-paper",
        )}
      >
        {attente ? enCours : bouton}
      </button>
    </form>
  );
}
