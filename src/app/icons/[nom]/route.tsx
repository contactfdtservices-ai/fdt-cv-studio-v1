import { ImageResponse } from "next/og";
import IconeFdt from "../../../lib/icone-fdt";

const ICONES: Record<string, { px: number; maskable: boolean }> = {
  "192": { px: 192, maskable: false },
  "512": { px: 512, maskable: false },
  "maskable-512": { px: 512, maskable: true },
  "180": { px: 180, maskable: true },
};

export function generateStaticParams() {
  return Object.keys(ICONES).map((nom) => ({ nom }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ nom: string }> }) {
  const { nom } = await params;
  const icone = ICONES[nom];
  if (!icone) {
    return new Response("Icône introuvable", { status: 404 });
  }
  return new ImageResponse(<IconeFdt px={icone.px} maskable={icone.maskable} />, {
    width: icone.px,
    height: icone.px,
  });
}
