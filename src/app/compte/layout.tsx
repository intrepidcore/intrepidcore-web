import type { Metadata } from "next";

// Pages personnelles : jamais dans un moteur de recherche, jamais d'adresse transmise à un autre site.
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer", alternates: { canonical: null } };

export default function CadreCompte({ children }: { children: React.ReactNode }) {
  return children;
}
