import { NextResponse } from "next/server";
import { chatIA, transcrireAudio, visionIA } from "@/lib/ai/groq";
import { chaine, lireJson } from "@/lib/ai/json";
import { tacheExtraire, tacheExtraireImages } from "@/lib/ai/taches-json";
import { imagesDuFormulaire } from "@/lib/cv/images-serveur";
import { contactsDuTexte, fusionnerImports, masquerNoms, normaliserImport, questionsManquantes, texteDuPdf, type Import } from "@/lib/cv/importer";
import { pdfEnImages } from "@/lib/cv/pdf-images";

const TAILLE_MAX_PDF = 5 * 1024 * 1024;
const AUDIO_MAX = 25 * 1024 * 1024;
const erreur = (message: string, status: number) => NextResponse.json({ error: message }, { status });

/**
 * Dossier express. POST multipart { prenom, nom, cv?: PDF, images?: 1 à 3 photos, audios?: 1 à 3 notes vocales }.
 * Tout ce qui est envoyé est lu (texte, images, voix), fusionné en un seul dossier proposé, avec les questions
 * à poser au client pour le compléter. Rien n'est enregistré ici.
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
  const images = [...photos];
  const textes: string[] = [];
  const sources: string[] = [];

  // 1. PDF : texte lu directement ; s'il est scanné, ses pages deviennent des images.
  const pdf = form.get("cv");
  if (pdf instanceof File && pdf.size > 0) {
    if (pdf.type !== "application/pdf" || pdf.size > TAILLE_MAX_PDF) return erreur("Le CV doit être un PDF de 5 Mo maximum.", 400);
    const octets = new Uint8Array(await pdf.arrayBuffer());
    let texte = "";
    try {
      texte = await texteDuPdf(octets);
    } catch {
      return erreur("Ce PDF n'a pas pu être lu.", 422);
    }
    if (texte.length >= 80) {
      textes.push(`--- CV (PDF) ---\n${texte}`);
      sources.push("PDF");
    } else {
      try {
        images.push(...(await pdfEnImages(octets, Math.max(1, 3 - images.length))));
        sources.push("PDF scanné");
      } catch {
        return erreur("Ce PDF scanné n'a pas pu être converti en images.", 422);
      }
    }
  }

  // 2. Notes vocales : transcrites en texte.
  const audios = form.getAll("audios").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 3);
  for (const a of audios) {
    if (a.size > AUDIO_MAX) return erreur("Chaque note vocale doit faire 25 Mo au maximum.", 400);
    const r = await transcrireAudio(a);
    if (!r.ok) return erreur(r.error, r.status);
    textes.push(`--- Note vocale du client ---\n${r.text}`);
    sources.push("note vocale");
  }
  if (photos.length) sources.push(`${photos.length} photo${photos.length > 1 ? "s" : ""}`);
  if (textes.length === 0 && images.length === 0) return erreur("Ajoutez un PDF, des photos ou une note vocale.", 400);

  const resultats: Import[] = [];
  const brut = textes.join("\n\n");
  const contacts = contactsDuTexte(brut);

  if (textes.length) {
    const tache = tacheExtraire(masquerNoms(brut, prenom, nom));
    if (tache) {
      const r = await chatIA(tache.system, tache.prompt, { maxTokens: tache.maxTokens, delaiMs: 60000 });
      if (!r.ok) return erreur(r.error, r.status);
      const j = lireJson(r.text);
      if (!j) return erreur("Réponse de l'IA illisible, réessayez.", 502);
      resultats.push(normaliserImport(j));
    }
  }

  let email = contacts.email;
  let telephone = contacts.telephone;
  if (images.length) {
    const tache = tacheExtraireImages();
    const r = await visionIA(tache.system, tache.prompt, images.slice(0, 3), { json: true, maxTokens: tache.maxTokens, delaiMs: 90000 });
    if (!r.ok) return erreur(r.error, r.status);
    const j = lireJson(r.text);
    if (!j) return erreur("Réponse de l'IA illisible, réessayez.", 502);
    resultats.push(normaliserImport(j));
    const e = chaine(j.email, 120);
    if (!email && /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(e)) email = e;
    if (!telephone) telephone = contactsDuTexte(chaine(j.telephone, 40)).telephone;
  }

  const dossier = resultats.reduce((a, b) => fusionnerImports(a, b));
  return NextResponse.json({
    ...dossier,
    email,
    telephone,
    prenom,
    nom,
    source: images.length ? "image" : "texte",
    lu: sources,
    questions: questionsManquantes({ ...dossier, telephone }),
  });
}
