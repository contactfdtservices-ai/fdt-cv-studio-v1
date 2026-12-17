// Icône FDT (même dessin que public/logo-fdt-mark.svg), générée par next/og.
// maskable = true : fond plein et barres réduites à 80 %, pour les icônes rondes d'Android.

type Props = { px: number; maskable?: boolean };

export default function IconeFdt({ px, maskable = false }: Props) {
  const s = maskable ? 0.8 : 1;
  const o = maskable ? 6.4 : 0;
  const barre = (x: number, y: number, w: number, h: number, rx: number, fill: string, opacity?: number) => (
    <rect
      x={x * s + o}
      y={y * s + o}
      width={w * s}
      height={h * s}
      rx={rx * s}
      fill={fill}
      opacity={opacity}
    />
  );

  return (
    <svg width={px} height={px} viewBox="0 0 64 64">
      <rect x={0} y={0} width={64} height={64} rx={maskable ? 0 : 15} fill="#172a25" />
      {barre(14, 30, 9, 18, 3, "#d7e8d9")}
      {barre(27.5, 21, 9, 27, 3, "#8fc2a0")}
      {barre(41, 11, 9, 37, 3, "#e0b84c")}
      {barre(12, 52, 40, 3, 1.5, "#e0b84c", 0.55)}
    </svg>
  );
}
