import { readFile } from "node:fs/promises";
import path from "node:path";
import { remplir } from "./engine";
import { CvData, DOMAINES, Domaine, FORMULES, Formule } from "./types";

type Theme = { accent: string; sombre: string; titre: string; comp: string; compl: string; police: string };

/** Un seul jeu de gabarits (src/gabarits/admin-*.html) ; chaque domaine = couleurs + police + intitulés. */
const BASE = "admin";
const CALIBRI = "Calibri,'Segoe UI',Arial,sans-serif";
const THEMES: Record<Domaine, Theme> = {
  admin: { accent: "3730A3", sombre: "1E1B4B", titre: "Administration &amp; RH", comp: "Compétences clés", compl: "Logiciels &amp; outils", police: CALIBRI },
  mines: { accent: "B45309", sombre: "1F2937", titre: "Mines &amp; Industrie", comp: "Compétences techniques", compl: "Certifications &amp; sécurité", police: "'Trebuchet MS',Arial,sans-serif" },
  transport: { accent: "E8710A", sombre: "1F2A44", titre: "Transport &amp; Chauffeurs", comp: "Permis &amp; Habilitations", compl: "Véhicules &amp; équipements maîtrisés", police: "'Segoe UI',Roboto,Arial,sans-serif" },
  social: { accent: "0F766E", sombre: "134E4A", titre: "Social &amp; Développement", comp: "Compétences communautaires", compl: "Outils &amp; méthodes", police: "Georgia,'Times New Roman',serif" },
  btp: { accent: "A16207", sombre: "422006", titre: "BTP &amp; Construction", comp: "Compétences techniques", compl: "Habilitations &amp; sécurité", police: CALIBRI },
  commerce: { accent: "BE185D", sombre: "500724", titre: "Commerce &amp; Vente", comp: "Compétences commerciales", compl: "Outils &amp; logiciels", police: CALIBRI },
  sante: { accent: "0E7490", sombre: "164E63", titre: "Santé", comp: "Compétences de soins", compl: "Certifications &amp; diplômes", police: CALIBRI },
  hotellerie: { accent: "7E22CE", sombre: "3B0764", titre: "Hôtellerie &amp; Restauration", comp: "Compétences de service", compl: "Outils &amp; normes", police: CALIBRI },
};
export const ACCENT = Object.fromEntries(DOMAINES.map((d) => [d, THEMES[d].accent])) as Record<Domaine, string>;

function habiller(h: string, t: Theme): string {
  return h
    .replaceAll("3730A3", t.accent)
    .replaceAll("1E1B4B", t.sombre)
    .replaceAll(CALIBRI, t.police)
    .replaceAll("Administration &amp; RH", t.titre)
    .replaceAll("Compétences clés", t.comp)
    .replaceAll("Logiciels &amp; outils", t.compl);
}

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
  const fichier = path.join(process.cwd(), "src", "gabarits", `${BASE}-${formule}.html`);
  const h = habiller(await readFile(fichier, "utf8"), THEMES[domaine]);
  return remplir(h, cv as unknown as Record<string, unknown>);
}
