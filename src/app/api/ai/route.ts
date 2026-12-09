import { NextResponse } from "next/server";
import { groqChat } from "@/lib/ai/groq";

export async function POST(req: Request) {
  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json({ error: "Clé GROQ manquante" }, { status: 500 });
  }
  const { system = "", prompt } = await req.json();
  if (!prompt || typeof prompt !== "string" || prompt.length > 6000) {
    return NextResponse.json({ error: "Texte vide ou trop long" }, { status: 400 });
  }
  const res = await groqChat(String(system).slice(0, 2000), prompt);
  if (res.status === 429) {
    return NextResponse.json(
      { error: "Limite Groq atteinte, réessayez dans une minute." },
      { status: 429 }
    );
  }
  if (!res.ok) {
    return NextResponse.json({ error: "Erreur IA" }, { status: 502 });
  }
  const data = await res.json();
  return NextResponse.json({ text: data.choices?.[0]?.message?.content ?? "" });
}
