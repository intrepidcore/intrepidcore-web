import { exporter } from "@/lib/compte/comptes.mjs";
import { compteCourant } from "@/lib/compte/session";

/** Copie des données du compte, à la demande de la personne. */
export async function GET() {
  const compte = await compteCourant();
  if (!compte) return new Response("Connectez-vous d'abord.", { status: 403 });
  return new Response(JSON.stringify(await exporter(compte.id), null, 2), {
    headers: { "content-type": "application/json; charset=utf-8", "content-disposition": 'attachment; filename="mon-compte-intrepidcore.json"', "cache-control": "no-store" },
  });
}
