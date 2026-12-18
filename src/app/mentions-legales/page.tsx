import type { Metadata } from "next";
import Link from "next/link";
import credits from "@/content/credits-photos.json";
import { LegalLayout } from "@/components/site/LegalLayout";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, direction de la publication, hébergement, propriété intellectuelle et crédits du site IntrepidCore.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <LegalLayout
      titre="Mentions légales"
      chapo="Qui édite ce site, qui l'héberge, et à qui appartiennent ses contenus."
      majLe="18 décembre 2026"
      aValider={[
        "Adresse postale de l'éditeur à Lomé.",
        "Adresse électronique de contact institutionnelle, distincte des adresses personnelles.",
        "Forme juridique, numéro d'immatriculation et capital, à ajouter dès l'immatriculation de la société.",
      ]}
      sections={[
        {
          id: "editeur",
          titre: "Éditeur du site",
          contenu: (
            <>
              <p>
                Le site est édité par les porteurs du projet IntrepidCore, à Lomé, au Togo. Tant que la société IntrepidCore n&apos;est pas
                immatriculée, les porteurs du projet s&apos;engagent en leur nom.
              </p>
            </>
          ),
        },
        {
          id: "publication",
          titre: "Direction de la publication",
          contenu: <p>Le directeur de la publication est Serge TABE DJATO, CEO d&apos;IntrepidCore.</p>,
        },
        {
          id: "hebergement",
          titre: "Hébergement",
          contenu: (
            <p>
              Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis (adresse publiée par Vercel dans sa
              politique de confidentialité, consultée le 18 décembre 2026).
            </p>
          ),
        },
        {
          id: "contact",
          titre: "Contact",
          contenu: (
            <p>
              Pour écrire à l&apos;équipe, consultez la page <Link href="/contact">Contact</Link>. Les candidatures à la bêta de LCPI passent par{" "}
              <a href={EXTERNAL.beta} target="_blank" rel="noopener noreferrer">
                le site de la bêta
              </a>
              .
            </p>
          ),
        },
        {
          id: "propriete",
          titre: "Propriété intellectuelle",
          contenu: (
            <>
              <p>
                Les textes, schémas, captures d&apos;écran de LCPI, logos d&apos;IntrepidCore et de ses modules sont la propriété de leurs auteurs
                au sein d&apos;IntrepidCore. Leur reproduction demande une autorisation préalable, sauf courte citation avec mention de la source.
              </p>
              <p>
                Les articles repris dans la rubrique Publications ont d&apos;abord paru sur Medium et sur Substack, sous la signature de Serge TABE
                DJATO ; chaque article renvoie à sa publication d&apos;origine.
              </p>
              <p>
                Le standard ICES, sa spécification et son vérificateur de référence sont publiés sous licence ouverte dans{" "}
                <a href={EXTERNAL.icesRepo} target="_blank" rel="noopener noreferrer">
                  leur dépôt public
                </a>
                .
              </p>
            </>
          ),
        },
        {
          id: "credits",
          titre: "Crédits photographiques",
          contenu: (
            <ul className="space-y-3">
              {credits.map((c) => (
                <li key={c.fichier}>
                  {c.titre.replace(/\.jpg$/i, "")} : {c.auteur},{" "}
                  <a href={c.source} target="_blank" rel="noopener noreferrer">
                    Wikimedia Commons
                  </a>
                  , licence{" "}
                  <a href={c.licence_url} target="_blank" rel="noopener noreferrer">
                    {c.licence}
                  </a>
                  , {c.modification}.
                </li>
              ))}
              <li>
                Image d&apos;ouverture de l&apos;accueil : Milad Fakurian,{" "}
                <a href="https://unsplash.com/photos/PGdW_bHDbpI" target="_blank" rel="noopener noreferrer">
                  Unsplash
                </a>
                , licence{" "}
                <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">
                  Unsplash
                </a>
                , recadrée, floutée et animée.
              </li>
            </ul>
          ),
        },
        {
          id: "police",
          titre: "Typographie",
          contenu: <p>Le site est composé en Geist et Geist Mono, polices diffusées sous licence SIL Open Font License et servies depuis ce site.</p>,
        },
      ]}
    />
  );
}
