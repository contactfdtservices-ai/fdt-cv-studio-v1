import { NextResponse } from "next/server";
import { chatIA } from "@/lib/ai/groq";
import { lireJson } from "@/lib/ai/json";
import { tacheExtraire } from "@/lib/ai/taches-json";
import { contactsDuTexte, masquerNoms, normaliserImport, texteDuPdf } from "@/lib/cv/importer";

const TAILLE_MAX = 5 * 1024 * 1024;

/** POST multipart { cv: PDF, prenom, nom } -> champs du dossier proposés (rien n'est enregistré ici). */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const fichier = form.get("cv");
  const prenom = String(form.get("prenom") ?? "").trim();
  const nom = String(form.get("nom") ?? "").trim();
  if (!(fichier instanceof File) || fichier.type !== "application/pdf" || fichier.size > TAILLE_MAX) {
    return NextResponse.json({ error: "Envoyez un CV au format PDF (5 Mo maximum)." }, { status: 400 });
  }
  if (!prenom || !nom) {
    return NextResponse.json({ error: "Le prénom et le nom sont obligatoires." }, { status: 400 });
  }

  let texte: string;
  try {
    texte = await texteDuPdf(new Uint8Array(await fichier.arrayBuffer()));
  } catch {
    return NextResponse.json({ error: "Ce PDF n'a pas pu être lu." }, { status: 422 });
  }
  if (texte.length < 80) {
    return NextResponse.json(
      { error: "Ce PDF ne contient presque pas de texte (CV scanné en image ?). Saisissez le dossier à la main." },
      { status: 422 },
    );
  }

  const contacts = contactsDuTexte(texte);
  const tache = tacheExtraire(masquerNoms(texte, prenom, nom));
  if (!tache) return NextResponse.json({ error: "Texte du CV insuffisant." }, { status: 422 });

  const resultat = await chatIA(tache.system, tache.prompt, { maxTokens: tache.maxTokens, delaiMs: 60000 });
  if (!resultat.ok) return NextResponse.json({ error: resultat.error }, { status: resultat.status });
  const brut = lireJson(resultat.text);
  if (!brut) return NextResponse.json({ error: "Réponse de l'IA illisible, réessayez." }, { status: 502 });

  return NextResponse.json({ ...normaliserImport(brut), ...contacts, prenom, nom });
}
