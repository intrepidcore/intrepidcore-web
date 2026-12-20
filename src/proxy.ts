import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { configSupabase } from "@/lib/supabase/env";

/** Rafraîchit la session Supabase sur les pages du compte. Aucune autre page n'est concernée. */
export async function proxy(request: NextRequest) {
  const cfg = configSupabase();
  let response = NextResponse.next({ request });
  if (!cfg) return response;
  const supabase = createServerClient(cfg.url, cfg.anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (liste) => {
        liste.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        liste.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = { matcher: ["/compte/:path*"] };
