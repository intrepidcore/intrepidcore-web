import type { Metadata } from "next";
import Link from "next/link";
import { changerNom, demanderAdresse, demanderMot, fermerAutres, libererPoste, oterGoogle, prendreFichier, quitter, recevoirCode, supprimerCompte } from "@/app/compte/actions";
import { Annonce } from "@/components/compte/Annonce";
import { BoutonGoogle, Ligne, Rubrique } from "@/components/compte/Cadre";
import { Formulaire, type Champ } from "@/components/compte/Formulaire";
import { googlePret } from "@/lib/compte/google.mjs";
import { A_VIE, PALIERS } from "@/lib/compte/licence.mjs";
import { droitsDe } from "@/lib/compte/postes.mjs";
import { estAdmin, exigerCompte } from "@/lib/compte/session";

export const metadata: Metadata = { title: "Mon compte" };

const jour = (s: number | string) => new Date(Number(s) * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const echeance = (fin: number | string) => (Number(fin) >= A_VIE ? "à vie" : `jusqu'au ${jour(fin)}`);
const MOT: Champ = { nom: "mot_de_passe", libelle: "Votre mot de passe", type: "password", auto: "current-password" };

export default async function MonCompte({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { erreur, fait } = await searchParams;
  const c = await exigerCompte();
  const { droits, postes } = await droitsDe(c.id);
  // La page est rendue à chaque visite : l'heure du serveur dit ce qui est en vigueur.
  // eslint-disable-next-line react-hooks/purity
  const maintenant = Date.now() / 1000;
  const enCours = droits.filter((d) => !Number(d.revoque_le) && Number(d.fin) > maintenant);
  const passes = droits.filter((d) => !enCours.includes(d));
  const premier = enCours[0];
  const parMot: Champ[] = c.mot_de_passe ? [MOT] : [];

  return (
    <>
      <section className="on-night bg-night pb-14 pt-[calc(var(--header-h)+3rem)] text-night-ink md:pb-20 md:pt-[calc(var(--header-h)+5rem)]">
        <div className="shell grid-12 items-end gap-y-10">
          <div className="col-span-12 lg:col-span-7">
            <p className="text-small text-night-ink-2">Mon compte</p>
            <h1 className="mt-3 text-h1 font-light tracking-[-0.025em] text-balance">{c.nom}</h1>
            <p className="mt-4 text-body text-night-ink-2">{c.courriel}</p>
          </div>
          <dl className="col-span-12 grid grid-cols-2 gap-px bg-night-line lg:col-span-4 lg:col-start-9">
            {[
              ["Licence", premier ? PALIERS[premier.palier] : "Starter, gratuit"],
              ["Échéance", premier ? echeance(premier.fin) : "aucune"],
            ].map(([k, v]) => (
              <div key={k} className="bg-night py-1 pr-5 [&+div]:pl-5">
                <dt className="text-caption text-night-ink-2">{k}</dt>
                <dd className="mt-1 text-h4 font-light">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="shell pt-8">
        <Annonce erreur={erreur} fait={fait} />
        {estAdmin(c) ? (
          <p className="text-small"><Link href="/compte/administration" className="link-trace text-cyan-ink">Administration des comptes et des licences</Link></p>
        ) : null}
      </div>

      <Rubrique id="licence" titre="Ma licence" texte={enCours.length ? undefined : "Le palier Starter n'a pas de date de fin. Il limite seulement la taille des modèles que vous créez."}>
        {enCours.length ? (
          <ul>
            {enCours.map((d) => (
              <Ligne
                key={d.id}
                titre={`${PALIERS[d.palier]}, ${echeance(d.fin)}`}
                valeur={Number(d.debut) > maintenant ? `Commence le ${jour(d.debut)}` : d.postes.length ? `Active sur ${(d.postes as { nom: string }[]).map((p) => p.nom).join(", ")}` : `${Number(d.places) > 1 ? `${d.places} ordinateurs` : "Un ordinateur"} à relier`}
                geste="Recevoir un nouveau code"
              >
                <p className="mb-5 max-w-[56ch] text-small text-ink-2">Le code part à {c.courriel} et remplace le précédent. Si votre ordinateur a Internet, « Se connecter » dans LCPI suffit, sans code.</p>
                <Formulaire action={recevoirCode} seul cache={{ droit: d.id }} bouton="Envoyer un nouveau code" ton="trait" />
              </Ligne>
            ))}
          </ul>
        ) : (
          <dl className="grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
            {[["Eau potable", "50 nœuds"], ["Structure", "100 barres"], ["Assainissement", "15 sous-bassins"]].map(([k, v]) => (
              <div key={k} className="bg-paper py-4 pr-4 sm:[&+div]:pl-4">
                <dt className="text-caption text-ink-3">{k}</dt>
                <dd className="mt-1 text-h4 font-light">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {passes.length ? (
          <ul className="mt-8">
            {passes.map((d) => (
              <Ligne key={d.id} titre={<span className="text-ink-3">{PALIERS[d.palier]}</span>} valeur={Number(d.revoque_le) ? `Révoquée le ${jour(d.revoque_le)}` : `Terminée le ${jour(d.fin)}`} />
            ))}
          </ul>
        ) : null}
      </Rubrique>

      <Rubrique id="ordinateurs" titre="Mes ordinateurs" texte="Pour changer d'ordinateur, libérez l'ancien, puis connectez LCPI sur le nouveau.">
        {postes.length ? (
          <ul>
            {postes.map((p) => (
              <Ligne key={p.id} titre={p.nom} valeur={`${p.version ? `LCPI ${p.version}, ` : ""}vu le ${jour(p.vu_le)}${p.droit ? "" : ", palier gratuit"}`} geste="Libérer">
                <p className="mb-5 max-w-[56ch] text-small text-ink-2">LCPI y reviendra au palier gratuit à sa prochaine connexion. Les projets de cet ordinateur ne bougent pas. Vous pouvez libérer trois ordinateurs par période de trente jours.</p>
                <Formulaire action={libererPoste} cache={{ poste: p.id }} bouton={`Libérer « ${p.nom} »`} ton="danger" />
              </Ligne>
            ))}
          </ul>
        ) : (
          <p className="max-w-[56ch] text-body text-ink-2">Aucun ordinateur relié. Dans LCPI, cliquez sur le palier en bas de la fenêtre, puis sur « Se connecter ».</p>
        )}
      </Rubrique>

      {enCours.length ? (
        <Rubrique id="sans-internet" titre="Sans Internet" texte="Pour un ordinateur qui ne se connecte jamais, prenez ici un fichier de licence et importez-le dans LCPI.">
          {enCours.map((d) => (
            <Formulaire
              key={d.id}
              action={prendreFichier}
              cache={{ droit: d.id }}
              champs={[
                { nom: "machine", libelle: "Code de cet ordinateur", exemple: "PC-XXXXX-XXXXX-XXXXX", capitales: true, auto: "off", aide: "LCPI l'affiche dans le panneau Licence, sous « Sans Internet »." },
                { nom: "nom", libelle: "Nom de l'ordinateur", facultatif: true, auto: "off" },
              ]}
              bouton="Prendre le fichier de licence"
              className="mb-10 max-w-[32rem] last:mb-0"
            />
          ))}
        </Rubrique>
      ) : null}

      <Rubrique id="acces" titre="Accès et sécurité">
        <ul>
          <Ligne titre="Nom" valeur={c.nom} geste="Modifier">
            <Formulaire action={changerNom} champs={[{ nom: "nom", libelle: "Nom et prénom", valeur: c.nom, auto: "name" }]} bouton="Enregistrer" className="max-w-[32rem]" />
          </Ligne>
          <Ligne titre="Adresse électronique" valeur={c.courriel} geste="Modifier">
            <Formulaire action={demanderAdresse} seul champs={[{ nom: "courriel", libelle: "Nouvelle adresse", type: "email", auto: "email" }, ...parMot]} bouton="Recevoir le courriel de confirmation" className="max-w-[32rem]" />
          </Ligne>
          <Ligne titre="Mot de passe" valeur={c.mot_de_passe ? "Défini" : "Aucun : vous vous connectez avec Google"} geste={c.mot_de_passe ? "Changer" : "Choisir"}>
            <Formulaire action={demanderMot} seul bouton="Recevoir le lien par courriel" ton="trait" />
          </Ligne>
          {googlePret() || c.google ? (
            <Ligne titre="Google" valeur={c.google ? "Relié" : "Non relié"} geste={c.google ? "Retirer" : "Relier"}>
              {c.google ? <Formulaire action={oterGoogle} bouton="Retirer Google" ton="trait" /> : <div className="max-w-[20rem]"><BoutonGoogle relier>Relier Google</BoutonGoogle></div>}
            </Ligne>
          ) : null}
          <Ligne titre="Autres navigateurs" valeur="Déconnecte votre compte partout, sauf ici. LCPI reste relié." geste="Déconnecter">
            <Formulaire action={fermerAutres} seul bouton="Déconnecter les autres navigateurs" ton="trait" />
          </Ligne>
        </ul>
        <form action={quitter} className="mt-8">
          <button className="inline-flex h-12 items-center border border-ink px-6 text-small hover:bg-ink hover:text-paper">Se déconnecter</button>
        </form>
      </Rubrique>

      <Rubrique id="donnees" titre="Mes données" texte="Nous ne recevons jamais vos projets ni vos calculs.">
        <ul>
          <Ligne titre={<a href="/compte/donnees" data-hors-routeur className="link-trace text-cyan-ink">Télécharger mes données</a>} valeur="Un fichier avec tout ce que ce compte contient." />
          <Ligne titre="Supprimer mon compte" valeur="Le compte, la licence et la liste des ordinateurs sont effacés." geste="Supprimer">
            <p className="mb-5 max-w-[56ch] text-small text-ink-2">
              Cette suppression ne s&apos;annule pas.{enCours.length ? ` Vous perdez votre licence ${PALIERS[premier.palier]}.` : ""} Vos projets restent sur vos ordinateurs, et LCPI continue de les ouvrir.
            </p>
            <Formulaire action={supprimerCompte} champs={parMot} bouton="Supprimer définitivement mon compte" ton="danger" className="max-w-[32rem]">
              <label className="flex cursor-pointer gap-3 text-small text-ink-2">
                <input type="checkbox" name="accord" value="oui" required className="mt-1 h-4 w-4 accent-[#0e7490]" />
                Je veux supprimer ce compte.
              </label>
            </Formulaire>
          </Ligne>
        </ul>
      </Rubrique>
    </>
  );
}
