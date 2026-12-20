// Edge Function « activer » : appelée par LCPI (seule étape en ligne). Aucune authentification de l'utilisateur :
// la clé d'activation fait foi. Déployée avec verify_jwt = false (voir supabase/config.toml).
import { createClient } from "@supabase/supabase-js";
import { traiterActivation } from "../_shared/activer.ts";
import { importerClePrivee } from "../_shared/licence.ts";
import tarifs from "../_shared/tarifs.gen.json" with { type: "json" };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { erreur: "methode" });
  const texte = await req.text();
  if (texte.length > 2048) return json(400, { erreur: "format" });
  let corps: unknown;
  try { corps = JSON.parse(texte); } catch { return json(400, { erreur: "format" }); }

  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnue";
  const r = await traiterActivation(corps, ip, {
    rpc: (nom, params) => client.rpc(nom, params) as never,
    hmacSecret: Deno.env.get("CLE_HMAC_SECRET")!,
    emetteur: { keyId: Deno.env.get("EMISSION_KEY_ID")!, cle: await importerClePrivee(Deno.env.get("EMISSION_PRIVATE_KEY")!) },
    certificat: JSON.parse(Deno.env.get("EMISSION_CERTIFICAT")!),
    tarifs: tarifs as never,
  });
  return json(r.status, r.body);
});
