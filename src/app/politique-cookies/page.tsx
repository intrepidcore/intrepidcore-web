import type { Metadata } from "next";
import { LegalLayout } from "@/components/site/LegalLayout";

export const metadata: Metadata = {
  title: "Politique de cookies",
  description: "Ce site ne dépose aucun cookie de suivi. Seuls des cookies nécessaires à votre compte sont déposés, si vous en avez un.",
  alternates: { canonical: "/politique-cookies" },
};

export default function CookiesPage() {
  return (
    <LegalLayout
      titre="Politique de cookies"
      chapo="Ce site ne dépose aucun cookie de suivi, et c'est pourquoi il ne vous demande pas votre consentement."
      majLe="30 décembre 2026"
      sections={[
        {
          id: "cookies",
          titre: "Cookies déposés",
          contenu: (
            <>
              <p>Aucun si vous lisez seulement le site. Il n&apos;utilise ni cookie de mesure d&apos;audience, ni cookie publicitaire, ni cookie de réseau social.</p>
              <p>
                Si vous ouvrez votre compte, un cookie nécessaire garde votre session pendant trente jours au plus ; il s&apos;efface quand vous vous
                déconnectez. Un second, « ic_compte », dit seulement au menu d&apos;afficher « Mon compte » ; il ne contient que le chiffre 1 et s&apos;efface en
                même temps. La connexion avec Google en dépose un dernier, le temps du passage chez Google, dix minutes au plus.
              </p>
            </>
          ),
        },
        {
          id: "stockage",
          titre: "Information gardée dans votre navigateur",
          contenu: (
            <p>
              Une seule valeur technique, « ic-boot-vu », est gardée dans le stockage de session de votre navigateur. Elle évite de rejouer
              l&apos;animation du logo à chaque page. Elle ne contient aucune donnée personnelle, ne quitte jamais votre navigateur et
              s&apos;efface à la fermeture de l&apos;onglet.
            </p>
          ),
        },
        {
          id: "liens",
          titre: "Sites liés",
          contenu: (
            <p>
              Les liens vers Medium, Substack, LinkedIn, GitHub et le site de la bêta ouvrent des sites qui ont leur propre politique de cookies.
            </p>
          ),
        },
        {
          id: "preferences",
          titre: "Gérer vos préférences",
          contenu: (
            <p>
              Vous pouvez vider le stockage de session à tout moment depuis les réglages de votre navigateur. Si vous activez la réduction des
              animations dans votre système, l&apos;animation du logo ne se joue pas du tout.
            </p>
          ),
        },
      ]}
    />
  );
}
