import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata: Metadata = {
  title: "Politique de confidentialité | intrepidcore",
};

export default function PolitiqueConfidentialitePage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      sections={[
        "Responsable du traitement",
        "Données collectées",
        "Finalités du traitement",
        "Durées de conservation",
        "Vos droits",
        "Contact",
      ]}
    />
  );
}
