import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, jetonValide } from "@/lib/auth";

const PUBLIQUES = ["/connexion", "/api/connexion", "/api/deconnexion", "/api/formulaire/envoyer"];
// Formulaire client : ouvert sans mot de passe, mais chaque lien est signé et vérifié par la page.
const PREFIXES_PUBLICS = ["/formulaire/"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIQUES.includes(pathname) || PREFIXES_PUBLICS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }
  if (await jetonValide(request.cookies.get(COOKIE)?.value)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const url = request.nextUrl.clone();
  url.pathname = "/connexion";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
