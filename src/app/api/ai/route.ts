import { NextResponse } from "next/server";
import { chatIA } from "@/lib/ai/groq";
import { chaines, lireJson } from "@/lib/ai/json";
import { tacheAmeliorer, tacheLettre } from "@/lib/ai/taches";
import { tacheAdapter, tacheTraduire } from "@/lib/ai/taches-json";
import { fusionnerTraduction, partieATraduire } from "@/lib/cv/traduction";

const invalide = () =>
  NextResponse.json({ error: "Demande invalide ou informations insuffisantes" }, { status: 400 });

export async function POST(req: Request) {
  let body: Record<string, unknown> | null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return invalide();

  // Tâches texte (reformulation, lettre)
  if (body.tache === "ameliorer" || body.tache === "lettre") {
    const tache = body.tache === "ameliorer" ? tacheAmeliorer(body) : tacheLettre(body);
    if (!tache) return invalide();
    const r = await chatIA(tache.system, tache.prompt);
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    return NextResponse.json({ text: r.text });
  }

  // Adapter le CV à une offre : l'IA ne peut que réordonner les compétences existantes.
  if (body.tache === "adapter") {
    const tache = tacheAdapter(body);
    if (!tache) return invalide();
    const r = await chatIA(tache.system, tache.prompt, { maxTokens: tache.maxTokens, delaiMs: 45000 });
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    const j = lireJson(r.text);
    if (!j) return NextResponse.json({ error: "Réponse de l'IA illisible, réessayez." }, { status: 502 });
    const fournies = chaines(body.competences, 15);
    const proposees = chaines(j.competencesOrdonnees, 15).filter((c) => fournies.includes(c));
    const ordre = [...new Set([...proposees, ...fournies])];
    return NextResponse.json({
      data: {
        motsCles: chaines(j.motsCles, 10, 60),
        competencesOrdonnees: ordre,
        conseils: chaines(j.conseils, 4, 300),
      },
    });
  }

  // Traduction anglaise : structure vérifiée, sinon on garde le français.
  if (body.tache === "traduire" && body.cv && typeof body.cv === "object") {
    const source = partieATraduire(body.cv as Record<string, unknown>);
    const tache = tacheTraduire(source);
    const r = await chatIA(tache.system, tache.prompt, { maxTokens: tache.maxTokens, delaiMs: 60000 });
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    const j = lireJson(r.text);
    if (!j) return NextResponse.json({ error: "Réponse de l'IA illisible, réessayez." }, { status: 502 });
    return NextResponse.json({ data: fusionnerTraduction(body.cv as Record<string, unknown>, j) });
  }

  return invalide();
}
