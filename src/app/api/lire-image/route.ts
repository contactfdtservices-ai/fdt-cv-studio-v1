import { NextResponse } from "next/server";
import { visionIA } from "@/lib/ai/groq";
import { chaine, lireJson } from "@/lib/ai/json";
import { tacheLireAnnonce } from "@/lib/ai/taches-json";
import { imagesDuFormulaire } from "@/lib/cv/images-serveur";

/** POST multipart { images: 1 à 3 } -> { texte } : texte d'une annonce publiée en image. */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const images = await imagesDuFormulaire(form);
  if (typeof images === "string") return NextResponse.json({ error: images }, { status: 400 });
  if (images.length === 0) return NextResponse.json({ error: "Ajoutez une image de l'annonce." }, { status: 400 });

  const tache = tacheLireAnnonce();
  const r = await visionIA(tache.system, tache.prompt, images, { json: true, maxTokens: tache.maxTokens });
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
  const texte = chaine(lireJson(r.text)?.texte, 4000);
  if (!texte) return NextResponse.json({ error: "Aucun texte lisible sur l'image." }, { status: 422 });
  return NextResponse.json({ texte });
}
