import { anonymiser } from "./anonymiser";

export type Tache = { system: string; prompt: string };

function propre(valeur: unknown, max = 1500): string {
  return typeof valeur === "string"
    ? anonymiser(valeur).trim().slice(0, max)
    : "";
}

function ligneExperience(e: unknown): string {
  if (!e || typeof e !== "object") return "";
  const o = e as Record<string, unknown>;
  const titre = propre(o.titre, 120);
  if (!titre) return "";
  const fin = propre(o.dateFin, 20) || "en cours";
  return `- ${titre} chez ${propre(o.entreprise, 120) || "[À COMPLÉTER]"} (${propre(o.dateDebut, 20)} – ${fin}) : ${propre(o.description, 600)}`;
}

function ligneFormation(f: unknown): string {
  if (!f || typeof f !== "object") return "";
  const o = f as Record<string, unknown>;
  const diplome = propre(o.diplome, 150);
  if (!diplome) return "";
  return `- ${diplome}, ${propre(o.etablissement, 150)} (${propre(o.dateDebut, 20)} – ${propre(o.dateFin, 20)})`;
}

export function tacheAmeliorer(body: Record<string, unknown>): Tache | null {
  const texte = propre(body.texte);
  if (texte.length < 10) return null;
  const poste = propre(body.poste, 200);

  return {
    system: `Tâche : reformuler la description d'une expérience professionnelle pour un CV.
- Garde tous les faits exacts, ne rajoute aucun chiffre, résultat, outil ou responsabilité absent du texte.
- Utilise des puces courtes ("- ") qui commencent par un verbe d'action.
- Corrige l'orthographe et la grammaire.
- Si une information utile manque (chiffre, durée, résultat), ajoute à la fin une ligne "Questions au client :" avec 1 à 3 questions courtes. N'invente pas la réponse.
- Ne renvoie rien d'autre que les puces et, si besoin, les questions.`,
    prompt: `Poste visé : ${poste || "non précisé"}\n\nDescription à reformuler :\n${texte}`,
  };
}

export function tacheLettre(body: Record<string, unknown>): Tache | null {
  const poste = propre(body.poste, 200);
  if (!poste) return null;

  const experiences = (Array.isArray(body.experiences) ? body.experiences : [])
    .slice(0, 6)
    .map(ligneExperience)
    .filter(Boolean);
  const formations = (Array.isArray(body.formations) ? body.formations : [])
    .slice(0, 5)
    .map(ligneFormation)
    .filter(Boolean);
  if (experiences.length === 0 && formations.length === 0) return null;

  const offre = propre(body.offre, 2500);

  return {
    system: `Tâche : écrire une lettre de motivation en français, 150 à 220 mots, ton professionnel et sobre.
- Structure : accroche, ce que le candidat apporte (basé uniquement sur son parcours ci-dessous), motivation pour le poste, formule de politesse.
- Tu peux citer uniquement : les intitulés de postes et de diplômes, les noms d'entreprises et d'établissements, les dates, et ce qui est écrit dans les descriptions fournies.
- INTERDIT : décrire des tâches, missions, compétences, matières étudiées, qualités ou résultats qui ne sont pas écrits dans les informations fournies. Si une expérience ou une formation n'a pas de description, cite seulement son intitulé, l'entreprise ou l'établissement et les dates, sans rien ajouter sur son contenu.
- N'invente aucun diplôme, chiffre ou nom d'entreprise.
- Pour la motivation, reste général (envie de rejoindre l'entreprise, sérieux, disponibilité pour un entretien) sans prétendre à des qualités précises.
- Si le nom de l'entreprise n'est pas donné, écris [ENTREPRISE].
- Commence par "Madame, Monsieur," et termine par "Veuillez agréer, Madame, Monsieur, l'expression de mes salutations distinguées." N'écris jamais de nom de recruteur.
- Signe exactement avec : [PRÉNOM NOM]
- Ne renvoie que la lettre, sans commentaire.`,
    prompt: `Poste visé : ${poste}\n\nExpériences :\n${experiences.join("\n") || "aucune renseignée"}\n\nFormations :\n${formations.join("\n") || "aucune renseignée"}${offre ? `\n\nOffre d'emploi visée :\n${offre}` : ""}`,
  };
}
