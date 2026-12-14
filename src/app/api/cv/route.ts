import { NextResponse } from "next/server";
import { estDomaine, estFormule, estStyle, htmlCv, nettoyer } from "../../../lib/cv/gabarits";
import { htmlVersPdf } from "../../../lib/cv/pdf";
import { cvVersWord } from "../../../lib/cv/word";

export const maxDuration = 60;

const TYPES = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  html: "text/html; charset=utf-8",
} as const;

/** POST { domaine, formule, style?, format: "pdf"|"docx"|"html", langue?: "fr"|"en", cv: {...} } -> fichier */
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const format = b.format as keyof typeof TYPES;
  if (!estDomaine(b.domaine) || !estFormule(b.formule) || !(format in TYPES)) {
    return NextResponse.json({ error: "Domaine, formule ou format invalide." }, { status: 400 });
  }
  const langue = b.langue === "en" ? "en" : "fr";
  const cv = nettoyer(b.cv, langue);
  if (!cv.nom_complet) return NextResponse.json({ error: "Le nom est obligatoire." }, { status: 400 });

  try {
    let corps: Buffer | string;
    if (format === "docx") corps = await cvVersWord(cv, b.domaine, langue);
    else {
      const html = await htmlCv(b.domaine, b.formule, cv, langue, estStyle(b.style) ? b.style : "bandeau");
      corps = format === "pdf" ? await htmlVersPdf(html) : html;
    }
    const nom = (langue === "en" ? "CV-EN-" : "CV-") + cv.nom_complet.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    // En-tête HTTP en ASCII seulement (« Sékou » ferait échouer la réponse) ; le vrai nom passe par filename*.
    const ascii = nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9-]/g, "");
    return new NextResponse(typeof corps === "string" ? corps : new Uint8Array(corps), {
      headers: {
        "Content-Type": TYPES[format],
        "Content-Disposition": `attachment; filename="${ascii}.${format}"; filename*=UTF-8''${encodeURIComponent(nom)}.${format}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("export CV", e);
    return NextResponse.json({ error: "Export impossible, réessayez." }, { status: 500 });
  }
}
