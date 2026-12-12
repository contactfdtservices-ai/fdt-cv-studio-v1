import { BorderStyle, Document, Packer, Paragraph, TextRun } from "docx";
import { ACCENT } from "./gabarits";
import { CvData, Domaine, LangueCv } from "./types";

const POLICE = "Calibri";

function lignes(texte: string): Paragraph[] {
  return texte.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const puce = /^[-•*]\s+/.test(l);
    return new Paragraph({
      children: [new TextRun({ text: l.replace(/^[-•*]\s+/, ""), font: POLICE, size: 21 })],
      ...(puce ? { bullet: { level: 0 } } : {}),
      spacing: { after: 40 },
    });
  });
}

const LIBELLES = {
  fr: { profil: "Profil", exp: "Expérience professionnelle", real: "Réalisations clés", form: "Formation", comp: "Compétences", compl: "Certifications et outils", langues: "Langues", atouts: "Atouts", refs: "Références" },
  en: { profil: "Profile", exp: "Professional experience", real: "Key achievements", form: "Education", comp: "Skills", compl: "Certifications and tools", langues: "Languages", atouts: "Strengths", refs: "References" },
};

/** Word simple et modifiable : vrais titres, vraies puces, aucun tableau ni zone de texte. */
export async function cvVersWord(cv: CvData, domaine: Domaine, langue: LangueCv = "fr"): Promise<Buffer> {
  const accent = ACCENT[domaine];
  const L = LIBELLES[langue];
  const titre = (t: string) =>
    new Paragraph({
      heading: "Heading2",
      spacing: { before: 280, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: accent, space: 2 } },
      children: [new TextRun({ text: t.toUpperCase(), bold: true, font: POLICE, size: 23, color: accent })],
    });
  const e: Paragraph[] = [];

  e.push(new Paragraph({ heading: "Heading1", children: [new TextRun({ text: cv.nom_complet, bold: true, font: POLICE, size: 48, color: accent })] }));
  if (cv.titre) e.push(new Paragraph({ children: [new TextRun({ text: cv.titre, font: POLICE, size: 26, bold: true })], spacing: { after: 60 } }));
  const contact = [cv.telephone, cv.email, cv.adresse, cv.linkedin].filter(Boolean).join("  |  ");
  if (contact) e.push(new Paragraph({ children: [new TextRun({ text: contact, font: POLICE, size: 20, color: "555555" })] }));

  // Chiffres clés sur une ligne : « 9 ans en maintenance · 50 équipements suivis »
  if (cv.chiffres?.length) {
    e.push(new Paragraph({
      spacing: { before: 160 },
      children: cv.chiffres.flatMap((c, i) => [
        ...(i > 0 ? [new TextRun({ text: "   ·   ", font: POLICE, size: 21, color: accent })] : []),
        new TextRun({ text: c.valeur, bold: true, font: POLICE, size: 24, color: accent }),
        ...(c.libelle ? [new TextRun({ text: ` ${c.libelle}`, font: POLICE, size: 21 })] : []),
      ]),
    }));
  }

  if (cv.profil) e.push(titre(L.profil), ...lignes(cv.profil));

  if (cv.experiences?.length) {
    e.push(titre(L.exp));
    for (const x of cv.experiences) {
      e.push(new Paragraph({
        keepNext: true, spacing: { before: 120 },
        children: [
          new TextRun({ text: x.poste, bold: true, font: POLICE, size: 22 }),
          ...(x.entreprise ? [new TextRun({ text: ` — ${x.entreprise}`, font: POLICE, size: 22 })] : []),
        ],
      }));
      const periode = [x.debut, x.fin].filter(Boolean).join(" – ");
      if (periode) e.push(new Paragraph({ keepNext: true, children: [new TextRun({ text: periode, italics: true, font: POLICE, size: 19, color: "666666" })] }));
      if (x.description) e.push(...lignes(x.description));
    }
  }

  const puces = (t: string, l?: string[]) => {
    if (!l?.length) return;
    e.push(titre(t), ...l.map((x) => new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: x, font: POLICE, size: 21 })] })));
  };
  puces(L.real, cv.realisations);

  if (cv.formations?.length) {
    e.push(titre(L.form));
    for (const f of cv.formations) {
      e.push(new Paragraph({
        spacing: { before: 80 },
        children: [
          new TextRun({ text: f.diplome, bold: true, font: POLICE, size: 22 }),
          ...(f.ecole ? [new TextRun({ text: ` — ${f.ecole}`, font: POLICE, size: 22 })] : []),
          ...(f.annee ? [new TextRun({ text: `  (${f.annee})`, italics: true, font: POLICE, size: 19, color: "666666" })] : []),
        ],
      }));
    }
  }

  puces(L.comp, cv.competences);
  puces(L.compl, cv.complements);

  if (cv.langues?.length) {
    e.push(titre(L.langues));
    for (const l of cv.langues) {
      e.push(new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: l.niveau ? `${l.langue} — ${l.niveau}` : l.langue, font: POLICE, size: 21 })] }));
    }
  }
  puces(L.atouts, cv.atouts);

  if (cv.references?.length) {
    e.push(titre(L.refs));
    for (const r of cv.references) {
      e.push(new Paragraph({
        spacing: { before: 60 },
        children: [
          new TextRun({ text: r.nom, bold: true, font: POLICE, size: 21 }),
          ...(r.fonction ? [new TextRun({ text: ` — ${r.fonction}`, font: POLICE, size: 21 })] : []),
          ...(r.contact ? [new TextRun({ text: `  ${r.contact}`, italics: true, font: POLICE, size: 19, color: "666666" })] : []),
        ],
      }));
    }
  }

  const doc = new Document({
    creator: "FDT Services",
    title: `CV ${cv.nom_complet}`,
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } }, children: e }],
  });
  return Packer.toBuffer(doc);
}
