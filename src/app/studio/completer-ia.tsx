"use client";

import { useState } from "react";
import { compresserImage } from "@/lib/images-client";

type Proposition = {
  profil: string;
  competences: string[];
  missions: { index: number; texte: string }[];
  chiffres: { valeur: string; libelle: string }[];
  realisations: string[];
  questions: string[];
};

export type Application = {
  profil?: string;
  competences?: string[];
  missions?: { index: number; texte: string }[];
  chiffres?: { valeur: string; libelle: string }[];
  realisations?: string[];
};

/** Un bouton : l'IA propose, la personne coche ce qu'elle garde, puis applique. */
export default function CompleterIA({
  poste,
  profil,
  competences,
  experiences,
  formations,
  onAppliquer,
}: {
  poste: string;
  profil: string;
  competences: string[];
  experiences: { titre: string; entreprise: string; dateDebut: string; dateFin: string; description: string }[];
  formations: { diplome: string; etablissement: string; dateDebut: string; dateFin: string }[];
  onAppliquer: (a: Application) => void;
}) {
  const [p, setP] = useState<Proposition | null>(null);
  const [choix, setChoix] = useState<Set<string>>(new Set());
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [ecoute, setEcoute] = useState(false);

  async function lireReponse(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    setEcoute(true);
    setErreur(null);
    try {
      const form = new FormData();
      for (const f of Array.from(fichiers).slice(0, 3)) {
        if (f.type.startsWith("image/")) form.append("images", await compresserImage(f), f.name);
        else form.append("audios", f, f.name);
      }
      const res = await fetch("/api/transcrire", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Lecture impossible.");
      setNotes((n) => `${n}${n ? "\n\n" : ""}${data.texte}`);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Lecture impossible.");
    } finally {
      setEcoute(false);
    }
  }

  async function proposer() {
    setChargement(true);
    setErreur(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tache: "completer", poste, profil, competences, experiences, formations, notes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "L’IA n’a pas pu proposer de contenu.");
      const r = data.data as Proposition;
      r.chiffres ??= [];
      r.realisations ??= [];
      setP(r);
      // Tout est coché par défaut, sauf le profil s'il en existe déjà un.
      setChoix(new Set([
        ...(r.profil && !profil.trim() ? ["profil"] : []),
        ...r.competences.filter((c) => !competences.includes(c)).map((c) => `c:${c}`),
        ...r.missions.map((m) => `m:${m.index}`),
        ...r.chiffres.map((_, i) => `k:${i}`),
        ...r.realisations.map((_, i) => `r:${i}`),
      ]));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur IA");
    } finally {
      setChargement(false);
    }
  }

  const basculer = (cle: string) =>
    setChoix((s) => {
      const n = new Set(s);
      if (n.has(cle)) n.delete(cle);
      else n.add(cle);
      return n;
    });

  function appliquer() {
    if (!p) return;
    onAppliquer({
      profil: choix.has("profil") ? p.profil : undefined,
      competences: p.competences.filter((c) => choix.has(`c:${c}`)),
      missions: p.missions.filter((m) => choix.has(`m:${m.index}`)),
      chiffres: p.chiffres.filter((_, i) => choix.has(`k:${i}`)),
      realisations: p.realisations.filter((_, i) => choix.has(`r:${i}`)),
    });
    setP(null);
  }

  const case_ = "mt-0.5 size-4 shrink-0 accent-[#315d47]";

  return (
    <div className="rounded-xl border border-[#e0b84c]/50 bg-[#fffaf0] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[14px] font-semibold text-[#2c3b33]">Compléter avec l’IA</p>
          <p className="text-xs text-[#7a6a3e]">Profil, compétences, missions, chiffres clés et réalisations, à partir du dossier. Vous choisissez ce que vous gardez.</p>
        </div>
        <button
          type="button"
          onClick={proposer}
          disabled={chargement || (experiences.length + formations.length === 0 && !notes.trim())}
          className="inline-flex h-10 items-center rounded-lg bg-[#13241f] px-4 text-sm font-semibold text-[#e0b84c] transition hover:bg-[#24392f] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {chargement ? "L’IA rédige… (30 s environ)" : p ? "Proposer à nouveau" : "Proposer"}
        </button>
      </div>
      <div className="mt-3 rounded-lg bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#526158]">Réponse du client (facultatif) : note vocale ou photo</p>
          <label className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#cbd8ce] px-3 text-xs font-medium text-[#315d47]">
            {ecoute ? "Écoute…" : "Ajouter"}
            <input type="file" accept="audio/*,image/*,.opus,.ogg,.m4a,.amr" multiple className="sr-only" disabled={ecoute} onChange={(e) => { lireReponse(e.target.files); e.target.value = ""; }} />
          </label>
        </div>
        {notes && (
          <textarea aria-label="Réponse du client" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2 w-full rounded-lg border border-[#dfe5df] p-2 text-xs text-[#34443b]" />
        )}
        {notes && <p className="mt-1 text-[11px] text-[#89958e]">Cliquez sur « Proposer » : l’IA utilise cette réponse pour le profil, les compétences et les missions.</p>}
      </div>
      {experiences.length + formations.length === 0 && !notes.trim() && (
        <p className="mt-2 text-xs text-[#a34c3b]">Ajoutez au moins une expérience, une formation ou une réponse du client.</p>
      )}
      {erreur && <p role="alert" className="mt-3 text-sm text-red-700">{erreur}</p>}

      {p && (
        <div className="mt-4 space-y-4">
          {p.profil && (
            <label className="flex gap-2 rounded-lg bg-white p-3 text-sm text-[#26342e]">
              <input type="checkbox" checked={choix.has("profil")} onChange={() => basculer("profil")} className={case_} />
              <span><strong className="block text-xs text-[#526158]">Profil {profil.trim() ? "(remplace l’actuel)" : ""}</strong>{p.profil}</span>
            </label>
          )}
          {p.competences.length > 0 && (
            <div className="rounded-lg bg-white p-3">
              <p className="mb-2 text-xs font-semibold text-[#526158]">Compétences</p>
              <div className="flex flex-wrap gap-2">
                {p.competences.map((c) => (
                  <label key={c} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${choix.has(`c:${c}`) ? "border-[#315d47] bg-[#eaf4ef] text-[#23352d]" : "border-[#dfe5df] text-[#78877f]"}`}>
                    <input type="checkbox" checked={choix.has(`c:${c}`)} onChange={() => basculer(`c:${c}`)} className="sr-only" />
                    {choix.has(`c:${c}`) ? "✓ " : "+ "}{c}
                  </label>
                ))}
              </div>
            </div>
          )}
          {p.missions.map((m) => (
            <label key={m.index} className="flex gap-2 rounded-lg bg-white p-3 text-sm text-[#26342e]">
              <input type="checkbox" checked={choix.has(`m:${m.index}`)} onChange={() => basculer(`m:${m.index}`)} className={case_} />
              <span>
                <strong className="block text-xs text-[#526158]">Missions : {experiences[m.index]?.titre}</strong>
                <span className="whitespace-pre-line">{m.texte}</span>
              </span>
            </label>
          ))}
          {(p.chiffres.length > 0 || p.realisations.length > 0) && (
            <div className="rounded-lg bg-white p-3">
              <p className="mb-2 text-xs font-semibold text-[#526158]">Chiffres clés et réalisations (tirés du texte du client)</p>
              <div className="space-y-1.5">
                {p.chiffres.map((c, i) => (
                  <label key={`k${i}`} className="flex gap-2 text-sm text-[#26342e]">
                    <input type="checkbox" checked={choix.has(`k:${i}`)} onChange={() => basculer(`k:${i}`)} className={case_} />
                    <span><strong>{c.valeur}</strong> {c.libelle}</span>
                  </label>
                ))}
                {p.realisations.map((t, i) => (
                  <label key={`r${i}`} className="flex gap-2 text-sm text-[#26342e]">
                    <input type="checkbox" checked={choix.has(`r:${i}`)} onChange={() => basculer(`r:${i}`)} className={case_} />
                    <span>◆ {t}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          {p.questions.length > 0 && (
            <div className="rounded-lg border border-dashed border-[#cbd8ce] bg-white p-3">
              <p className="text-xs font-semibold text-[#526158]">À demander au client pour un CV plus fort</p>
              <ul className="mt-1 list-disc pl-5 text-xs text-[#34443b]">
                {p.questions.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={appliquer} disabled={choix.size === 0} className="inline-flex h-10 items-center rounded-lg bg-[#315d47] px-4 text-sm font-medium text-white hover:bg-[#274d3a] disabled:opacity-50">
              Appliquer la sélection ({choix.size})
            </button>
            <button type="button" onClick={() => setP(null)} className="inline-flex h-10 items-center rounded-lg border border-[#dfe5df] bg-white px-4 text-sm text-[#526158]">
              Ignorer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
