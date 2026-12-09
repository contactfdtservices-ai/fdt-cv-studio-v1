"use client";

import { useState, type FormEvent } from "react";

export default function ConnexionPage() {
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      const res = await fetch("/api/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motDePasse }),
      });
      if (res.ok) {
        // Rechargement complet : les pages serveur relisent le cookie.
        window.location.href = "/";
        return;
      }
      const data = await res.json().catch(() => ({}));
      setErreur(data.error ?? "Connexion impossible.");
    } catch {
      setErreur("Connexion impossible. Vérifiez votre réseau.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <form
        onSubmit={soumettre}
        className="w-full max-w-sm rounded-xl border border-[#e7eae6] bg-white p-6 shadow-[0_2px_8px_rgba(29,48,38,0.03)] sm:p-8"
      >
        <p className="text-xs font-medium text-[#78877f]">FDT Services</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#23352d]">
          FDT CV Studio
        </h1>
        <p className="mt-1.5 text-sm text-[#78877f]">
          Espace interne. Entrez le mot de passe pour continuer.
        </p>

        <label
          htmlFor="mot-de-passe"
          className="mb-2 mt-6 block text-[13px] font-medium text-[#34443b]"
        >
          Mot de passe
        </label>
        <input
          id="mot-de-passe"
          type="password"
          autoComplete="current-password"
          required
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          className="h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
        />

        {erreur && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {erreur}
          </p>
        )}

        <button
          type="submit"
          disabled={envoi || motDePasse.length === 0}
          className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#315d47] px-4 text-sm font-medium text-white transition hover:bg-[#274d3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315d47] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {envoi ? "Vérification…" : "Se connecter"}
        </button>
      </form>
    </main>
  );
}
