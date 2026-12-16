import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Les données vivent en mémoire et changent à chaque action :
  // chaque page est calculée à la demande, sans préparation ni cache.
  cacheComponents: false,
  devIndicators: false,
  // Branche Tailwind (les styles) sur l'outil de compilation de Next.js
  turbopack: {
    rules: {
      "*.css": {
        loaders: [{ loader: "@tailwindcss/turbopack", options: { base: __dirname } }],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
