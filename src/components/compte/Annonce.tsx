import { ERREURS, FAITS } from "@/lib/compte/annonces";

export function Annonce({ erreur, fait }: { erreur?: string; fait?: string }) {
  const e = erreur && Object.hasOwn(ERREURS, erreur) ? ERREURS[erreur] : "";
  const f = fait && Object.hasOwn(FAITS, fait) ? FAITS[fait] : "";
  if (!e && !f) return null;
  return (
    <p role={e ? "alert" : "status"} className={`mb-6 border-l-2 px-4 py-3 text-small ${e ? "border-[#b42318] bg-[#fef6f5] text-[#8f1d14]" : "border-cyan bg-cyan-soft text-ink"}`}>
      {e || f}
    </p>
  );
}
