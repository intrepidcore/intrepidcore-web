import type { Metadata } from "next";

// Pages du compte : jamais indexées.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CompteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
