// Mail de la clé (cahier, annexe A). Il transporte la clé ; il ne prouve jamais un paiement et ne contient aucun
// lien de connexion automatique.
export type Mailer = { envoyer(m: { a: string; sujet: string; texte: string; html: string }): Promise<void> };

const NOMS: Record<string, string> = { starter: "Starter", etudiant: "Étudiant", pro: "Pro", max: "Max" };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const dateFr = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function mailCle(p: { prenom: string; offre: string; periode: string; finPeriode: Date | null; cle: string }) {
  const offre = NOMS[p.offre] ?? p.offre;
  const ligneOffre = p.finPeriode
    ? `Votre offre ${offre} (${p.periode}) est active jusqu'au ${dateFr(p.finPeriode)}.`
    : `Votre offre ${offre} est gratuite et sans durée.`;
  const texte = [
    `Bonjour ${p.prenom},`, "", ligneOffre, "", `Votre clé d'activation : ${p.cle}`, "",
    "Dans LCPI, cliquez sur « Coller », puis sur « Activer ». Cette clé fonctionne sur un ordinateur à la fois. Pour changer d'ordinateur, collez-la sur le nouveau : LCPI vous demandera de confirmer depuis votre compte.", "",
    "Votre reçu se trouve dans votre compte, sur intrepidcore.io. Si vous n'êtes pas à l'origine de cette demande, répondez à ce mail.", "",
    "L'équipe IntrepidCore",
  ].join("\n");
  const html = `<!doctype html><html lang="fr"><body style="font-family:Arial,sans-serif;color:#0b2545;max-width:520px">
<p>Bonjour ${esc(p.prenom)},</p><p>${esc(ligneOffre)}</p>
<p>Votre clé d'activation :<br><strong style="font-family:monospace;font-size:20px;letter-spacing:1px">${esc(p.cle)}</strong></p>
<p>Dans LCPI, cliquez sur « Coller », puis sur « Activer ». Cette clé fonctionne sur un ordinateur à la fois. Pour changer d'ordinateur, collez-la sur le nouveau : LCPI vous demandera de confirmer depuis votre compte.</p>
<p>Votre reçu se trouve dans votre compte, sur intrepidcore.io. Si vous n'êtes pas à l'origine de cette demande, répondez à ce mail.</p>
<p>L'équipe IntrepidCore</p></body></html>`;
  return { sujet: "Votre clé d'activation LCPI", texte, html };
}
