import type { MetadataRoute } from "next";

// Permet d'ajouter la démo à l'écran d'accueil du téléphone
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Les Sabots Lumineux (démo)",
    short_name: "Sabots",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f0e6",
    theme_color: "#2f5d43",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
