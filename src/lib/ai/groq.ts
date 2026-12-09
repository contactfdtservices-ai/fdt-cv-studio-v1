// Appel IA gratuit : Groq en premier, Cerebras en secours (facultatif).
// Les deux utilisent le format OpenAI, donc aucun paquet n'est nécessaire.

export const REGLES_BASE = `Tu rédiges des documents de candidature pour FDT Services (Guinée).
RÈGLE ABSOLUE : n'invente aucun diplôme, poste, employeur, date, chiffre ou compétence.
Utilise uniquement les informations fournies. Si une information manque, écris [À COMPLÉTER].
Réponds en français, ton professionnel, sans formule exagérée.`;

type Fournisseur = {
  nom: string;
  url: string;
  cle?: string;
  modele?: string;
};

function fournisseurs(): Required<Fournisseur>[] {
  const liste: Fournisseur[] = [
    {
      nom: "groq",
      url: "https://api.groq.com/openai/v1/chat/completions",
      cle: process.env.GROQ_API_KEY,
      modele: process.env.GROQ_MODEL ?? "openai/gpt-oss-120b",
    },
    {
      // Actif seulement si CEREBRAS_API_KEY et CEREBRAS_MODEL sont définis.
      nom: "cerebras",
      url: "https://api.cerebras.ai/v1/chat/completions",
      cle: process.env.CEREBRAS_API_KEY,
      modele: process.env.CEREBRAS_MODEL,
    },
  ];
  return liste.filter((f): f is Required<Fournisseur> =>
    Boolean(f.cle && f.modele),
  );
}

export type ResultatIA =
  | { ok: true; text: string }
  | { ok: false; status: number; error: string };

export type OptionsIA = { maxTokens?: number; delaiMs?: number };

export async function chatIA(
  system: string,
  prompt: string,
  options: OptionsIA = {},
): Promise<ResultatIA> {
  const liste = fournisseurs();
  if (liste.length === 0) {
    return { ok: false, status: 500, error: "Clé IA manquante (GROQ_API_KEY)." };
  }

  let dernier: ResultatIA = { ok: false, status: 502, error: "Erreur IA" };

  for (const f of liste) {
    try {
      const res = await fetch(f.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${f.cle}`,
        },
        body: JSON.stringify({
          model: f.modele,
          temperature: 0.2,
          max_tokens: options.maxTokens ?? 2000,
          messages: [
            { role: "system", content: `${REGLES_BASE}\n\n${system}` },
            { role: "user", content: prompt },
          ],
        }),
        signal: AbortSignal.timeout(options.delaiMs ?? 30000),
      });

      if (res.ok) {
        const data = await res.json();
        const text: string = data.choices?.[0]?.message?.content ?? "";
        if (text.trim()) return { ok: true, text: text.trim() };
        dernier = { ok: false, status: 502, error: "Réponse vide de l'IA." };
        continue;
      }

      dernier =
        res.status === 429
          ? {
              ok: false,
              status: 429,
              error: "Limite IA atteinte, réessayez dans une minute.",
            }
          : { ok: false, status: 502, error: "Erreur IA" };
    } catch {
      dernier = { ok: false, status: 504, error: "L'IA ne répond pas, réessayez." };
    }
  }

  return dernier;
}
