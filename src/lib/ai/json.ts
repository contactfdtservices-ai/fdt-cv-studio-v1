/** Lit un objet JSON dans une réponse d'IA (retire la réflexion <think>, les balises ```json et le texte autour). */
export function lireJson(texte: string): Record<string, unknown> | null {
  const sans = texte.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/```(?:json)?/gi, "");
  const debut = sans.indexOf("{");
  const fin = sans.lastIndexOf("}");
  if (debut < 0 || fin <= debut) return null;
  try {
    const v = JSON.parse(sans.slice(debut, fin + 1));
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const chaine = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const chaines = (v: unknown, n: number, max = 120) =>
  Array.isArray(v) ? v.map((x) => chaine(x, max)).filter(Boolean).slice(0, n) : [];
/** AAAA-MM seulement (format des champs « mois » du formulaire), sinon vide. */
export const mois = (v: unknown) => {
  const s = chaine(v, 10);
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(s) ? s : "";
};
