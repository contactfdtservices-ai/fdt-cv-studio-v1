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

export type Import = ReturnType<typeof normaliserImport>;

const cleTexte = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const unionTextes = (a: string[], b: string[]) => {
  const vus = new Set(a.map(cleTexte));
  return [...a, ...b.filter((x) => !vus.has(cleTexte(x)) && vus.add(cleTexte(x)))];
};

/** Fusionne ce qui a été lu dans plusieurs sources (PDF, photos, notes vocales) sans doublons. */
export function fusionnerImports(a: Import, b: Import): Import {
  const exps = [...a.experiences];
  for (const e of b.experiences) {
    const i = exps.findIndex((x) => cleTexte(x.titre) === cleTexte(e.titre) && (!x.entreprise || !e.entreprise || cleTexte(x.entreprise) === cleTexte(e.entreprise)));
    if (i < 0) exps.push(e);
    else {
      const x = exps[i];
      exps[i] = {
        titre: x.titre,
        entreprise: x.entreprise || e.entreprise,
        dateDebut: x.dateDebut || e.dateDebut,
        dateFin: x.dateFin || e.dateFin,
        description: x.description.length >= e.description.length ? x.description : e.description,
      };
    }
  }
  const forms = [...a.formations];
  for (const f of b.formations) if (!forms.some((x) => cleTexte(x.diplome) === cleTexte(f.diplome))) forms.push(f);
  const langues = [...a.langues];
  for (const l of b.langues) {
    const i = langues.findIndex((x) => cleTexte(x.langue) === cleTexte(l.langue));
    if (i < 0) langues.push(l);
    else if (!langues[i].niveau) langues[i] = { ...langues[i], niveau: l.niveau };
  }
  return {
    poste: a.poste || b.poste,
    adresse: a.adresse || b.adresse,
    mobilite: a.mobilite || b.mobilite,
    profil: a.profil || b.profil,
    competences: unionTextes(a.competences, b.competences).slice(0, 12),
    complements: unionTextes(a.complements, b.complements).slice(0, 10),
    langues,
    experiences: exps.slice(0, 10),
    formations: forms.slice(0, 8),
  };
}

/** Questions à envoyer au client pour compléter le dossier (sans IA, donc gratuites et immédiates). */
export function questionsManquantes(d: Import & { telephone?: string }): string[] {
  const q: string[] = [];
  if (!d.poste) q.push("Quel poste recherchez-vous ?");
  if (d.experiences.length === 0) q.push("Quels emplois ou stages avez-vous eus ? (poste, entreprise, mois et année de début et de fin)");
  for (const e of d.experiences) {
    const qui = `${e.titre}${e.entreprise ? ` chez ${e.entreprise}` : ""}`;
    if (!e.dateDebut) q.push(`${qui} : de quand à quand (mois et année) ?`);
    if (e.description.replace(/- Dates à confirmer.*$/m, "").trim().length < 20) q.push(`${qui} : quelles étaient vos 3 tâches principales ? Avec des chiffres si possible.`);
  }
  if (d.formations.length === 0) q.push("Quel est votre dernier diplôme, dans quel établissement et en quelle année ?");
  if (d.langues.length === 0) q.push("Quelles langues parlez-vous (français, langues nationales, anglais) et à quel niveau ?");
  if (!d.mobilite) q.push("Dans quelles villes êtes-vous prêt à travailler ?");
  if (!d.telephone) q.push("Quel numéro de téléphone mettre sur le CV ?");
  return q.slice(0, 6);
}
