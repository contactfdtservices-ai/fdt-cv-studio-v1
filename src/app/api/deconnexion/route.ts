import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  const reponse = NextResponse.redirect(new URL("/connexion", req.url), 303);
  reponse.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return reponse;
}
