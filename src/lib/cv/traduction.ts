import { chaine } from "../ai/json";

type Obj = Record<string, unknown>;
const tab = (v: unknown) => (Array.isArray(v) ? v : []) as unknown[];
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Obj) : {});

/** Seuls les textes à traduire partent à l'IA : jamais le nom, l'e-mail, le téléphone ni la photo. */
export function partieATraduire(cv: Obj) {
  return {
    titre: chaine(cv.titre, 150),
    profil: chaine(cv.profil, 1500),
    adresse: chaine(cv.adresse, 200),
    competences: tab(cv.competences).map((x) => chaine(x, 120)),
    chiffres: tab(cv.chiffres).map((c) => ({ valeur: chaine(obj(c).valeur, 16), libelle: chaine(obj(c).libelle, 40) })),
    realisations: tab(cv.realisations).map((x) => chaine(x, 200)),
    atouts: tab(cv.atouts).map((x) => chaine(x, 120)),
    complements: tab(cv.complements).map((x) => chaine(x, 120)),
    langues: tab(cv.langues).map((l) => ({ langue: chaine(obj(l).langue, 40), niveau: chaine(obj(l).niveau, 40) })),
    experiences: tab(cv.experiences).map((e) => ({ poste: chaine(obj(e).poste, 150), description: chaine(obj(e).description, 1500) })),
    formations: tab(cv.formations).map((f) => ({ diplome: chaine(obj(f).diplome, 150) })),
    references: tab(cv.references).map((r) => ({ fonction: chaine(obj(r).fonction, 150) })),
  };
}

/** Reprend chaque champ traduit seulement si la structure correspond ; sinon le texte français reste. */
export function fusionnerTraduction(cv: Obj, t: Obj): Obj {
  const texte = (a: unknown, b: unknown) => chaine(b, 1500) || a;
  const liste = (a: unknown, b: unknown, f: (x: unknown, y: unknown) => unknown) => {
    const la = tab(a);
    const lb = tab(b);
    return la.length === lb.length ? la.map((x, i) => f(x, lb[i])) : la;
  };
  return {
    ...cv,
    titre: texte(cv.titre, t.titre),
    profil: texte(cv.profil, t.profil),
    adresse: texte(cv.adresse, t.adresse),
    competences: liste(cv.competences, t.competences, texte),
    chiffres: liste(cv.chiffres, t.chiffres, (a, b) => ({ ...obj(a), valeur: texte(obj(a).valeur, obj(b).valeur), libelle: texte(obj(a).libelle, obj(b).libelle) })),
    realisations: liste(cv.realisations, t.realisations, texte),
    atouts: liste(cv.atouts, t.atouts, texte),
    complements: liste(cv.complements, t.complements, texte),
    langues: liste(cv.langues, t.langues, (a, b) => ({ ...obj(a), langue: texte(obj(a).langue, obj(b).langue), niveau: texte(obj(a).niveau, obj(b).niveau) })),
    experiences: liste(cv.experiences, t.experiences, (a, b) => ({ ...obj(a), poste: texte(obj(a).poste, obj(b).poste), description: texte(obj(a).description, obj(b).description) })),
    formations: liste(cv.formations, t.formations, (a, b) => ({ ...obj(a), diplome: texte(obj(a).diplome, obj(b).diplome) })),
    references: liste(cv.references, t.references, (a, b) => ({ ...obj(a), fonction: texte(obj(a).fonction, obj(b).fonction) })),
  };
}
