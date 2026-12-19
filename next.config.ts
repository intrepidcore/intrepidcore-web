import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.136"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      // Images et vidéo de la séquence Structure : gardées un mois par le navigateur. Les remplacer demande un nouveau dossier.
      { source: "/lcpi/structure/sequence/:chemin*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
  async redirects() {
    return [
      // Pages retirées : on renvoie vers la page qui porte désormais le sujet.
      { source: "/produits/atlas", destination: "/", permanent: true },
      { source: "/produits/igniscore", destination: "/en-developpement#igniscore", permanent: true },
      { source: "/a-propos", destination: "/entreprise", permanent: true },
      // Ancien nom de l'espace de formation, déjà partagé en prévisualisation.
      { source: "/university", destination: "/academy", permanent: true },
      { source: "/university/:slug", destination: "/academy/:slug", permanent: true },
      { source: "/lcpi", destination: "/produits/lcpi", permanent: true },
      { source: "/ices", destination: "/produits/ices", permanent: true },
    ];
  },
};

export default nextConfig;
