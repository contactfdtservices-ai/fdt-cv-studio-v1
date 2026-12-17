import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FDT CV Studio",
    short_name: "FDT CV",
    description: "Tableau de bord de gestion des dossiers CV — FDT Services",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    lang: "fr",
    background_color: "#f6f7f5",
    theme_color: "#172a25",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png" },
      { src: "/icons/512", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
