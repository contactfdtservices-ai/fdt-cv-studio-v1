// Portraits ILLUSTRÉS et fictifs des dossiers de démonstration (aucune vraie personne).
// Lancer à la racine du projet :  node scripts/portraits-demo.mjs
// Écrit public/demo/<prenom.nom>.svg ; le Studio les convertit en photo JPEG pour les CV de test.
import { mkdirSync, writeFileSync } from "node:fs";

// slug, peau, cheveux, coiffure, barbe, lunettes, tenue:couleur, fond
const P = [
  ["mariama.diallo", "#8d5524", "#1b1b1b", "foulard:#b5487a", false, false, "blazer:#2f3e6b", "#e9e4f5"],
  ["ibrahima.samoura", "#6b3e26", "#141414", "court", true, true, "polo:#1d4ed8", "#e3ecfb"],
  ["mina.soumah", "#7a4a2a", "#121212", "chignon", false, false, "chemisier:#be185d", "#f8e6ef"],
  ["mamadou.bah", "#5c3a21", "#111111", "ras", true, false, "costume:#2d2d2d", "#f5ece3"],
  ["sekou.kourouma", "#4a2e1c", "#0e0e0e", "court", false, false, "bleu_travail:#1b2a4a", "#f3ecd9"],
  ["sultan.camara", "#6e4429", "#151515", "court", true, true, "costume:#3b3f58", "#ece9f7"],
  ["alpha.barry", "#7c4b2c", "#101010", "degrade", true, false, "polo:#9b2c3e", "#f6e3e6"],
  ["aissatou.sylla", "#5e3922", "#0f0f0f", "foulard:#1e7a4c", false, true, "gilet_hv:#f2c84b", "#e5f2ea"],
  ["mohamed.cisse", "#4f301d", "#0d0d0d", "ras", false, false, "chemise:#1e4e8c", "#e2edf7"],
  ["hawa.keita", "#6a4025", "#121212", "tresses", false, false, "blouse_soin:#0e7490", "#e1f3f7"],
  ["ousmane.toure", "#5a3620", "#0f0f0f", "court", false, false, "costume:#3b0764", "#efe6f7"],
  ["kadiatou.conde", "#734628", "#141414", "foulard:#c2410c", false, false, "chemisier:#0f766e", "#e3f4f1"],
];

const sombre = (h, k = 0.82) =>
  "#" + [1, 3, 5].map((i) => Math.floor(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");

function svg(peau, ch, style, barbe, lunettes, tenue, fond) {
  const [t, col] = tenue.split(":");
  const o = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">',
    `<defs><radialGradient id="bg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${fond}"/></radialGradient><linearGradient id="vis" x1="0" x2="1"><stop offset="0" stop-color="${peau}"/><stop offset="1" stop-color="${sombre(peau, 0.9)}"/></linearGradient></defs>`,
    '<rect width="400" height="400" fill="url(#bg)"/>',
  ];
  const foulard = style.startsWith("foulard") ? style.split(":")[1] : null;
  if (style === "chignon") o.push(`<circle cx="200" cy="78" r="34" fill="${ch}"/>`);
  if (style === "tresses") for (const x of [142, 150, 250, 258]) o.push(`<rect x="${x - 6}" y="150" width="12" height="120" rx="6" fill="${ch}"/>`);
  if (foulard) o.push(`<path d="M126 190 C110 90 160 52 200 52 C250 52 292 90 274 190 C262 160 140 160 126 190Z" fill="${sombre(foulard, 0.85)}"/>`);
  // Corps et tenue
  o.push(`<path d="M40 400 C46 318 110 282 200 280 C290 282 354 318 360 400Z" fill="${col}"/>`);
  o.push(`<path d="M172 222 L228 222 L232 292 Q200 312 168 292Z" fill="${sombre(peau, 0.86)}"/>`);
  if (t === "costume" || t === "blazer") {
    o.push('<path d="M168 286 L200 350 L232 286 L224 282 L200 320 L176 282Z" fill="#ffffff"/>');
    if (t === "costume") o.push('<path d="M195 300 L205 300 L210 360 L200 372 L190 360Z" fill="#7f1d1d"/>');
    o.push(`<path d="M150 292 L200 360 L170 400 L120 400 Z" fill="${sombre(col, 0.8)}"/><path d="M250 292 L200 360 L230 400 L280 400Z" fill="${sombre(col, 0.8)}"/>`);
  } else if (["chemise", "chemisier", "polo", "bleu_travail"].includes(t)) {
    o.push(`<path d="M166 284 L200 318 L234 284 L246 296 L200 336 L154 296Z" fill="${sombre(col, 0.78)}"/>`);
    if (t === "polo") o.push(`<rect x="195" y="318" width="10" height="34" fill="${sombre(col, 0.7)}"/>`);
  } else if (t === "gilet_hv") {
    o.push('<path d="M40 400 C46 318 110 282 200 280 C290 282 354 318 360 400Z" fill="#2f4858"/>');
    o.push(`<path d="M110 300 L170 288 L190 400 L96 400Z" fill="${col}"/><path d="M290 300 L230 288 L210 400 L304 400Z" fill="${col}"/>`);
    o.push('<path d="M104 350 L188 346 L190 360 L102 364Z" fill="#d9d9d9"/><path d="M296 350 L212 346 L210 360 L298 364Z" fill="#d9d9d9"/>');
  } else if (t === "blouse_soin") {
    o.push(`<path d="M160 284 L200 340 L240 284 L250 292 L200 356 L150 292Z" fill="${sombre(col, 0.8)}"/>`);
  }
  // Tête
  o.push(`<ellipse cx="138" cy="176" rx="11" ry="17" fill="${sombre(peau, 0.92)}"/><ellipse cx="262" cy="176" rx="11" ry="17" fill="${sombre(peau, 0.92)}"/>`);
  o.push('<ellipse cx="200" cy="168" rx="62" ry="78" fill="url(#vis)"/>');
  if (style === "court") o.push(`<path d="M136 160 C132 92 172 82 200 82 C232 82 270 92 264 160 C256 122 236 112 200 112 C164 112 144 122 136 160Z" fill="${ch}"/>`);
  else if (style === "degrade") o.push(`<path d="M138 150 C136 96 170 86 200 86 C232 86 266 96 262 150 C252 120 230 108 200 108 C170 108 148 120 138 150Z" fill="${ch}"/><path d="M138 150 L140 170 L146 140Z" fill="${ch}" opacity=".5"/>`);
  else if (style === "ras") o.push(`<path d="M140 150 C140 100 172 92 200 92 C228 92 260 100 260 150 C250 124 232 114 200 114 C168 114 150 124 140 150Z" fill="${ch}" opacity=".55"/>`);
  else if (style === "chignon" || style === "tresses") o.push(`<path d="M134 176 C126 96 168 84 200 84 C234 84 276 96 266 176 C260 132 240 112 200 112 C160 112 140 132 134 176Z" fill="${ch}"/>`);
  else if (foulard) {
    o.push(`<path d="M132 150 C128 80 172 60 200 60 C232 60 274 80 268 150 C252 112 232 104 200 104 C168 104 148 112 132 150Z" fill="${foulard}"/>`);
    o.push(`<path d="M150 74 C180 96 220 96 252 74" stroke="${sombre(foulard, 0.7)}" stroke-width="5" fill="none"/><circle cx="246" cy="70" r="16" fill="${sombre(foulard, 0.85)}"/>`);
  }
  // Visage
  o.push(`<path d="M166 150 Q180 143 192 150" stroke="${ch}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M208 150 Q220 143 234 150" stroke="${ch}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  for (const x of [179, 221]) o.push(`<ellipse cx="${x}" cy="170" rx="9" ry="6" fill="#fff"/><circle cx="${x}" cy="170" r="4.6" fill="#2a1a10"/><circle cx="${x + 1.5}" cy="168.5" r="1.3" fill="#fff"/>`);
  o.push(`<path d="M200 176 C197 192 192 200 196 204 Q200 207 208 203" stroke="${sombre(peau, 0.7)}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  o.push('<path d="M182 220 Q200 234 218 220" stroke="#5a2b20" stroke-width="4" fill="none" stroke-linecap="round"/>');
  if (barbe) o.push(`<path d="M142 190 C146 238 172 248 200 248 C228 248 254 238 258 190 C252 226 234 236 200 236 C166 236 148 226 142 190Z" fill="${ch}" opacity=".85"/><path d="M182 214 Q200 208 218 214 L218 218 Q200 214 182 218Z" fill="${ch}" opacity=".85"/>`);
  if (lunettes) o.push('<g fill="none" stroke="#222" stroke-width="3.5"><rect x="160" y="156" width="38" height="28" rx="9"/><rect x="202" y="156" width="38" height="28" rx="9"/><path d="M198 168 L202 168 M160 166 L140 162 M240 166 L260 162"/></g>');
  o.push("</svg>");
  return o.join("");
}

mkdirSync("public/demo", { recursive: true });
for (const [slug, ...p] of P) writeFileSync(`public/demo/${slug}.svg`, svg(...p) + "\n");
console.log(`${P.length} portraits écrits dans public/demo/`);
