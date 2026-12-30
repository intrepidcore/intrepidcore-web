import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageGeste } from "@/components/compte/Cadre";
import { lireCodeCourt } from "@/lib/compte/codes.mjs";
import { exigerCompte } from "@/lib/compte/session";

export const metadata: Metadata = { title: "Relier un ordinateur" };

/** Entrée à la main du code affiché dans LCPI, quand le navigateur ne s'est pas ouvert tout seul. */
export default async function Connecter({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  await exigerCompte("/compte/connecter");
  const { code } = await searchParams;
  const lu = code ? lireCodeCourt(code) : "";
  if (lu) redirect(`/compte/connecter/${lu}`);
  return (
    <PageGeste titre="Relier un ordinateur" chapo={<p>Dans LCPI, cliquez sur le palier en bas de la fenêtre, puis sur « Se connecter ». Un code de huit signes s&apos;affiche.</p>}>
      <form method="get" className="space-y-5">
        {code ? <p role="alert" className="border-l-2 border-[#b42318] bg-[#fef6f5] px-4 py-3 text-small text-[#8f1d14]">Ce code est incomplet ou mal recopié. Il compte huit signes.</p> : null}
        <div>
          <label htmlFor="code" className="text-small">Code affiché dans LCPI</label>
          <input id="code" name="code" required defaultValue={code} autoComplete="off" spellCheck={false} className="mt-2 block h-12 w-full border border-line-strong px-4 font-mono text-body uppercase hover:border-ink focus:border-ink" />
        </div>
        <button className="inline-flex h-12 items-center bg-ink px-6 text-small text-paper hover:bg-cyan-ink">Continuer</button>
      </form>
    </PageGeste>
  );
}
