import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata: Metadata = {
  title: "Mentions légales | intrepidcore",
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      title="Mentions légales"
      sections={[
        "Éditeur du site",
        "Direction de la publication",
        "Hébergement",
        "Contact",
      ]}
    />
  );
}
