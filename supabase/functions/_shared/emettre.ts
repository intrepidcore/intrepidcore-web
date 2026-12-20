// Émission d'une clé : génération, empreinte, enregistrement, mail. La clé en clair n'existe qu'ici, le temps du mail.
import { empreinteCle, genererCle, normaliserCle, quatreDerniers } from "./cles.ts";
import { mailCle, type Mailer } from "./mail.ts";
import type { Deps } from "./activer.ts";

export type Emission = {
  compte: { id: string; email: string; prenom: string };
  commandeId: string | null;
  offre: "starter" | "etudiant" | "pro" | "max";
  periode: "annuel" | "mensuel";
  finPeriode: Date | null;
  remplace?: string | null;
};

export async function emettreCleEtEnvoyer(
  e: Emission,
  d: { rpc: Deps["rpc"]; hmacSecret: string; mailer: Mailer; cle?: () => string },
): Promise<{ status: number; body: Record<string, unknown> }> {
  const cle = (d.cle ?? genererCle)();
  const seize = normaliserCle(cle)!;
  const { data, error } = await d.rpc("emettre_cle", {
    p_compte: e.compte.id, p_commande: e.commandeId, p_offre: e.offre, p_periode: e.periode,
    p_fin_periode: e.finPeriode ? e.finPeriode.toISOString() : null,
    p_empreinte: await empreinteCle(d.hmacSecret, seize), p_quatre: quatreDerniers(seize), p_remplace: e.remplace ?? null,
  });
  if (error) {
    if (/trop_de_demandes/.test(error.message)) return { status: 429, body: { erreur: "trop_de_demandes" } };
    return { status: 500, body: { erreur: "serveur" } };
  }
  try {
    const m = mailCle({ prenom: e.compte.prenom, offre: e.offre, periode: e.periode, finPeriode: e.finPeriode, cle });
    await d.mailer.envoyer({ a: e.compte.email, sujet: m.sujet, texte: m.texte, html: m.html });
  } catch {
    // La clé existe mais le mail n'est pas parti : le client en redemande une (elle remplace celle-ci).
    return { status: 502, body: { erreur: "envoi_echoue", cle_id: data } };
  }
  return { status: 200, body: { envoye_a: e.compte.email, cle_id: data } };
}
