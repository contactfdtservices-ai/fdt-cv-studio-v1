import { NextResponse } from "next/server";
import { anneesExperience, chiffresVerifies, nombresDe } from "@/lib/ai/chiffres";
import { chatIA } from "@/lib/ai/groq";
import { chaine, chaines, lireJson } from "@/lib/ai/json";
import { tacheAmeliorer, tacheLettre } from "@/lib/ai/taches";
import { tacheAdapter, tacheCompleter, tacheTraduire } from "@/lib/ai/taches-json";
import { fusionnerTraduction, partieATraduire } from "@/lib/cv/traduction";

const invalide = () =>
  NextResponse.json({ error: "Demande invalide ou informations insuffisantes" }, { status: 400 });

const objets = (v: unknown) =>
  (Array.isArray(v) ? v : []).map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {}));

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
    const missions = objets(j.missions)
      .map((m) => ({ index: Number(m.index), texte: chaine(m.texte, 1500) }))
      .filter((m) => Number.isInteger(m.index) && m.index >= 0 && m.index < nbExp && m.texte);

    // Chiffres et réalisations : refusés si un nombre n'est pas dans le texte du client.
    const exps = objets(body.experiences).slice(0, 8);
    const source = [
      chaine(body.profil, 1500),
      chaine(body.notes, 4000),
      ...exps.map((e) => `${chaine(e.titre, 150)} ${chaine(e.description, 1500)}`),
    ].join("\n");
    const connus = nombresDe(source);
    connus.add(String(anneesExperience(exps)));
    const chiffres = objets(j.chiffres)
      .map((c) => ({ valeur: chaine(c.valeur, 16), libelle: chaine(c.libelle, 40) }))
      .filter((c) => /\d/.test(c.valeur) && chiffresVerifies(`${c.valeur} ${c.libelle}`, connus))
      .slice(0, 3);
    const realisations = chaines(j.realisations, 3, 200).filter((t) => chiffresVerifies(t, connus));

    return NextResponse.json({
      data: {
        profil: chaine(j.profil, 800),
        competences: chaines(j.competences, 8, 80),
        missions: missions.filter((m, i) => missions.findIndex((x) => x.index === m.index) === i),
        chiffres,
        realisations,
        questions: chaines(j.questions, 5, 200),
      },
    });
  }

  return invalide();
}
