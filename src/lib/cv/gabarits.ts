import { readFile } from "node:fs/promises";
import path from "node:path";
import { remplir } from "./engine";
import { CvData, DOMAINES, Domaine, FORMULES, Formule } from "./types";

export const ACCENT: Record<Domaine, string> = {
  mines: "B45309",
  transport: "E8710A",
  admin: "3730A3",
  social: "0F766E",
};

const txt = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const liste = <T>(v: unknown, max: number, f: (x: Record<string, unknown>) => T | null): T[] =>
  Array.isArray(v)
    ? v.slice(0, max).flatMap((x) => (x && typeof x === "object" ? [f(x as Record<string, unknown>)] : [])).filter((x): x is T => x !== null)
    : [];
const chaines = (v: unknown, max: number) =>
  Array.isArray(v) ? v.map((x) => txt(x, 120)).filter(Boolean).slice(0, max) : [];

/** Valide et borne les données reçues (le front n'est jamais de confiance). */
export function nettoyer(brut: unknown): CvData {
  const o = (brut && typeof brut === "object" ? brut : {}) as Record<string, unknown>;
  return {
    nom_complet: txt(o.nom_complet, 120),
    titre: txt(o.titre, 150),
    profil: txt(o.profil, 1500),
    telephone: txt(o.telephone, 40),
    email: txt(o.email, 120),
    adresse: txt(o.adresse, 160),
    photo: typeof o.photo === "string" ? o.photo.slice(0, 2_000_000) : "",
    experiences: liste(o.experiences, 12, (x) => ({
      poste: txt(x.poste, 150), entreprise: txt(x.entreprise, 150), debut: txt(x.debut, 30),
      fin: txt(x.fin, 30), description: txt(x.description, 1500),
    })),
    formations: liste(o.formations, 10, (x) => ({ diplome: txt(x.diplome, 150), ecole: txt(x.ecole, 150), annee: txt(x.annee, 30) })),
    langues: liste(o.langues, 8, (x) => ({ langue: txt(x.langue, 40), niveau: txt(x.niveau, 40) })),
    competences: chaines(o.competences, 12),
    complements: chaines(o.complements, 10),
  };
}

export function estDomaine(v: unknown): v is Domaine {
  return typeof v === "string" && (DOMAINES as string[]).includes(v);
}
export function estFormule(v: unknown): v is Formule {
  return typeof v === "string" && (FORMULES as string[]).includes(v);
}

export async function htmlCv(domaine: Domaine, formule: Formule, cv: CvData): Promise<string> {
  const fichier = path.join(process.cwd(), "src", "gabarits", `${domaine}-${formule}.html`);
  return remplir(await readFile(fichier, "utf8"), cv as unknown as Record<string, unknown>);
}
