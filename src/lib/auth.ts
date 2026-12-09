export const COOKIE = "fdt_session";
export const DUREE_MS = 7 * 24 * 60 * 60 * 1000;

const encodeur = new TextEncoder();

async function signer(valeur: string, secret: string): Promise<string> {
  const cle = await crypto.subtle.importKey(
    "raw",
    encodeur.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cle, encodeur.encode(valeur));
  return Array.from(new Uint8Array(signature))
    .map((octet) => octet.toString(16).padStart(2, "0"))
    .join("");
}

function egal(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return difference === 0;
}

export function secretValide(): string | null {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export async function creerJeton(): Promise<string | null> {
  const secret = secretValide();
  if (!secret) return null;
  const expire = String(Date.now() + DUREE_MS);
  return `${expire}.${await signer(expire, secret)}`;
}

export async function jetonValide(jeton: string | undefined): Promise<boolean> {
  const secret = secretValide();
  if (!secret || !jeton) return false;
  const [expire, signature] = jeton.split(".");
  if (!expire || !signature) return false;
  if (!(Number(expire) > Date.now())) return false;
  return egal(signature, await signer(expire, secret));
}

export async function motDePasseValide(saisi: string): Promise<boolean> {
  const attendu = process.env.APP_PASSWORD;
  const secret = secretValide();
  if (!attendu || !secret) return false;
  // On compare les empreintes pour ne rien révéler sur le mot de passe.
  return egal(await signer(saisi, secret), await signer(attendu, secret));
}
