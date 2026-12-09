import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

// Script exécuté dans Chromium, écrit en JavaScript simple (pas transformé par le compilateur).
const SCRIPT = `window.rendrePdf = async function (o) {
  var url = function (code) { return URL.createObjectURL(new Blob([code], { type: "text/javascript" })); };
  var pdfjs = await import(url(o.lib));
  pdfjs.GlobalWorkerOptions.workerSrc = url(o.worker);
  var donnees = Uint8Array.from(atob(o.b64), function (c) { return c.charCodeAt(0); });
  var doc = await pdfjs.getDocument({ data: donnees }).promise;
  var images = [];
  for (var i = 1; i <= Math.min(doc.numPages, o.maxPages); i++) {
    var p = await doc.getPage(i);
    var base = p.getViewport({ scale: 1 });
    var vue = p.getViewport({ scale: o.largeur / base.width });
    var canvas = document.createElement("canvas");
    canvas.width = Math.round(vue.width);
    canvas.height = Math.round(vue.height);
    await p.render({ canvas: canvas, canvasContext: canvas.getContext("2d"), viewport: vue }).promise;
    images.push(canvas.toDataURL("image/jpeg", 0.82));
  }
  return images;
};`;

/**
 * PDF scanné -> images JPEG (data URL) des premières pages, rendues par pdf.js dans Chromium.
 * Utilisé seulement quand le PDF ne contient pas de texte.
 */
export async function pdfEnImages(octets: Uint8Array, maxPages = 3, largeur = 1400): Promise<string[]> {
  const dossier = path.join(process.cwd(), "node_modules", "pdfjs-dist", "build");
  const [lib, worker] = await Promise.all([
    readFile(path.join(dossier, "pdf.min.mjs"), "utf8"),
    readFile(path.join(dossier, "pdf.worker.min.mjs"), "utf8"),
  ]);
  const navigateur = await chromium.launch();
  try {
    const page = await navigateur.newPage();
    await page.setContent("<!DOCTYPE html><html><body></body></html>");
    await page.addScriptTag({ content: SCRIPT });
    return await page.evaluate((o) => (window as unknown as { rendrePdf: (x: typeof o) => Promise<string[]> }).rendrePdf(o), {
      lib,
      worker,
      b64: Buffer.from(octets).toString("base64"),
      maxPages,
      largeur,
    });
  } finally {
    await navigateur.close();
  }
}
