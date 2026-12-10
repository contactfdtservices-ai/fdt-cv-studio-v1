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

/** Lecture d'images (photos de CV, PDF scannés, annonces) : modèle de vision Groq. */
export async function visionIA(
  system: string,
  consigne: string,
  images: string[],
  options: OptionsIA & { json?: boolean } = {},
): Promise<ResultatIA> {
  const cle = process.env.GROQ_API_KEY;
  if (!cle) return { ok: false, status: 500, error: "Clé IA manquante (GROQ_API_KEY)." };
  if (images.length === 0) return { ok: false, status: 400, error: "Aucune image à lire." };
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cle}` },
      body: JSON.stringify({
        model: process.env.GROQ_VISION_MODEL ?? "qwen/qwen3.8-27b",
        temperature: 0.1,
        max_tokens: options.maxTokens ?? 3000,
        ...(options.json ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: `${REGLES_BASE}\n\n${system}` },
          {
            role: "user",
            content: [
              { type: "text", text: consigne },
              ...images.slice(0, 3).map((url) => ({ type: "image_url", image_url: { url } })),
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(options.delaiMs ?? 60000),
    });
    if (res.ok) {
      const data = await res.json();
      const text: string = data.choices?.[0]?.message?.content ?? "";
      return text.trim() ? { ok: true, text: text.trim() } : { ok: false, status: 502, error: "Réponse vide de l'IA." };
    }
    if (res.status === 429) return { ok: false, status: 429, error: "Limite IA atteinte, réessayez dans une minute." };
    if (res.status === 413) return { ok: false, status: 413, error: "Images trop lourdes : envoyez moins de pages ou des photos plus petites." };
    if (res.status === 404 || res.status === 400) {
      return { ok: false, status: 502, error: "Modèle de lecture d'images indisponible : vérifiez GROQ_VISION_MODEL." };
    }
    return { ok: false, status: 502, error: "Erreur IA" };
  } catch {
    return { ok: false, status: 504, error: "L'IA ne répond pas, réessayez." };
  }
}

/** Notes vocales (WhatsApp…) -> texte, avec Whisper chez Groq. */
export async function transcrireAudio(fichier: File): Promise<ResultatIA> {
  const cle = process.env.GROQ_API_KEY;
  if (!cle) return { ok: false, status: 500, error: "Clé IA manquante (GROQ_API_KEY)." };
  // Les notes WhatsApp arrivent souvent en .opus : c'est de l'Ogg, que Whisper accepte sous ce nom.
  const nom = /\.(opus|oga)$/i.test(fichier.name) ? fichier.name.replace(/\.(opus|oga)$/i, ".ogg") : fichier.name || "note.ogg";
  const form = new FormData();
  form.append("file", new File([await fichier.arrayBuffer()], nom, { type: fichier.type || "audio/ogg" }));
  form.append("model", process.env.GROQ_AUDIO_MODEL ?? "whisper-large-v3-turbo");
  form.append("language", "fr");
  form.append("response_format", "json");
  try {
    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}` },
      body: form,
      signal: AbortSignal.timeout(120000),
    });
    if (res.ok) {
      const data = await res.json();
      const text = String(data.text ?? "").trim();
      return text ? { ok: true, text } : { ok: false, status: 422, error: "Aucune parole reconnue dans la note vocale." };
    }
    if (res.status === 429) return { ok: false, status: 429, error: "Limite de transcription atteinte, réessayez plus tard." };
    if (res.status === 413) return { ok: false, status: 413, error: "Note vocale trop longue." };
    return { ok: false, status: 502, error: "Transcription impossible : vérifiez GROQ_AUDIO_MODEL." };
  } catch {
    return { ok: false, status: 504, error: "La transcription ne répond pas, réessayez." };
  }
}
