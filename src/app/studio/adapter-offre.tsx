"use client";

import { useState } from "react";
import { compresserImage } from "@/lib/images-client";

type Resultat = { motsCles: string[]; competencesOrdonnees: string[]; conseils: string[] };

/** Compare le CV à une offre collée ou photographiée : mots-clés manquants, ordre des compétences, conseils. */
export default function AdapterOffre({
  poste,
  profil,
  competences,
  experiences,
  onOrdonner,
}: {
  poste: string;
  profil: string;
  competences: string[];
  experiences: { poste: string; description: string }[];
  onOrdonner: (competences: string[]) => void;
}) {
  const [offre, setOffre] = useState("");
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [lecture, setLecture] = useState(false);

  async function lirePhotos(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    setLecture(true);
    setErreur(null);
    try {
      const form = new FormData();
      for (const f of Array.from(fichiers).slice(0, 3)) form.append("images", await compresserImage(f), f.name);
      const res = await fetch("/api/lire-image", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Lecture impossible.");
      setOffre(data.texte);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Lecture impossible.");
    } finally {
      setLecture(false);
    }
  }

  async function analyser() {
    setChargement(true);
    setErreur(null);
    setResultat(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tache: "adapter", offre, poste, profil, competences, experiences }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Analyse impossible.");
      setResultat(data.data as Resultat);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Analyse impossible.");
    } finally {
      setChargement(false);
    }
  }

  return (
    <details className="mt-5 rounded-lg border border-[#e7eae6] p-4">
      <summary className="cursor-pointer text-[13px] font-medium text-[#34443b]">Adapter le CV à une offre d’emploi</summary>
      <label htmlFor="offre" className="mb-2 mt-3 block text-xs text-[#78877f]">
        Collez le texte de l’annonce, ou importez-la en photo (affiche, capture WhatsApp ou Facebook, 3 images au maximum).
      </label>
      <label className="mb-2 inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd8ce] bg-white px-3 text-xs font-medium text-[#315d47] hover:bg-[#f7faf6]">
        {lecture ? "Lecture de l’image…" : "Lire une annonce en photo"}
        <input type="file" accept="image/*" multiple className="sr-only" disabled={lecture} onChange={(e) => { lirePhotos(e.target.files); e.target.value = ""; }} />
      </label>
      <textarea
        id="offre"
        rows={5}
        maxLength={4000}
        value={offre}
        onChange={(e) => setOffre(e.target.value)}
        className="w-full rounded-lg border border-[#dfe5df] bg-white p-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
      />
      <button
        type="button"
        onClick={analyser}
        disabled={chargement || offre.trim().length < 60}
        className="mt-3 inline-flex h-10 items-center rounded-lg bg-[#315d47] px-4 text-sm font-medium text-white transition hover:bg-[#274d3a] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {chargement ? "Analyse…" : "Comparer avec l’offre"}
      </button>
      {erreur && <p role="alert" className="mt-3 text-sm text-red-700">{erreur}</p>}
      {resultat && (
        <div className="mt-4 space-y-3">
          {resultat.motsCles.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[#2c3b33]">Mots-clés de l’offre absents du CV (à vérifier avec le client)</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {resultat.motsCles.map((m) => (
                  <li key={m} className="rounded-full bg-[#fff3e5] px-2.5 py-1 text-xs text-[#8a5a1f]">{m}</li>
                ))}
              </ul>
            </div>
          )}
          {resultat.conseils.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-xs text-[#34443b]">
              {resultat.conseils.map((c) => <li key={c}>{c}</li>)}
            </ul>
          )}
          {resultat.competencesOrdonnees.length > 1 && (
            <div>
              <p className="text-xs text-[#526158]">Ordre conseillé : {resultat.competencesOrdonnees.join(" · ")}</p>
              <button
                type="button"
                onClick={() => onOrdonner(resultat.competencesOrdonnees)}
                className="mt-2 inline-flex h-9 items-center rounded-lg border border-[#cbd8ce] bg-white px-3 text-xs font-medium text-[#315d47] hover:bg-[#f7faf6]"
              >
                Appliquer cet ordre aux compétences
              </button>
            </div>
          )}
        </div>
      )}
    </details>
  );
}
