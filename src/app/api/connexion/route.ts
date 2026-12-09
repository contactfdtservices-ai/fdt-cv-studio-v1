import { NextResponse } from "next/server";
import {
  COOKIE,
  DUREE_MS,
  creerJeton,
  motDePasseValide,
  secretValide,
} from "@/lib/auth";

// Limite simple en mémoire : 8 essais par 15 minutes et par adresse.
const essais = new Map<string, { n: number; debut: number }>();
const FENETRE_MS = 15 * 60 * 1000;
const MAX_ESSAIS = 8;

export async function POST(req: Request) {
  if (!process.env.APP_PASSWORD || !secretValide()) {
    return NextResponse.json(
      {
        error:
          "Configuration manquante : APP_PASSWORD et SESSION_SECRET (32 caractères minimum).",
      },
      { status: 500 },
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const maintenant = Date.now();
  const precedent = essais.get(ip);
  if (
    precedent &&
    maintenant - precedent.debut < FENETRE_MS &&
    precedent.n >= MAX_ESSAIS
  ) {
    return NextResponse.json(
      { error: "Trop d’essais. Réessayez dans 15 minutes." },
      { status: 429 },
    );
  }

  let saisi = "";
  try {
    const corps = await req.json();
    saisi = typeof corps?.motDePasse === "string" ? corps.motDePasse : "";
  } catch {
    // corps invalide : traité comme un mot de passe vide
  }

  if (!(await motDePasseValide(saisi))) {
    if (!precedent || maintenant - precedent.debut >= FENETRE_MS) {
      essais.set(ip, { n: 1, debut: maintenant });
    } else {
      precedent.n += 1;
    }
    return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
  }

  essais.delete(ip);
  const jeton = await creerJeton();
  if (!jeton) {
    return NextResponse.json({ error: "Erreur de configuration." }, { status: 500 });
  }

  const reponse = NextResponse.json({ ok: true });
  reponse.cookies.set(COOKIE, jeton, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DUREE_MS / 1000,
  });
  return reponse;
}
