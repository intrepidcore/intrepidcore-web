import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.136"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      // Pages personnelles : ni cadre étranger, ni adresse transmise, ni copie en cache.
      {
        source: "/compte/:chemin*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; form-action 'self'; base-uri 'none'" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      // Images et vidéo de la séquence Structure : gardées un mois par le navigateur. Les remplacer demande un nouveau dossier.
      { source: "/lcpi/structure/sequence/:chemin*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
  async redirects() {
    return [
      // Ancienne adresse du site : même page, sur le domaine officiel. Les prévisualisations ont un autre nom et ne sont pas touchées.
      { source: "/:chemin*", has: [{ type: "host", value: "intrepidcore-web.vercel.app" }], destination: "https://intrepidcore.net/:chemin*", permanent: true },
      // Pages retirées : on renvoie vers la page qui porte désormais le sujet.
      { source: "/produits/atlas", destination: "/", permanent: true },
      { source: "/produits/igniscore", destination: "/en-developpement#igniscore", permanent: true },
      { source: "/a-propos", destination: "/entreprise", permanent: true },
      // Ancien nom de l'espace de formation, déjà partagé en prévisualisation.
      { source: "/university", destination: "/academy", permanent: true },
      { source: "/university/:slug", destination: "/academy/:slug", permanent: true },
      { source: "/lcpi", destination: "/produits/lcpi", permanent: true },
      { source: "/ices", destination: "/produits/ices", permanent: true },
      // Livre blanc : les liens déjà partagés vers la v4.0 mènent à la version corrigée. La v4.0 reste sur le dépôt public.
      { source: "/whitepapers/ICES-whitepaper-v4.pdf", destination: "/whitepapers/ICES-whitepaper-v4-1.pdf", permanent: false },
    ];
  },
};

export default nextConfig;
