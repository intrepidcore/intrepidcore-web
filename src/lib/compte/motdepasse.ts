import { createHash } from "node:crypto";

export const MOT_DE_PASSE_MIN = 10;

export function verifierMotDePasse(mdp: string, confirmation: string): string | null {
  if (mdp.length < MOT_DE_PASSE_MIN) return `Le mot de passe doit compter au moins ${MOT_DE_PASSE_MIN} caractères.`;
  if (mdp.length > 72) return "Le mot de passe ne doit pas dépasser 72 caractères.";
  if (mdp !== confirmation) return "Les deux mots de passe ne sont pas identiques.";
  return null;
}

/**
 * Refuse les mots de passe connus comme divulgués (Have I Been Pwned, par plages : seuls les cinq premiers
 * caractères de l'empreinte SHA-1 quittent le serveur). Si le service ne répond pas, on laisse passer :
 * une panne tierce ne doit pas fermer l'inscription. Limite : un appel direct à Supabase Auth avec la clé
 * publique n'est pas filtré par ce contrôle (voir le rapport du jalon A2).
 */
export async function motDePasseDivulgue(mdp: string, fetcher: typeof fetch = fetch): Promise<boolean> {
  const sha = createHash("sha1").update(mdp).digest("hex").toUpperCase();
  try {
    const r = await fetcher(`https://api.pwnedpasswords.com/range/${sha.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(2500),
    });
    if (!r.ok) return false;
    const suffixe = sha.slice(5);
    return (await r.text()).split("\n").some((l) => {
      const [h, n] = l.trim().split(":");
      return h === suffixe && Number(n) > 0;
    });
  } catch {
    return false;
  }
}
