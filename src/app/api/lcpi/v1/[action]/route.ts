import { basePrete, Refus } from "@/lib/compte/base.mjs";
import { activer, deconnecter, demander, suivre, synchroniser } from "@/lib/compte/postes.mjs";
import { adresse, ip } from "@/lib/compte/session";

/**
 * Seule adresse que LCPI interroge. Elle ne reçoit jamais de projet ni de calcul : un code, l'empreinte et le nom
 * de l'ordinateur, la version du logiciel.
 */
export const maxDuration = 30;

type Corps = Record<string, unknown>;
const jeton = (r: Request) => r.headers.get("authorization")?.match(/^Bearer ([\w-]{20,100})$/)?.[1] ?? "";

const ACTIONS: Record<string, (r: Request, c: Corps) => Promise<object>> = {
  activer: async (_, c) => activer(String(c.code ?? ""), c, await ip()),
  connexion: async (_, c) => {
    const d = await demander(c, await ip());
    return { ...d, adresse: adresse(`/compte/connecter/${d.code}`) };
  },
  suivi: (_, c) => suivre(String(c.demande ?? "")),
  synchroniser: (r, c) => synchroniser(jeton(r), c),
  deconnecter: async (r, c) => {
    await deconnecter(jeton(r), c);
    return { etat: "deconnecte" };
  },
};

const repondre = (corps: object, status = 200) => Response.json(corps, { status, headers: { "cache-control": "no-store" } });

export async function POST(requete: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const faire = Object.hasOwn(ACTIONS, action) ? ACTIONS[action] : undefined;
  if (!faire) return repondre({ erreur: "inconnu", message: "Adresse inconnue." }, 404);
  if (!basePrete()) return repondre({ erreur: "service_ferme", message: "Le service de licences n'est pas disponible pour le moment." }, 503);
  try {
    const texte = await requete.text();
    if (texte.length > 4096) throw new Refus("trop_long", "Demande trop longue.", 413);
    let corps: unknown;
    try {
      corps = JSON.parse(texte || "{}");
    } catch {
      throw new Refus("illisible", "Demande illisible.");
    }
    if (!corps || typeof corps !== "object" || Array.isArray(corps)) throw new Refus("illisible", "Demande illisible.");
    return repondre(await faire(requete, corps as Corps));
  } catch (e) {
    if (e instanceof Refus) return repondre({ erreur: e.code, message: e.message }, e.statut);
    console.error("[comptes]", action, e instanceof Error ? e.message : "erreur inconnue");
    return repondre({ erreur: "panne", message: "Le service de licences a rencontré une erreur. Réessayez dans un instant." }, 500);
  }
}
