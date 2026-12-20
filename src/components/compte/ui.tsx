import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Champ de formulaire lisible sur téléphone : étiquette visible, cible de 48 px, texte de 16 px (pas de zoom iOS). */
export function Champ({ id, label, aide, className, ...props }: { id: string; label: string; aide?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-small text-ink">{label}</label>
      <input id={id} name={id} aria-describedby={aide ? `${id}-aide` : undefined} {...props}
        className="mt-1.5 h-12 w-full border border-line-strong bg-paper px-3 text-[16px] text-ink outline-none focus:border-cyan-ink focus:ring-2 focus:ring-cyan/30" />
      {aide ? <p id={`${id}-aide`} className="mt-1.5 text-caption text-ink-3">{aide}</p> : null}
    </div>
  );
}

export function Bouton({ children, pending, className, ...props }: { children: ReactNode; pending?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} disabled={pending || props.disabled}
      className={cn("inline-flex h-12 items-center justify-center bg-ink px-6 text-small text-paper transition-colors hover:bg-cyan-ink disabled:cursor-not-allowed disabled:opacity-60", className)}>
      {pending ? "Un instant…" : children}
    </button>
  );
}

export function Message({ erreur, info }: { erreur?: string; info?: string }) {
  if (!erreur && !info) return null;
  return (
    <p role={erreur ? "alert" : "status"}
      className={cn("border-l-2 px-3 py-2 text-small", erreur ? "border-[#b42318] bg-[#fef3f2] text-[#912018]" : "border-cyan-ink bg-cyan-soft text-ink")}>
      {erreur ?? info}
    </p>
  );
}

/** Colonne de formulaire : étroite sur grand écran, pleine largeur sur téléphone. */
export function Colonne({ children }: { children: ReactNode }) {
  return <section className="py-10 md:py-14"><div className="shell"><div className="mx-auto w-full max-w-[34rem]">{children}</div></div></section>;
}
