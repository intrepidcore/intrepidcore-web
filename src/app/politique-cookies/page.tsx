import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";

export const metadata: Metadata = {
  title: "Politique de cookies | intrepidcore",
};

export default function PolitiqueCookiesPage() {
  return (
    <LegalPage
      title="Politique de cookies"
      sections={[
        "Cookies utilisés",
        "Finalités",
        "Gestion des préférences",
        "Durées de conservation",
      ]}
    />
  );
}
