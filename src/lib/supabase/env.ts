/** Côté navigateur et site : seules l'adresse du projet et la clé publique « anon » sont permises. */
export function configSupabase(): { url: string; anon: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anon ? { url, anon } : null;
}
