// Cœur de la fonction « activer » (cahier, section 8). Indépendant de Deno : les accès à la base et aux
// secrets arrivent par `Deps`. LCPI n'envoie que trois éléments : la clé, le code machine, la version.
import { empreinteCle, empreinteIp, normaliserCle, sha256Hex } from "./cles.ts";
import { construireLicence, type Certificat, type ResultatActivation, type Tarifs } from "./licence.ts";

export type Deps = {
  rpc: (nom: string, params: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
  hmacSecret: string;
  emetteur: { keyId: string; cle: CryptoKey };
  certificat: Certificat;
  tarifs: Tarifs;
  maintenant?: () => Date;
};
export type Reponse = { status: number; body: Record<string, unknown> };

const CHAMPS = ["cle", "code_machine", "version"];
const CODE_MACHINE = /^[0-9a-f]{32}$/;
const VERSION = /^\d{1,4}\.\d{1,4}\.\d{1,4}(?:[-+][0-9A-Za-z.\-]{1,20})?$/;

export async function traiterActivation(corps: unknown, ip: string, d: Deps): Promise<Reponse> {
  // Format : refus local, sans toucher à la base. Tout champ en plus est refusé (A1-6).
  if (corps === null || typeof corps !== "object" || Array.isArray(corps)) return { status: 400, body: { erreur: "format" } };
  const c = corps as Record<string, unknown>;
  if (Object.keys(c).some((k) => !CHAMPS.includes(k)) || CHAMPS.some((k) => typeof c[k] !== "string")) return { status: 400, body: { erreur: "format" } };
  const cle = normaliserCle(c.cle);
  const machine = (c.code_machine as string).toLowerCase();
  const version = c.version as string;
  if (!cle || !CODE_MACHINE.test(machine) || !VERSION.test(version)) return { status: 400, body: { erreur: "format" } };

  try {
    const { data, error } = await d.rpc("activer_cle", {
      p_empreinte: await empreinteCle(d.hmacSecret, cle),
      p_machine: await sha256Hex(machine),
      p_version: version,
      p_ip: await empreinteIp(d.hmacSecret, ip),
      p_cert_expire: new Date(d.certificat.valide_au * 1000).toISOString(),
    });
    if (error) throw new Error(error.message);
    const r = data as Record<string, unknown> & { etat: string };
    switch (r.etat) {
      case "ok": {
        const licence = await construireLicence(r as unknown as ResultatActivation, machine, d.tarifs, d.emetteur);
        return { status: 200, body: { droit: licence, certificat: d.certificat } };
      }
      case "inconnue": return { status: 404, body: { erreur: "inconnue" } };
      case "autre_poste": return { status: 409, body: { etat: "autre_poste", demande: r.demande } };
      case "expiree": return { status: 410, body: { erreur: "expiree" } };
      case "abonnement_termine": return { status: 402, body: { erreur: "abonnement_termine" } };
      case "trop_d_essais": return { status: 429, body: { erreur: "trop_d_essais", reessayer_apres: r.reessayer_apres } };
    }
    throw new Error("etat_inattendu");
  } catch {
    // Aucun détail interne vers LCPI.
    return { status: 500, body: { erreur: "serveur" } };
  }
}
