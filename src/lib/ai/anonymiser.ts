// Retire e-mails et numéros de téléphone avant l'envoi à un service IA externe.
// Meilleur effort : ce n'est pas une garantie, ne remplace pas le consentement du client.

export function anonymiser(texte: string): string {
  return texte
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[E-MAIL]")
    .replace(/(?:\+|00)\d[\d\s.-]{7,}\d/g, "[TÉLÉPHONE]")
    .replace(/\b\d{3}[\s.-]\d{2}[\s.-]\d{2}[\s.-]\d{2}\b/g, "[TÉLÉPHONE]")
    .replace(/\b\d{9,}\b/g, "[TÉLÉPHONE]");
}
