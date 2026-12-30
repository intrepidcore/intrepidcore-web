import type { Metadata } from "next";
import { creerCleServeur } from "@/app/compte/administration/actions";
import { Depot, Licences } from "@/components/compte/Administration";
import { Rubrique } from "@/components/compte/Cadre";
import { Formulaire } from "@/components/compte/Formulaire";
import { chiffres, listerDroits } from "@/lib/compte/administration.mjs";
import { LICENCE_BETA } from "@/lib/compte/beta";
import { coffrePret, etatCle } from "@/lib/compte/coffre.mjs";
import { envoiPret, TEXTES } from "@/lib/compte/courriels.mjs";
import { googlePret } from "@/lib/compte/google.mjs";
import { PALIERS } from "@/lib/compte/licence.mjs";
import { exigerAdmin } from "@/lib/compte/session";

export const metadata: Metadata = { title: "Administration des comptes" };
export const maxDuration = 120;

const jour = (s: number | string) => new Date(Number(s) * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function Administration() {
  await exigerAdmin();
  const [n, cle, lignes] = [await chiffres(), await etatCle(), await listerDroits()];
  const apercu = TEXTES.testeur({ nom: "Prénom Nom", code: "XXXX-XXXX-XXXX-XXXX", expire: LICENCE_BETA.debut + 30 * 86_400, fin: LICENCE_BETA.fin, lien: "https://intrepidcore.net/compte/mot-de-passe/…", compte: "https://intrepidcore.net/compte" });
  const etats: [string, string][] = [
    ["Comptes", `${n.comptes}, dont ${n.ouverts} ouverts`],
    ["Licences en vigueur", String(n.licences)],
    ["Ordinateurs reliés", String(n.postes)],
    ["Clé du serveur", cle.etape === "prete" ? `prête jusqu'au ${jour(cle.au!)}` : cle.etape === "a_certifier" ? "attend la cérémonie" : cle.etape === "echue" ? "certificat échu" : "à créer"],
    ["Google", googlePret() ? "ouvert" : "à régler"],
    ["Courriels", envoiPret() ? "prêts" : "à régler"],
  ];
  return (
    <>
      <section className="shell pb-12 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <h1 className="text-h1 font-light tracking-[-0.025em]">Comptes et licences</h1>
        <dl className="mt-10 grid grid-cols-2 gap-px border-y border-line bg-line md:grid-cols-3">
          {etats.map(([k, v]) => (
            <div key={k} className="bg-paper p-4"><dt className="text-caption text-ink-3">{k}</dt><dd className="mt-1 text-body">{v}</dd></div>
          ))}
        </dl>
      </section>

      <Rubrique id="cle" titre="Clé du serveur" texte="Elle signe les licences. La clé racine, hors ligne, la certifie une fois tous les six mois.">
        {!coffrePret() ? (
          <p className="text-body text-ink-2">Le secret du coffre (COMPTES_COFFRE) n&apos;est pas encore posé dans les réglages du site.</p>
        ) : (
          <ol className="space-y-8">
            <li>
              <h3 className="text-h4 font-light">1. Créer la clé</h3>
              {cle.publique ? <p className="mt-2 break-all text-small text-ink-2">{cle.id}<br /><span className="font-mono text-caption">{cle.publique}</span></p> : null}
              {cle.etape === "a_certifier" ? null : <Formulaire action={creerCleServeur} bouton={cle.publique ? "Préparer une nouvelle clé" : "Créer la clé du serveur"} ton={cle.publique ? "trait" : "plein"} className="mt-4" />}
            </li>
            {cle.publique ? (
              <li>
                <h3 className="text-h4 font-light">2. Porter sa partie publique à la cérémonie</h3>
                <a href="/compte/administration/cle" data-hors-routeur className="link-trace mt-2 inline-block text-small text-cyan-ink">Télécharger emission-serveur.publique.json</a>
              </li>
            ) : null}
            {cle.etape === "a_certifier" ? (
              <li>
                <h3 className="mb-3 text-h4 font-light">3. Déposer le certificat</h3>
                <Depot quoi="certificat" bouton="Contrôler et déposer" aide="Le fichier certificat-serveur.json rapporté de la cérémonie. Le serveur vérifie la signature de la clé racine avant de l'accepter." />
              </li>
            ) : null}
          </ol>
        )}
      </Rubrique>

      <Rubrique id="testeurs" titre="Préparer les testeurs" texte={`Crée le compte et la licence de chacun, du ${jour(LICENCE_BETA.debut)} au ${jour(LICENCE_BETA.fin)}. Aucun courriel ne part à cette étape.`}>
        <Depot quoi="testeurs" bouton="Créer les comptes et les licences" aide="Le fichier d'éligibles exporté par le site de la bêta, ou une ligne par personne : BT-001 ; Nom ; adresse." />
      </Rubrique>

      <Rubrique id="licences" titre="Licences" texte={`${lignes.length} licence${lignes.length > 1 ? "s" : ""}. Un nouvel envoi remplace le code précédent.`}>
        {lignes.length ? (
          <Licences
            droits={lignes.map((d) => ({
              id: d.id, reference: d.reference, nom: d.nom, courriel: d.courriel, palier: PALIERS[d.palier], fin: jour(d.fin), ouvert: Number(d.verifie_le) > 0,
              code: d.code_le ? jour(d.code_le) : "", postes: d.postes ?? "", revoque: Number(d.revoque_le) ? d.motif : "",
            }))}
          />
        ) : <p className="text-body text-ink-2">Aucune licence pour le moment.</p>}
        <details className="mt-8 text-small">
          <summary className="cursor-pointer text-cyan-ink">Relire le courriel avant l&apos;envoi</summary>
          <p className="mt-4 font-medium">{apercu.objet}</p>
          <p className="mt-2 whitespace-pre-line border-l border-line pl-4 text-ink-2">{apercu.texte}</p>
        </details>
      </Rubrique>
    </>
  );
}
