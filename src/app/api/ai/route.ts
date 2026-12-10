import { NextResponse } from "next/server";
import { chatIA } from "@/lib/ai/groq";
import { chaine, chaines, lireJson } from "@/lib/ai/json";
import { tacheAmeliorer, tacheLettre } from "@/lib/ai/taches";
import { tacheAdapter, tacheCompleter, tacheTraduire } from "@/lib/ai/taches-json";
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

  // Compléter le CV : propositions validées une par une dans le Studio.
  if (body.tache === "completer") {
    const tache = tacheCompleter(body);
    if (!tache) return invalide();
    const r = await chatIA(tache.system, tache.prompt, { maxTokens: tache.maxTokens, delaiMs: 60000 });
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
    const j = lireJson(r.text);
    if (!j) return NextResponse.json({ error: "Réponse de l'IA illisible, réessayez." }, { status: 502 });
    const nbExp = Array.isArray(body.experiences) ? Math.min(body.experiences.length, 8) : 0;
    const missions = (Array.isArray(j.missions) ? j.missions : [])
      .map((m) => (m && typeof m === "object" ? (m as Record<string, unknown>) : {}))
      .map((m) => ({ index: Number(m.index), texte: chaine(m.texte, 1500) }))
      .filter((m) => Number.isInteger(m.index) && m.index >= 0 && m.index < nbExp && m.texte);
    return NextResponse.json({
      data: {
        profil: chaine(j.profil, 800),
        competences: chaines(j.competences, 8, 80),
        missions: missions.filter((m, i) => missions.findIndex((x) => x.index === m.index) === i),
        questions: chaines(j.questions, 5, 200),
      },
    });
  }

  return invalide();
}
