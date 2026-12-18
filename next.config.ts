import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.136"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // Pages retirées : on renvoie vers la page qui porte désormais le sujet.
      { source: "/produits/atlas", destination: "/", permanent: true },
      { source: "/produits/igniscore", destination: "/en-developpement#igniscore", permanent: true },
      { source: "/a-propos", destination: "/entreprise", permanent: true },
      { source: "/lcpi", destination: "/produits/lcpi", permanent: true },
      { source: "/ices", destination: "/produits/ices", permanent: true },
    ];
  },
};

export default nextConfig;
