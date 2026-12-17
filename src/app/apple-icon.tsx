import { ImageResponse } from "next/og";
import IconeFdt from "../lib/icone-fdt";

// Next.js ajoute automatiquement <link rel="apple-touch-icon"> pour ce fichier.
// Fond plein : iOS affiche en noir les coins transparents.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function IconeIphone() {
  return new ImageResponse(<IconeFdt px={180} maskable />, size);
}
