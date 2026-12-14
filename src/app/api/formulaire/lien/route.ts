import { NextResponse } from "next/server";
import { creerJetonFormulaire } from "@/lib/formulaire";

/** POST (protégé par le mot de passe) -> { url } : lien de formulaire à envoyer au client. */
export async function POST(req: Request) {
  const jeton = await creerJetonFormulaire();
  if (!jeton) return NextResponse.json({ error: "SESSION_SECRET manquant ou trop court." }, { status: 500 });
  const base = (process.env.APP_URL || new URL(req.url).origin).replace(/\/$/, "");
  return NextResponse.json({ url: `${base}/formulaire/${jeton}` });
}
