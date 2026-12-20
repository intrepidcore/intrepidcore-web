import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { configSupabase } from "./env";

/** Client Supabase côté serveur du site, avec la clé publique seulement (les règles d'accès s'appliquent). */
export async function supabaseServeur() {
  // cookies() d'abord : les pages qui appellent ce client restent toujours rendues à la demande,
  // même sans configuration (sinon Next les figerait au build avec la redirection de l'état « non connecté »).
  const jar = await cookies();
  const cfg = configSupabase();
  if (!cfg) return null;
  return createServerClient(cfg.url, cfg.anon, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (liste) => {
        try {
          liste.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Appel depuis un composant serveur : le proxy rafraîchit la session.
        }
      },
    },
  });
}
