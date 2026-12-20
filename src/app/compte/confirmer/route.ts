import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { suivantSur } from "@/lib/compte/redirection";
import { supabaseServeur } from "@/lib/supabase/server";

/**
 * Cible des liens des mails d'Auth. Le lien porte un jeton à usage unique et fonctionne sur un autre appareil
 * que celui de l'inscription (beaucoup de clients ouvrent leur mail sur un téléphone).
 */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const type = p.get("type") as EmailOtpType | null;
  const tokenHash = p.get("token_hash");
  const suivant = suivantSur(p.get("suivant"));
  const supabase = await supabaseServeur();
  if (supabase && type && tokenHash && ["email", "recovery", "email_change", "signup"].includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(suivant, request.url));
  }
  return NextResponse.redirect(new URL("/compte/verifier?lien=invalide", request.url));
}
