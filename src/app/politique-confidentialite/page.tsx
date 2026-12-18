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
      chapo="Ce site ne contient aucun formulaire, aucun outil de mesure d'audience et aucun traceur publicitaire. Voici précisément ce qui est traité."
      majLe="18 décembre 2026"
      aValider={[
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
                <strong>Aucune autre donnée.</strong> Le site ne propose aucun formulaire, n&apos;installe aucun outil de mesure d&apos;audience et ne
                charge aucune ressource tierce : polices et images sont servies depuis ce site.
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
          contenu: <p>Les journaux techniques sont conservés par l&apos;hébergeur selon sa propre politique ; IntrepidCore ne les exporte pas.</p>,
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
