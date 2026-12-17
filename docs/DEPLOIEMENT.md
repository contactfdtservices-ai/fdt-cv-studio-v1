# Déploiement de FDT CV Studio

## Avant de déployer : bloquants à corriger

1. **Lockfile désynchronisé.** `package.json` contient `docx`, `pdfjs-dist` et `playwright`, mais `package-lock.json` ne les contient pas. `npm ci` (utilisé par le Dockerfile) échoue dans ce cas.
   - Dans le Codespace : `npm install`, puis commit de `package-lock.json`.
2. **Version de Playwright figée.** Dans `package.json`, remplacer `"playwright": "^1.63.0"` par `"playwright": "1.63.0"`, puis faire la même chose dans le Dockerfile : l'image `mcr.microsoft.com/playwright:v1.63.0-noble` doit avoir exactement la même version. Vérifier que cette image existe sur Docker Hub / MCR.
3. **Protection par mot de passe.** L'app est protégée par `APP_PASSWORD` (`src/proxy.ts`). Ne jamais la déployer sans cette variable.

## Variables d'environnement

À saisir dans l'hébergeur, avec tes propres valeurs (jamais dans Git) :

| Variable | Rôle | Build ? |
|---|---|---|
| `APP_PASSWORD` | Mot de passe de connexion | non |
| `SESSION_SECRET` | 32 caractères minimum, aléatoires | non |
| `APP_URL` | Adresse publique en `https://` (liens des formulaires clients) | non |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase | **oui** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anon Supabase | **oui** |
| `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_VISION_MODEL`, `GROQ_AUDIO_MODEL` | IA | non |

Les variables marquées « oui » doivent être cochées comme « Build variable » dans Coolify.

## Option A : Coolify sur VPS

1. Dans Coolify, ajouter la source GitHub (GitHub App) et autoriser le dépôt.
2. Créer une application, branche `feat/export-cv` (ou `main` après fusion).
3. Build pack : **Dockerfile**. Port : **3000**.
4. Saisir les variables ci-dessus.
5. Associer le domaine ; le HTTPS est géré automatiquement.

## Option B : Render (plan gratuit)

1. New → Web Service → connecter le dépôt, branche choisie.
2. Runtime : **Docker**.
3. Saisir les variables. Render fournit l'adresse `https://…onrender.com`.
4. Limite à surveiller : 512 Mo de mémoire sur le plan gratuit, qui peut être trop juste pour le PDF.

## Option C : Vercel

L'app fonctionne sans le PDF. Le PDF (Chromium) risque d'échouer sur Vercel : tester après déploiement.

## Test après déploiement

1. Ouvrir l'adresse, se connecter avec `APP_PASSWORD`.
2. Ouvrir un dossier fictif (ex. Sékou KOUROUMA), générer l'aperçu.
3. Télécharger le PDF et le Word : les deux doivent se télécharger sans erreur.

## Installer l'app comme une application

- **Ordinateur (Chrome ou Edge) :** ouvrir l'adresse, cliquer sur l'icône « Installer » dans la barre d'adresse.
- **Android (Chrome) :** menu ⋮ → « Installer l'application ».
- **iPhone (Safari uniquement) :** Partager → « Sur l'écran d'accueil ».

L'application ne fonctionne pas hors connexion : c'est volontaire, les données clients ne sont jamais stockées sur l'appareil.
