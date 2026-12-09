const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const MODEL = process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";

export const REGLES_BASE = `Tu rédiges des documents de candidature pour FDT Services (Guinée).
RÈGLE ABSOLUE : n'invente aucun diplôme, poste, employeur, date, chiffre ou compétence.
Utilise uniquement les informations fournies. Si une information manque, écris [À COMPLÉTER].
Réponds en français, ton professionnel, sans formule exagérée.`;

export async function groqChat(system: string, prompt: string) {
  return fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.2,
      max_tokens: 900,
      messages: [
        { role: "system", content: `${REGLES_BASE}\n\n${system}` },
        { role: "user", content: prompt },
      ],
    }),
  });
}
