import { anonymiser } from "./anonymiser";
import { chaine, chaines } from "./json";

/** Tâches IA qui répondent en JSON (import, adaptation à une offre, traduction, complétion). */
export type TacheJson = { system: string; prompt: string; maxTokens: number };

const JSON_SEUL = "Réponds UNIQUEMENT avec un objet JSON valide, sans texte ni balise autour.";

const FORME_CV = `{"poste":"","adresse":"","mobilite":"","profil":"","competences":[""],"complements":[""],"langues":[{"langue":"","niveau":""}],"experiences":[{"titre":"","entreprise":"","dateDebut":"AAAA-MM","dateFin":"AAAA-MM","description":"- ..."}],"formations":[{"diplome":"","etablissement":"","dateDebut":"AAAA-MM","dateFin":"AAAA-MM"}]}`;

const REGLES_CV = `Règles :
- Recopie uniquement ce qui est écrit dans le CV. Information absente ou illisible : "" ou [].
- Dates au format AAAA-MM. Si le mois n'est pas écrit, laisse la date vide et ajoute à la fin de la description la ligne "- Dates à confirmer : …" avec les années écrites dans le CV.
- Poste actuel : dateFin "".
- description : les missions écrites dans le CV, en puces "- " qui commencent par un verbe. N'ajoute ni chiffre, ni outil, ni résultat.
- profil : seulement si le CV contient un résumé ou un objectif, sinon "".
- competences : compétences écrites dans le CV. complements : certifications, permis, logiciels.
- langues : langues écrites dans le CV avec leur niveau s'il est écrit.`;

/** Version « images » : photos d'un CV papier ou pages d'un PDF scanné. */
export function tacheExtraireImages(): TacheJson {
  return {
    maxTokens: 4000,
    system: `Tâche : lire les images d'un CV (photo ou scan) et en extraire les informations pour remplir un dossier. ${JSON_SEUL}
Forme attendue (ajoute aussi "email" et "telephone" s'ils sont écrits) :
${FORME_CV.replace("{", '{"email":"","telephone":"",')}
${REGLES_CV}
- Si un mot est illisible, ne le devine pas : écris [ILLISIBLE].
- Ne recopie pas le nom du candidat.`,
    prompt: "Voici les pages du CV.",
  };
}

/** Transcription d'une offre d'emploi publiée en image (affiche, capture WhatsApp ou Facebook). */
export function tacheLireAnnonce(): TacheJson {
  return {
    maxTokens: 2500,
    system: `Tâche : recopier fidèlement le texte d'une offre d'emploi visible sur une ou plusieurs images. ${JSON_SEUL}
Forme attendue : {"texte":""}
- Recopie le texte tel qu'il est écrit, avec des retours à la ligne, sans résumer ni ajouter.
- Ignore les logos, numéros de téléphone et adresses e-mail.
- Si un mot est illisible, écris [ILLISIBLE].`,
    prompt: "Voici l'annonce.",
  };
}

export function tacheExtraire(texteMasque: string): TacheJson | null {
  const texte = anonymiser(texteMasque).slice(0, 9000);
  if (texte.length < 80) return null;
  return {
    maxTokens: 4000,
    system: `Tâche : extraire les informations d'un CV existant et/ou de notes vocales transcrites où le client parle de son parcours, pour remplir un dossier. ${JSON_SEUL}
Forme attendue :
${FORME_CV}
${REGLES_CV}
- Dans une note vocale, ne garde que les faits dits clairement ; ignore les hésitations.
- [CANDIDAT] remplace le nom du candidat : ne le recopie nulle part.`,
    prompt: `Documents à extraire :\n${texte}`,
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

/**
 * « Compléter avec l'IA » : propose un profil, des compétences et des missions mieux rédigées
 * à partir du dossier seul. Tout est proposé, rien n'est appliqué sans validation.
 */
export function tacheCompleter(body: Record<string, unknown>): TacheJson | null {
  const experiences = (Array.isArray(body.experiences) ? body.experiences : [])
    .slice(0, 8)
    .map((e, i) => {
      const o = e && typeof e === "object" ? (e as Record<string, unknown>) : {};
      return `[${i}] ${chaine(o.titre, 150)} — ${chaine(o.entreprise, 150)} (${chaine(o.dateDebut, 10) || "?"} – ${chaine(o.dateFin, 10) || "en cours"})\n${anonymiser(chaine(o.description, 1200)) || "(aucune mission écrite)"}`;
    });
  const formations = (Array.isArray(body.formations) ? body.formations : [])
    .slice(0, 6)
    .map((f) => {
      const o = f && typeof f === "object" ? (f as Record<string, unknown>) : {};
      return `- ${chaine(o.diplome, 150)}, ${chaine(o.etablissement, 150)} (${chaine(o.dateFin, 10) || chaine(o.dateDebut, 10)})`;
    });
  const notes = anonymiser(chaine(body.notes, 4000));
  if (experiences.length === 0 && formations.length === 0 && !notes) return null;
  return {
    maxTokens: 4000,
    system: `Tâche : aider à compléter un CV pour le marché de l'emploi en Guinée. ${JSON_SEUL}
Forme attendue : {"profil":"","competences":[""],"missions":[{"index":0,"texte":"- ..."}],"chiffres":[{"valeur":"","libelle":""}],"realisations":[""],"questions":[""]}
Règles :
- profil : 3 phrases au plus. Domaine, nombre d'années d'expérience calculé à partir des dates, poste visé. Aucune qualité ni résultat qui ne soit pas écrit.
- competences : 4 à 8 compétences courtes, chacune visible dans un intitulé de poste, une mission ou un diplôme fournis. Aucune autre.
- missions : pour chaque expérience qui a des missions écrites, réécris-les en 3 à 5 puces "- " qui commencent par un verbe d'action au présent. Garde tous les chiffres écrits, n'en ajoute aucun. index = numéro entre crochets.
- chiffres : 0 à 3 chiffres clés pour le haut du CV, ex. {"valeur":"40","libelle":"opérateurs encadrés"} ou {"valeur":"6 ans","libelle":"d'expérience"}. Uniquement des nombres écrits dans le texte fourni, ou les années d'expérience calculées à partir des dates.
- realisations : 0 à 3 résultats concrets (une phrase courte), repris des missions ou des réponses du client, avec leur chiffre s'il est écrit. Aucun résultat qui ne soit pas écrit.
- questions : 2 à 5 questions courtes à poser au client pour rendre le CV plus fort (chiffres, outils, résultats, missions manquantes).
- Les « réponses du client » sont des faits donnés par le client : tu peux les utiliser pour le profil, les compétences et les missions.`,
    prompt: `Poste visé : ${chaine(body.poste, 150)}\nProfil actuel : ${anonymiser(chaine(body.profil, 800)) || "aucun"}\nCompétences actuelles : ${chaines(body.competences, 15).join(" ; ") || "aucune"}\n\nExpériences :\n${experiences.join("\n\n") || "aucune"}\n\nFormations :\n${formations.join("\n") || "aucune"}${notes ? `\n\nRéponses du client :\n${notes}` : ""}`,
  };
}
