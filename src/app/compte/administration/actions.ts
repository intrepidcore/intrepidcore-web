"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { Etat } from "@/app/compte/actions";
import { invitation, preparerTesteurs } from "@/lib/compte/administration.mjs";
import { Refus } from "@/lib/compte/base.mjs";
import { LICENCE_BETA } from "@/lib/compte/beta";
import { creerCle, deposerCertificat } from "@/lib/compte/coffre.mjs";
import { envoyer, TEXTES } from "@/lib/compte/courriels.mjs";
import { revoquer } from "@/lib/compte/postes.mjs";
import { adresse, exigerAdmin } from "@/lib/compte/session";

async function administrer(p: Etat, faire: () => Promise<string>): Promise<Etat> {
  const essai = p.essai + 1;
  try {
    await exigerAdmin();
    const succes = await faire();
    revalidatePath("/compte/administration");
    return { essai, succes };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof Refus) return { essai, erreur: e.message };
    console.error("[comptes] administration :", e instanceof Error ? e.message : "erreur inconnue");
    return { essai, erreur: "Une erreur est survenue. Rechargez la page pour voir ce qui a été fait." };
  }
}
/** Un fichier choisi, ou le texte collé. */
async function lire(f: FormData) {
  const fichier = f.get("fichier");
  if (fichier instanceof File && fichier.size) {
    if (fichier.size > 256 * 1024) throw new Refus("trop_gros", "Fichier trop gros.");
    return fichier.text();
  }
  return String(f.get("texte") ?? "");
}

export async function creerCleServeur(p: Etat, f: FormData): Promise<Etat> {
  void f;
  return administrer(p, async () => `Clé ${await creerCle()} créée. Téléchargez sa partie publique pour la cérémonie.`);
}
export async function poserCertificat(p: Etat, f: FormData): Promise<Etat> {
  return administrer(p, async () => {
    await deposerCertificat(await lire(f));
    return "Certificat accepté. Le serveur peut signer des licences.";
  });
}
export async function preparer(p: Etat, f: FormData): Promise<Etat> {
  return administrer(p, async () => {
    const { total, nouveaux } = await preparerTesteurs(await lire(f), LICENCE_BETA);
    return `${total} testeur(s) lus, ${nouveaux} licence(s) créée(s). Aucun courriel n'est parti.`;
  });
}
export async function inviter(p: Etat, f: FormData): Promise<Etat> {
  return administrer(p, async () => {
    const choix = f.getAll("droit").map(String).slice(0, 60);
    if (!choix.length) throw new Refus("choix", "Cochez au moins une personne.");
    const echecs: string[] = [];
    for (const id of choix) {
      const i = await invitation(id);
      const parti = await envoyer(i.courriel, TEXTES.testeur({ ...i, lien: adresse(`/compte/mot-de-passe/${i.jeton}`), compte: adresse("/compte") }));
      if (!parti) echecs.push(i.reference);
    }
    return `${choix.length - echecs.length} courriel(s) parti(s).${echecs.length ? ` Non partis : ${echecs.join(", ")}.` : ""}`;
  });
}
export async function revoquerDroit(p: Etat, f: FormData): Promise<Etat> {
  return administrer(p, async () => {
    const d = await revoquer(String(f.get("droit") ?? ""), String(f.get("motif") ?? "").trim().slice(0, 300));
    return `Licence ${d.reference} révoquée. L'ordinateur l'apprendra à sa prochaine connexion.`;
  });
}
