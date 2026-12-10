/** Réduit une photo dans le navigateur (1 600 px, JPEG) : envoi rapide même en 3G. */
export async function compresserImage(fichier: File, cote = 1600): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(fichier);
    const echelle = Math.min(1, cote / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * echelle);
    canvas.height = Math.round(bitmap.height * echelle);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
    return blob ?? fichier;
  } catch {
    return fichier; // format non décodable par le navigateur : envoyé tel quel (le serveur vérifie le type)
  }
}
