import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { Refus } from "@/lib/compte/base.mjs";
import { parGoogle, relierGoogle } from "@/lib/compte/comptes.mjs";
import { identifier } from "@/lib/compte/google.mjs";
import { adresse, compteCourant, entrer, suiteSure } from "@/lib/compte/session";
import { partir, TEMOIN_GOOGLE } from "../passage";

const egal = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function GET(requete: NextRequest) {
  const args = requete.nextUrl.searchParams;
  const temoins = await cookies();
  let passage: { etat: string; nonce: string; preuve: string; suite: string; relier: boolean } | undefined;
  try {
    passage = JSON.parse(Buffer.from(temoins.get(TEMOIN_GOOGLE)?.value ?? "", "base64url").toString("utf8"));
  } catch {
    passage = undefined;
  }
  temoins.delete(TEMOIN_GOOGLE);
  const refuser = (code: string) => partir(adresse(`${passage?.relier ? "/compte" : "/compte/connexion"}?erreur=${code}`));
  if (args.get("error") === "access_denied") return refuser("google_annule");
  if (!passage || !egal(args.get("state") ?? "", String(passage.etat))) return refuser("google_echec");
  try {
    const personne = await identifier(args.get("code") ?? "", passage, adresse("/compte/google/retour"));
    if (passage.relier) {
      const compte = await compteCourant();
      if (!compte) return refuser("google_echec");
      await relierGoogle(compte.id, personne.sub);
      return partir(adresse("/compte?fait=google"));
    }
    const { compte } = await parGoogle(personne);
    await entrer(compte.id);
    return partir(adresse(suiteSure(passage.suite)));
  } catch (e) {
    if (e instanceof Refus) return refuser(e.code);
    console.error("[comptes] google :", e instanceof Error ? e.message : "erreur inconnue");
    return refuser("google_echec");
  }
}
