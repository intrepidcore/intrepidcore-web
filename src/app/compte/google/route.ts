import type { NextRequest } from "next/server";
import { Refus } from "@/lib/compte/base.mjs";
import { preparer } from "@/lib/compte/google.mjs";
import { adresse, poserTemoin, suiteSure } from "@/lib/compte/session";
import { partir, TEMOIN_GOOGLE } from "./passage";

/** Départ vers Google. Le passage est gardé dix minutes dans un témoin illisible par la page. */
export async function GET(requete: NextRequest) {
  const args = requete.nextUrl.searchParams;
  const suite = suiteSure(args.get("suite"));
  try {
    const { passage, adresse: chez } = preparer(adresse("/compte/google/retour"));
    await poserTemoin(TEMOIN_GOOGLE, Buffer.from(JSON.stringify({ ...passage, suite, relier: args.get("relier") === "1" })).toString("base64url"), 600);
    return partir(chez);
  } catch (e) {
    if (e instanceof Refus) return partir(adresse(`/compte/connexion?erreur=${e.code}`));
    throw e;
  }
}
