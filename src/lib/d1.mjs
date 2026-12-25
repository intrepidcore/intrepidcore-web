/** Base Cloudflare D1 des propositions de partenariat, interrogée par son API HTTP. */
const TABLE =
  "CREATE TABLE IF NOT EXISTS propositions(reference TEXT PRIMARY KEY, jour TEXT NOT NULL, contenu TEXT NOT NULL)";

const reglages = () => [process.env.PROPOSITIONS_D1_COMPTE, process.env.PROPOSITIONS_D1_BASE, process.env.PROPOSITIONS_D1_JETON?.trim()];

export const d1Pret = () => reglages().every(Boolean);

/**
 * Exécute une instruction et rend ses lignes. La table se crée au premier besoin.
 * @param {string} sql
 * @param {string[]} [params]
 * @returns {Promise<Record<string, string>[]>}
 */
export async function d1(sql, params = []) {
  const [compte, base, jeton] = reglages();
  /** @param {object} corps */
  const appeler = async (corps) => {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${compte}/d1/database/${base}/query`, {
      method: "POST",
      headers: { authorization: `Bearer ${jeton}`, "content-type": "application/json" },
      body: JSON.stringify(corps),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const reponse = await r.json().catch(() => ({}));
    return { ok: r.ok && reponse.success === true, code: r.status, erreurs: JSON.stringify(reponse.errors ?? []), lignes: reponse.result?.[0]?.results ?? [] };
  };
  let r = await appeler({ sql, params });
  if (!r.ok && r.erreurs.includes("no such table")) {
    await appeler({ sql: TABLE });
    r = await appeler({ sql, params });
  }
  // Le message de D1 ne contient ni le jeton ni le texte de la proposition.
  if (!r.ok) throw new Error(`D1 a refusé la demande (${r.code}) : ${r.erreurs.slice(0, 300)}`);
  return r.lignes;
}
