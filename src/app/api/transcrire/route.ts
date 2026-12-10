import { NextResponse } from "next/server";
import { transcrireAudio, visionIA } from "@/lib/ai/groq";
import { chaine, lireJson } from "@/lib/ai/json";
import { imagesDuFormulaire } from "@/lib/cv/images-serveur";

const AUDIO_MAX = 25 * 1024 * 1024;

/** POST multipart { audios?, images? } -> { texte } : réponse du client (note vocale ou photo) en texte. */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const morceaux: string[] = [];
  for (const f of form.getAll("audios").filter((x): x is File => x instanceof File && x.size > 0).slice(0, 3)) {
    if (f.size > AUDIO_MAX) return NextResponse.json({ error: "Note vocale trop lourde (25 Mo max)." }, { status: 400 });
    const r = await transcrireAudio(f);
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    morceaux.push(r.text);
  }
  const images = await imagesDuFormulaire(form);
  if (typeof images === "string") return NextResponse.json({ error: images }, { status: 400 });
  if (images.length) {
    const r = await visionIA(
      'Tâche : recopier fidèlement le texte visible sur les images (réponse écrite d\'un client, document, attestation). Réponds UNIQUEMENT en JSON : {"texte":""}. Mot illisible : [ILLISIBLE].',
      "Voici les images.",
      images,
      { json: true, maxTokens: 2500 },
    );
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    const t = chaine(lireJson(r.text)?.texte, 4000);
    if (t) morceaux.push(t);
  }
  if (morceaux.length === 0) return NextResponse.json({ error: "Ajoutez une note vocale ou une photo." }, { status: 400 });
  return NextResponse.json({ texte: morceaux.join("\n\n").slice(0, 6000) });
}
