/** Images envoyées par le navigateur -> data URL, avec contrôle du type et du poids. */
export const TYPES_IMAGE = ["image/jpeg", "image/png", "image/webp"];
export const POIDS_MAX_IMAGE = 4 * 1024 * 1024;

export async function imagesDuFormulaire(form: FormData, champ = "images", max = 3): Promise<string[] | string> {
  const fichiers = form.getAll(champ).filter((f): f is File => f instanceof File && f.size > 0);
  if (fichiers.length === 0) return [];
  if (fichiers.length > max) return `${max} images au maximum.`;
  const urls: string[] = [];
  for (const f of fichiers) {
    if (!TYPES_IMAGE.includes(f.type)) return "Images acceptées : JPEG, PNG ou WebP.";
    if (f.size > POIDS_MAX_IMAGE) return "Chaque image doit faire 4 Mo au maximum.";
    urls.push(`data:${f.type};base64,${Buffer.from(await f.arrayBuffer()).toString("base64")}`);
  }
  return urls;
}
