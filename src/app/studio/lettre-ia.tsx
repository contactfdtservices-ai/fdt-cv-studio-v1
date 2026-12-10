"use client";

import { useState } from "react";

/** Lettre de motivation pour le client en cours (le nom n'est jamais envoyé à l'IA). */
export default function LettreIA({
  prenom,
  nom,
  poste,
  experiences,
  formations,
}: {
  prenom: string;
  nom: string;
  poste: string;
  experiences: { titre: string; entreprise: string; dateDebut: string; dateFin: string; description: string }[];
  formations: { diplome: string; etablissement: string; dateDebut: string; dateFin: string }[];
}) {
  const [offre, setOffre] = useState("");
  const [lettre, setLettre] = useState("");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);

  async function generer() {
    setChargement(true);
    setErreur(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tache: "lettre", poste, experiences, formations, offre }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Erreur IA");
      setLettre(String(data.text).split("[PRÉNOM NOM]").join(`${prenom} ${nom}`.trim()));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur IA");
    } finally {
      setChargement(false);
    }
  }

  async function copier() {
    try {
      await navigator.clipboard.writeText(lettre);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      setCopie(false);
    }
  }

  return (
    <details className="rounded-xl border border-[#e7eae6] bg-white p-4">
      <summary className="cursor-pointer text-[14px] font-semibold text-[#2c3b33]">Lettre de motivation</summary>
      <label htmlFor="lettre-offre" className="mb-2 mt-3 block text-xs text-[#78877f]">Offre visée (facultatif) : collez le texte pour une lettre ciblée.</label>
      <textarea id="lettre-offre" rows={3} maxLength={2500} value={offre} onChange={(e) => setOffre(e.target.value)} className="w-full rounded-lg border border-[#dfe5df] p-3 text-sm outline-none focus:border-[#6f987d]" />
      <button type="button" onClick={generer} disabled={chargement || !poste} className="mt-3 inline-flex h-10 items-center rounded-lg bg-[#315d47] px-4 text-sm font-medium text-white hover:bg-[#274d3a] disabled:opacity-50">
        {chargement ? "Rédaction…" : lettre ? "Rédiger à nouveau" : "Rédiger la lettre"}
      </button>
      {erreur && <p role="alert" className="mt-3 text-sm text-red-700">{erreur}</p>}
      {lettre && (
        <div className="mt-3">
          <textarea aria-label="Lettre de motivation" rows={12} value={lettre} onChange={(e) => setLettre(e.target.value)} className="w-full rounded-lg border border-[#e7eae6] bg-[#f7faf6] p-3 text-sm leading-6" />
          <button type="button" onClick={copier} className="mt-2 inline-flex h-9 items-center rounded-lg border border-[#cbd8ce] bg-white px-3 text-xs font-medium text-[#315d47]">
            {copie ? "Copiée" : "Copier la lettre"}
          </button>
        </div>
      )}
    </details>
  );
}
