import { NextResponse } from "next/server";
import { chaine, chaines, mois } from "@/lib/ai/json";
import { lireJetonFormulaire } from "@/lib/formulaire";
import { supabase } from "@/lib/supabase";

// Limite simple : 5 envois par heure et par adresse IP.
const essais = new Map<string, number[]>();
function tropDEssais(ip: string) {
  const maintenant = Date.now();
  const liste = (essais.get(ip) ?? []).filter((t) => maintenant - t < 3_600_000);
  liste.push(maintenant);
  essais.set(ip, liste);
  return liste.length > 5;
}

const objets = (v: unknown, n: number) =>
  (Array.isArray(v) ? v.slice(0, n) : []).filter((x) => x && typeof x === "object") as Record<string, unknown>[];

/** POST public : le client envoie son formulaire. Le dossier arrive avec le statut « À relire ». */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  if (tropDEssais(ip)) return NextResponse.json({ error: "Trop d'envois, réessayez plus tard." }, { status: 429 });

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (chaine(b.site, 10)) return NextResponse.json({ ok: true }); // champ piège rempli par les robots

  const id = await lireJetonFormulaire(chaine(b.jeton, 200));
  if (!id) return NextResponse.json({ error: "Ce lien n'est plus valable. Demandez-en un nouveau à FDT Services." }, { status: 403 });
  if (b.consentement !== true) return NextResponse.json({ error: "Merci de cocher l'accord pour l'utilisation de vos informations." }, { status: 400 });

  const prenom = chaine(b.prenom, 80);
  const nom = chaine(b.nom, 80);
  const poste = chaine(b.poste, 150);
  if (!prenom || !nom || !poste) return NextResponse.json({ error: "Prénom, nom et poste recherché sont obligatoires." }, { status: 400 });
  const email = chaine(b.email, 120);

  const { error } = await supabase.from("dossiers").insert({
    prenom,
    nom,
    email: /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(email) ? email : "",
    poste,
    statut: "À relire",
    source: `formulaire:${id}`,
    telephone: chaine(b.telephone, 40) || null,
    adresse: chaine(b.adresse, 160) || null,
    mobilite: chaine(b.mobilite, 160) || null,
    competences: chaines(b.competences, 12),
    langues: objets(b.langues, 8).map((l) => ({ langue: chaine(l.langue, 40), niveau: chaine(l.niveau, 40) })).filter((l) => l.langue),
    experiences: objets(b.experiences, 10)
      .map((e) => ({ titre: chaine(e.titre, 150), entreprise: chaine(e.entreprise, 150), dateDebut: mois(e.dateDebut), dateFin: mois(e.dateFin), description: chaine(e.description, 1500) }))
      .filter((e) => e.titre),
    formations: objets(b.formations, 8)
      .map((f) => ({ diplome: chaine(f.diplome, 150), etablissement: chaine(f.etablissement, 150), dateDebut: "", dateFin: mois(f.dateFin), description: "" }))
      .filter((f) => f.diplome),
  });
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "Ce formulaire a déjà été envoyé. Merci !" }, { status: 409 });
    console.error("formulaire client", error.message);
    return NextResponse.json({ error: "L'envoi a échoué, réessayez dans un instant." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
