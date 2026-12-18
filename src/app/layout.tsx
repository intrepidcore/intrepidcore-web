import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RevealObserver } from "@/components/site/RevealObserver";
import { BootMark } from "@/components/brand/BootMark";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "IntrepidCore, logiciels de calcul pour l'ingénierie civile",
    template: "%s | IntrepidCore",
  },
  description:
    "IntrepidCore conçoit à Lomé LCPI, logiciel de calcul et plateforme d'ingénierie pour l'eau potable, l'assainissement et les structures, et ICES, standard ouvert de preuve de calcul.",
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    images: [{ url: "/og/accueil.png", width: 1200, height: 630, alt: "IntrepidCore" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body className="flex min-h-screen flex-col bg-paper text-ink">
        <BootMark />
        <Header />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer />
        <RevealObserver />
      </body>
    </html>
  );
}
