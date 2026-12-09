import { chaine, chaines, mois } from "../ai/json";

/** Texte d'un PDF (côté serveur). Les PDF scannés (images) ne contiennent pas de texte. */
export async function texteDuPdf(octets: Uint8Array): Promise<string> {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const tache = getDocument({ data: octets, useSystemFonts: true, isEvalSupported: false });
  const doc = await tache.promise;
  let texte = "";
  for (let i = 1; i <= Math.min(doc.numPages, 5); i++) {
    const contenu = await (await doc.getPage(i)).getTextContent();
    texte += contenu.items
      .map((x) => ("str" in x ? x.str + (x.hasEOL ? "\n" : " ") : ""))
      .join("") + "\n";
  }
  await tache.destroy();
  return texte.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

/** E-mail et téléphone lus directement dans le texte : ils ne sont jamais envoyés à l'IA. */
export function contactsDuTexte(texte: string) {
  const email = texte.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0] ?? "";
  const tel = texte.match(/(?:\+|00)224[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}|\b6\d{2}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}\b/)?.[0] ?? "";
  const telephone = tel
    ? `+224 ${tel.replace(/^(\+|00)224/, "").replace(/\D/g, "").replace(/^(\d{3})(\d{2})(\d{2})(\d{2})$/, "$1 $2 $3 $4")}`
    : "";
  return { email, telephone };
}

/** Remplace le prénom et le nom du candidat par [CANDIDAT] avant l'envoi à l'IA. */
export function masquerNoms(texte: string, ...noms: string[]): string {
  let t = texte;
  for (const n of noms.flatMap((x) => x.split(/\s+/)).filter((x) => x.length >= 2)) {
    const echappe = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    t = t.replace(new RegExp(`(?<![\\p{L}])${echappe}(?![\\p{L}])`, "giu"), "[CANDIDAT]");
  }
  return t;
}

const liste = (v: unknown, n: number) => (Array.isArray(v) ? v.slice(0, n).filter((x) => x && typeof x === "object") : []) as Record<string, unknown>[];

/** Valide la réponse de l'IA et la met au format du dossier. */
export function normaliserImport(o: Record<string, unknown>) {
  return {
    poste: chaine(o.poste, 150),
    adresse: chaine(o.adresse, 160),
    mobilite: chaine(o.mobilite, 160),
    profil: chaine(o.profil, 1500),
    competences: chaines(o.competences, 12),
    complements: chaines(o.complements, 10),
    langues: liste(o.langues, 8)
      .map((l) => ({ langue: chaine(l.langue, 40), niveau: chaine(l.niveau, 40) }))
      .filter((l) => l.langue),
    experiences: liste(o.experiences, 10)
      .map((e) => ({
        titre: chaine(e.titre, 150),
        entreprise: chaine(e.entreprise, 150),
        dateDebut: mois(e.dateDebut),
        dateFin: mois(e.dateFin),
        description: chaine(e.description, 1500),
      }))
      .filter((e) => e.titre),
    formations: liste(o.formations, 8)
      .map((f) => ({
        diplome: chaine(f.diplome, 150),
        etablissement: chaine(f.etablissement, 150),
        dateDebut: mois(f.dateDebut),
        dateFin: mois(f.dateFin),
        description: chaine(f.description, 300),
      }))
      .filter((f) => f.diplome),
  };
}
