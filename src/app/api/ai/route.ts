import { NextResponse } from "next/server";
import { chatIA } from "@/lib/ai/groq";
import { tacheAmeliorer, tacheLettre } from "@/lib/ai/taches";

export async function POST(req: Request) {
  let body: Record<string, unknown> | null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  const tache =
    body.tache === "ameliorer"
      ? tacheAmeliorer(body)
      : body.tache === "lettre"
        ? tacheLettre(body)
        : null;

  if (!tache) {
    return NextResponse.json(
      { error: "Demande invalide ou informations insuffisantes" },
      { status: 400 },
    );
  }

  const resultat = await chatIA(tache.system, tache.prompt);
  if (!resultat.ok) {
    return NextResponse.json({ error: resultat.error }, { status: resultat.status });
  }
  return NextResponse.json({ text: resultat.text });
}
