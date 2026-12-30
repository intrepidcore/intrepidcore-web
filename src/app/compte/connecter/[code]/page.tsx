import type { Metadata } from "next";
import Link from "next/link";
import { PageGeste } from "@/components/compte/Cadre";
import { Trancher } from "@/components/compte/Trancher";
import { lireDemande } from "@/lib/compte/postes.mjs";
import { exigerCompte } from "@/lib/compte/session";

export const metadata: Metadata = { title: "Relier un ordinateur" };

export default async function ConnecterCode({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const compte = await exigerCompte(/^[\w-]{1,20}$/.test(code) ? `/compte/connecter/${code}` : "/compte/connecter");
  const demande = await lireDemande(code);
  if (!demande) {
    return (
      <PageGeste titre="Cette demande n'est plus en attente" chapo={<p>Elle a déjà reçu une réponse, ou dix minutes ont passé. Cliquez de nouveau sur « Se connecter » dans LCPI.</p>}>
        <Link href="/compte" className="link-trace text-small text-cyan-ink">Aller à mon compte</Link>
      </PageGeste>
    );
  }
  return (
    <PageGeste
      titre="Relier cet ordinateur ?"
      chapo={
        <>
          <p>LCPI demande à se relier au compte {compte.courriel}.</p>
          <p>Acceptez seulement si vous venez de cliquer sur « Se connecter » dans LCPI, et si le code est le même des deux côtés.</p>
        </>
      }
    >
      <dl className="mb-8 border-b border-line">
        <div className="flex justify-between gap-6 border-t border-line py-4"><dt className="text-small text-ink-2">Ordinateur</dt><dd className="text-body">{demande.nom}</dd></div>
        <div className="flex justify-between gap-6 border-t border-line py-4"><dt className="text-small text-ink-2">Code</dt><dd className="font-mono text-h4 tracking-[0.06em]">{demande.code}</dd></div>
      </dl>
      <Trancher code={demande.code} />
    </PageGeste>
  );
}
