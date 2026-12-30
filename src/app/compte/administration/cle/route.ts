import { Refus } from "@/lib/compte/base.mjs";
import { fichierPublic } from "@/lib/compte/coffre.mjs";
import { compteCourant, estAdmin } from "@/lib/compte/session";

/** Partie publique de la clé du serveur, à porter à la cérémonie. */
export async function GET() {
  const compte = await compteCourant();
  if (!compte || !estAdmin(compte)) return new Response("Page introuvable.", { status: 404 });
  try {
    return new Response(JSON.stringify(await fichierPublic(), null, 2), {
      headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="emission-serveur.publique.json"', "cache-control": "no-store" },
    });
  } catch (e) {
    if (e instanceof Refus) return new Response(e.message, { status: 409 });
    throw e;
  }
}
