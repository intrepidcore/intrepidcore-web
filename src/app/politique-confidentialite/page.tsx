import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout } from "@/components/site/LegalLayout";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Les données que ce site traite, pourquoi, combien de temps, et vos droits.",
  alternates: { canonical: "/politique-confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <LegalLayout
      titre="Politique de confidentialité"
      chapo="Ce site n'a ni outil de mesure d'audience, ni traceur publicitaire. Il contient un seul formulaire, celui des partenariats. Voici précisément ce qui est traité."
      majLe="30 décembre 2026"
      aValider={[
        "Durée maximale de conservation des propositions de partenariat, à fixer.",
        "Adresse électronique à laquelle exercer vos droits, à publier dès sa création.",
        "Formalités éventuelles auprès de l'autorité togolaise de protection des données, à confirmer avec notre conseil.",
      ]}
      sections={[
        {
          id: "responsable",
          titre: "Responsable du traitement",
          contenu: (
            <p>
              Les porteurs du projet IntrepidCore, à Lomé, au Togo, représentés par Serge TABE DJATO. Tant que la société IntrepidCore n&apos;est
              pas immatriculée, les porteurs du projet s&apos;engagent en leur nom.
            </p>
          ),
        },
        {
          id: "donnees",
          titre: "Données traitées par ce site",
          contenu: (
            <>
              <p>
                <strong>Journaux techniques de l&apos;hébergeur.</strong> Comme tout serveur web, l&apos;infrastructure de Vercel, notre hébergeur,
                reçoit l&apos;adresse IP, la page demandée, la date et le navigateur de chaque visiteur, pour acheminer les pages et protéger le
                service.
              </p>
              <p>
                <strong>Propositions de partenariat.</strong> Seulement ce que vous écrivez dans le formulaire, décrit plus bas.
              </p>
              <p>
                <strong>Aucune autre donnée.</strong> Le site n&apos;installe aucun outil de mesure d&apos;audience et ne charge aucune ressource
                tierce : polices et images sont servies depuis ce site.
              </p>
            </>
          ),
        },
        {
          id: "partenariat",
          titre: "Propositions de partenariat",
          contenu: (
            <>
              <p>
                Le formulaire de la page{" "}
                <Link href="/partenaires/devenir-partenaire">Devenir partenaire</Link> enregistre votre nom, votre prénom, votre organisation, votre
                fonction, votre adresse électronique, le site de l&apos;organisation si vous l&apos;indiquez, et le texte de votre proposition, avec la
                date de votre accord.
              </p>
              <p>
                Ces informations servent à étudier la proposition et à vous répondre. Elles reposent sur votre accord, que vous pouvez retirer à tout
                moment. Seules les personnes d&apos;IntrepidCore chargées des partenariats y ont accès. Elles ne sont ni vendues, ni publiées, ni
                transmises à un tiers sans votre accord.
              </p>
              <p>
                Elles sont conservées dans une base de données privée chez Cloudflare, située dans l&apos;Union européenne. Pour limiter les envois abusifs, une empreinte de
                votre adresse IP est gardée en mémoire au plus une heure ; elle n&apos;est jamais enregistrée avec votre proposition.
              </p>
              <p>Pour corriger ou supprimer une proposition, citez la référence reçue à l&apos;envoi.</p>
            </>
          ),
        },
        {
          id: "compte",
          titre: "Compte IntrepidCore et activation de LCPI",
          contenu: (
            <>
              <p>
                <strong>Le compte</strong> garde votre nom, votre adresse électronique et votre licence. Le mot de passe n&apos;est jamais enregistré :
                nous n&apos;en gardons qu&apos;une empreinte. Si vous choisissez Google, nous recevons votre nom, votre adresse et un identifiant, rien
                d&apos;autre.
              </p>
              <p>
                <strong>LCPI</strong> envoie, seulement quand vous l&apos;activez ou le connectez : votre code d&apos;activation, une empreinte de
                l&apos;ordinateur, son nom et la version du logiciel. Vos projets et vos calculs ne quittent jamais votre poste.
              </p>
              <p>
                Ces données servent à ouvrir votre licence et à vous laisser changer d&apos;ordinateur. Elles sont conservées dans une base privée chez
                Cloudflare, dans l&apos;Union européenne. Les courriels partent par Resend. Elles ne sont ni vendues, ni publiées.
              </p>
              <p>
                Depuis votre compte, vous téléchargez vos données ou vous supprimez tout, à tout moment. Pour garder votre session ouverte, le site
                dépose deux cookies nécessaires, effacés à la déconnexion.
              </p>
            </>
          ),
        },
        {
          id: "beta",
          titre: "Candidatures à la bêta de LCPI",
          contenu: (
            <p>
              Les candidatures se déposent sur{" "}
              <a href={EXTERNAL.beta} target="_blank" rel="noopener noreferrer">
                le site de la bêta
              </a>
              , qui a ses propres conditions. Aucune donnée de candidature ne transite par ce site.
            </p>
          ),
        },
        {
          id: "duree",
          titre: "Durées de conservation",
          contenu: (
            <>
              <p>Les journaux techniques sont conservés par l&apos;hébergeur selon sa propre politique ; IntrepidCore ne les exporte pas.</p>
              <p>
                Une proposition de partenariat est conservée le temps de son étude et, si elle aboutit, le temps de la collaboration. Elle est
                supprimée plus tôt si vous le demandez.
              </p>
            </>
          ),
        },
        {
          id: "droits",
          titre: "Vos droits",
          contenu: (
            <>
              <p>
                La loi togolaise n° 2019-014 du 29 octobre 2019 relative à la protection des données à caractère personnel vous donne un droit
                d&apos;accès, de rectification, d&apos;opposition et d&apos;effacement, et le droit de saisir l&apos;autorité de protection des
                données qu&apos;elle institue.
              </p>
              <p>
                Pour les exercer auprès de nous, utilisez les canaux de la page <Link href="/contact">Contact</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
