import { NextResponse } from "next/server";
import { chatIA, visionIA } from "@/lib/ai/groq";
import { chaine, lireJson } from "@/lib/ai/json";
import { tacheExtraire, tacheExtraireImages } from "@/lib/ai/taches-json";
import { imagesDuFormulaire } from "@/lib/cv/images-serveur";
import { contactsDuTexte, masquerNoms, normaliserImport, texteDuPdf } from "@/lib/cv/importer";
import { pdfEnImages } from "@/lib/cv/pdf-images";

const TAILLE_MAX_PDF = 5 * 1024 * 1024;
const erreur = (message: string, status: number) => NextResponse.json({ error: message }, { status });

/**
 * POST multipart { prenom, nom, cv?: PDF, images?: 1 à 3 photos } -> champs du dossier proposés.
 * PDF avec texte : le texte est lu, le nom et les contacts sont retirés avant l'IA.
 * PDF scanné ou photos : les images sont lues par le modèle de vision (le client a donné son accord).
 * Rien n'est enregistré ici.
 */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return erreur("Requête invalide.", 400);
  }
  const prenom = String(form.get("prenom") ?? "").trim();
  const nom = String(form.get("nom") ?? "").trim();
  if (!prenom || !nom) return erreur("Le prénom et le nom sont obligatoires.", 400);

  const photos = await imagesDuFormulaire(form);
  if (typeof photos === "string") return erreur(photos, 400);

  let images = photos;
  const fichier = form.get("cv");
  if (images.length === 0) {
    if (!(fichier instanceof File) || fichier.type !== "application/pdf" || fichier.size > TAILLE_MAX_PDF) {
      return erreur("Envoyez un CV en PDF (5 Mo maximum) ou 1 à 3 photos du CV.", 400);
    }
    const octets = new Uint8Array(await fichier.arrayBuffer());
    let texte = "";
    try {
      texte = await texteDuPdf(octets);
    } catch {
      return erreur("Ce PDF n'a pas pu être lu.", 422);
    }

    if (texte.length >= 80) {
      const contacts = contactsDuTexte(texte);
      const tache = tacheExtraire(masquerNoms(texte, prenom, nom));
      if (!tache) return erreur("Texte du CV insuffisant.", 422);
      const r = await chatIA(tache.system, tache.prompt, { maxTokens: tache.maxTokens, delaiMs: 60000 });
      if (!r.ok) return erreur(r.error, r.status);
      const brut = lireJson(r.text);
      if (!brut) return erreur("Réponse de l'IA illisible, réessayez.", 502);
      return NextResponse.json({ ...normaliserImport(brut), ...contacts, prenom, nom, source: "texte" });
    }

    // PDF scanné : ses pages deviennent des images.
    try {
      images = await pdfEnImages(octets);
    } catch {
      return erreur("Ce PDF scanné n'a pas pu être converti en images.", 422);
    }
  }

  const tache = tacheExtraireImages();
  const r = await visionIA(tache.system, tache.prompt, images, { json: true, maxTokens: tache.maxTokens, delaiMs: 90000 });
  if (!r.ok) return erreur(r.error, r.status);
  const brut = lireJson(r.text);
  if (!brut) return erreur("Réponse de l'IA illisible, réessayez.", 502);
  const email = chaine(brut.email, 120);
  return NextResponse.json({
    ...normaliserImport(brut),
    email: /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(email) ? email : "",
    telephone: contactsDuTexte(chaine(brut.telephone, 40)).telephone,
    prenom,
    nom,
    source: "image",
  });
}
