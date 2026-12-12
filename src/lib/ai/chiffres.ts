/** Garde-fou « zéro invention » : un chiffre proposé par l'IA doit exister dans le texte du client. */
const NOMBRE = /\d+(?:[.,]\d+)?/g;

export function nombresDe(texte: string): Set<string> {
  return new Set((texte.match(NOMBRE) ?? []).map((n) => n.replace(",", ".")));
}

/** Années d'expérience entre la plus ancienne date de début et la plus récente date de fin (ou aujourd'hui). */
export function anneesExperience(experiences: { dateDebut?: unknown; dateFin?: unknown }[], maintenant = new Date()): number {
  const mois = (v: unknown) => {
    const m = typeof v === "string" ? v.match(/^(\d{4})-(\d{2})/) : null;
    return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
  };
  const debuts = experiences.map((e) => mois(e.dateDebut)).filter((x): x is number => x !== null);
  if (debuts.length === 0) return 0;
  const fins = experiences.map((e) => mois(e.dateFin) ?? maintenant.getFullYear() * 12 + maintenant.getMonth());
  return Math.floor((Math.max(...fins) - Math.min(...debuts)) / 12);
}

/** Vrai si chaque nombre de `proposition` figure dans `connus`. */
export function chiffresVerifies(proposition: string, connus: Set<string>): boolean {
  return [...nombresDe(proposition)].every((n) => connus.has(n));
}
