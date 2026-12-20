// Edge Function « demander-cle-starter » : le client connecté (adresse confirmée) reçoit sa clé Starter par mail.
// Pas de paiement. Une nouvelle demande remplace la clé Starter précédente.
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { emettreCleEtEnvoyer } from "../_shared/emettre.ts";

const json = (status: number, body: unknown, cors: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });

Deno.serve(async (req) => {
  const cors = { "access-control-allow-origin": Deno.env.get("SITE_ORIGIN") ?? "", "access-control-allow-headers": "authorization, apikey, content-type" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json(405, { erreur: "methode" }, cors);
  const jeton = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: u } = await client.auth.getUser(jeton);
  if (!u.user) return json(401, { erreur: "non_connecte" }, cors);
  if (!u.user.email_confirmed_at || !u.user.email) return json(403, { erreur: "adresse_non_confirmee" }, cors);

  const { data: profil } = await client.from("profils").select("prenom").eq("id", u.user.id).single();
  const { data: ancienne } = await client.from("cles").select("id").eq("compte_id", u.user.id).eq("offre", "starter")
    .in("statut", ["envoyee", "active"]).order("cree_le", { ascending: false }).limit(1).maybeSingle();

  const smtp = nodemailer.createTransport({
    host: Deno.env.get("SMTP_HOST"), port: Number(Deno.env.get("SMTP_PORT") ?? 587),
    auth: { user: Deno.env.get("SMTP_USER"), pass: Deno.env.get("SMTP_PASS") },
  });
  const r = await emettreCleEtEnvoyer(
    { compte: { id: u.user.id, email: u.user.email, prenom: profil?.prenom ?? "" }, commandeId: null, offre: "starter", periode: "annuel", finPeriode: null, remplace: ancienne?.id ?? null },
    {
      rpc: (nom, params) => client.rpc(nom, params) as never,
      hmacSecret: Deno.env.get("CLE_HMAC_SECRET")!,
      mailer: { envoyer: async (m) => { await smtp.sendMail({ from: Deno.env.get("SMTP_FROM"), to: m.a, subject: m.sujet, text: m.texte, html: m.html }); } },
    },
  );
  return json(r.status, r.body, cors);
});
