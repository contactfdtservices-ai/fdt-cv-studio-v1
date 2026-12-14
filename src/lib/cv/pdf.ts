import { chromium } from "playwright";

/** PDF A4 à texte réel (sélectionnable, lisible par les ATS), couleurs conservées. */
export async function htmlVersPdf(html: string): Promise<Buffer> {
  const navigateur = await chromium.launch();
  try {
    const page = await navigateur.newPage();
    await page.setContent(html, { waitUntil: "load" });
    return Buffer.from(
      await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } }),
    );
  } finally {
    await navigateur.close();
  }
}
