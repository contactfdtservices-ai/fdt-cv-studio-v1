// Moteur de gabarits : {{champ}}, {{.}}, {{#each liste}}…{{/each}}, {{#if champ}}…{{/if}}
// Tout est échappé (HTML). Aucune évaluation de code : pas d'injection possible via les données.
type Noeud =
  | { t: "txt"; v: string }
  | { t: "var"; k: string }
  | { t: "each" | "if"; k: string; enfants: Noeud[] };

const TOKEN = /\{\{#(each|if)\s+(\w+)\}\}|\{\{\/(each|if)\}\}|\{\{(\.|\w+)\}\}/g;

export function analyser(src: string): Noeud[] {
  const racine: Noeud[] = [];
  const pile: { type: string; enfants: Noeud[] }[] = [{ type: "racine", enfants: racine }];
  let dernier = 0;
  for (const m of src.matchAll(TOKEN)) {
    const haut = pile[pile.length - 1];
    if (m.index! > dernier) haut.enfants.push({ t: "txt", v: src.slice(dernier, m.index) });
    dernier = m.index! + m[0].length;
    if (m[1]) {
      const n: Noeud = { t: m[1] as "each" | "if", k: m[2], enfants: [] };
      haut.enfants.push(n);
      pile.push({ type: m[1], enfants: n.enfants });
    } else if (m[3]) {
      if (pile.length < 2 || pile[pile.length - 1].type !== m[3]) throw new Error(`Balise {{/${m[3]}}} inattendue`);
      pile.pop();
    } else {
      haut.enfants.push({ t: "var", k: m[4] });
    }
  }
  if (pile.length !== 1) throw new Error("Balise non fermée dans le gabarit");
  if (dernier < src.length) racine.push({ t: "txt", v: src.slice(dernier) });
  return racine;
}

export function echapper(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Photo : uniquement data:image (png/jpeg/webp) ou https, sans caractère pouvant sortir de url('…'). */
export function photoSure(v: unknown): string {
  if (typeof v !== "string") return "";
  const ok = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) || /^https:\/\/[^\s'"()\\]+$/.test(v);
  return ok ? v : "";
}

type Ctx = unknown[];

function chercher(ctx: Ctx, k: string): unknown {
  for (let i = ctx.length - 1; i >= 0; i--) {
    const c = ctx[i];
    if (k === ".") return typeof c === "object" ? undefined : c;
    if (c && typeof c === "object" && k in (c as object)) return (c as Record<string, unknown>)[k];
  }
  return undefined;
}

function vrai(v: unknown): boolean {
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "string") return v.trim() !== "";
  return Boolean(v);
}

function rendre(noeuds: Noeud[], ctx: Ctx): string {
  let out = "";
  for (const n of noeuds) {
    if (n.t === "txt") out += n.v;
    else if (n.t === "var") {
      const v = chercher(ctx, n.k);
      out += v == null ? "" : echapper(String(v)).replace(/\r?\n/g, "<br>");
    } else if (n.t === "if") {
      if (vrai(chercher(ctx, n.k))) out += rendre(n.enfants, ctx);
    } else {
      const liste = chercher(ctx, n.k);
      if (Array.isArray(liste)) for (const it of liste) out += rendre(n.enfants, [...ctx, it]);
    }
  }
  return out;
}

export function remplir(gabarit: string, donnees: Record<string, unknown>): string {
  const d = { ...donnees, photo: photoSure(donnees.photo) };
  return rendre(analyser(gabarit), [d]);
}
