/** Liens de formulaire envoyés aux clients : signés, valables 14 jours, un seul envoi par lien. */
const DUREE_MS = 14 * 24 * 60 * 60 * 1000;
const encodeur = new TextEncoder();

async function signer(valeur: string): Promise<string | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  const cle = await crypto.subtle.importKey("raw", encodeur.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", cle, encodeur.encode(`formulaire:${valeur}`));
  return Array.from(new Uint8Array(sig)).map((o) => o.toString(16).padStart(2, "0")).join("");
}

export async function creerJetonFormulaire(): Promise<string | null> {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(9))).map((o) => o.toString(16).padStart(2, "0")).join("");
  const valeur = `${id}.${Date.now() + DUREE_MS}`;
  const sig = await signer(valeur);
  return sig ? `${valeur}.${sig}` : null;
}

/** Renvoie l'identifiant du lien s'il est valide et non expiré, sinon null. */
export async function lireJetonFormulaire(jeton: string | undefined): Promise<string | null> {
  const [id, expire, sig] = (jeton ?? "").split(".");
  if (!id || !/^[0-9a-f]{18}$/.test(id) || !(Number(expire) > Date.now()) || !sig) return null;
  const attendu = await signer(`${id}.${expire}`);
  if (!attendu || attendu.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ attendu.charCodeAt(i);
  return diff === 0 ? id : null;
}
