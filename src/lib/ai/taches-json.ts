import { anonymiser } from "./anonymiser";
import { chaine, chaines } from "./json";

/** Tâches IA qui répondent en JSON (import, adaptation à une offre, traduction). */
export type TacheJson = { system: string; prompt: string; maxTokens: number };

const JSON_SEUL = "Réponds UNIQUEMENT avec un objet JSON valide, sans texte ni balise autour.";

export function tacheExtraire(texteMasque: string): TacheJson | null {
  const texte = anonymiser(texteMasque).slice(0, 9000);
  if (texte.length < 80) return null;
  return {
    maxTokens: 4000,
    system: `Tâche : extraire les informations d'un CV existant pour remplir un dossier. ${JSON_SEUL}
Forme attendue :
{"poste":"","adresse":"","mobilite":"","profil":"","competences":[""],"complements":[""],"langues":[{"langue":"","niveau":""}],"experiences":[{"titre":"","entreprise":"","dateDebut":"AAAA-MM","dateFin":"AAAA-MM","description":"- ..."}],"formations":[{"diplome":"","etablissement":"","dateDebut":"AAAA-MM","dateFin":"AAAA-MM"}]}
Règles :
- Recopie uniquement ce qui est écrit dans le CV. Information absente : "" ou [].
- Dates au format AAAA-MM. Si le mois n'est pas écrit, laisse la date vide et ajoute à la fin de la description la ligne "- Dates à confirmer : …" avec les années écrites dans le CV.
- Poste actuel : dateFin "".
- description : les missions écrites dans le CV, en puces "- " qui commencent par un verbe. N'ajoute ni chiffre, ni outil, ni résultat.
- profil : seulement si le CV contient un résumé ou un objectif, sinon "".
- competences : compétences écrites dans le CV. complements : certifications, permis, logiciels.
- langues : langues écrites dans le CV avec leur niveau s'il est écrit.
- [CANDIDAT] remplace le nom du candidat : ne le recopie nulle part.`,
    prompt: `CV à extraire :\n${texte}`,
  };
}

export function tacheAdapter(body: Record<string, unknown>): TacheJson | null {
  const offre = anonymiser(chaine(body.offre, 4000));
  const competences = chaines(body.competences, 15);
  if (offre.length < 60) return null;
  const experiences = (Array.isArray(body.experiences) ? body.experiences : [])
    .slice(0, 6)
    .map((e) => (e && typeof e === "object" ? e as Record<string, unknown> : {}))
    .map((e) => `- ${chaine(e.poste, 120)} : ${anonymiser(chaine(e.description, 600))}`)
    .join("\n");
  return {
    maxTokens: 2500,
    system: `Tâche : comparer un CV à une offre d'emploi. ${JSON_SEUL}
Forme attendue : {"motsCles":[""],"competencesOrdonnees":[""],"conseils":[""]}
Règles :
- motsCles : 3 à 10 mots-clés importants de l'offre qui n'apparaissent pas dans le CV. Ce sont des pistes à vérifier avec le client, pas des compétences acquises.
- competencesOrdonnees : EXACTEMENT les compétences fournies, sans en ajouter ni en modifier, rangées de la plus utile à la moins utile pour cette offre.
- conseils : 2 à 4 conseils courts et concrets pour adapter le CV, sans rien inventer sur le candidat.`,
    prompt: `Poste du CV : ${chaine(body.poste, 150)}\nProfil : ${anonymiser(chaine(body.profil, 800))}\nCompétences : ${competences.join(" ; ") || "aucune"}\nExpériences :\n${experiences || "aucune"}\n\nOffre :\n${offre}`,
  };
}

export function tacheTraduire(cv: Record<string, unknown>): TacheJson {
  return {
    maxTokens: 5000,
    system: `Tâche : traduire en anglais professionnel le contenu d'un CV fourni en JSON. ${JSON_SEUL}
Renvoie exactement la même structure JSON, avec les mêmes clés et le même nombre d'éléments dans chaque liste.
- Traduis fidèlement, sans rien ajouter ni retirer.
- Ne traduis pas les noms d'entreprises, d'établissements, de lieux ni les sigles.
- Garde les puces "- " des descriptions.`,
    prompt: JSON.stringify(cv),
  };
}
