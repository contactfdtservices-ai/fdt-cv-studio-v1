"use client";

import { useState } from "react";
import type { Dossier } from "@/lib/dossiers";

const DOMAINES = [
  ["mines", "Mines & Industrie"],
  ["transport", "Transport & Chauffeurs"],
  ["admin", "Administration & RH"],
  ["social", "Social & Développement"],
  ["btp", "BTP & Construction"],
  ["commerce", "Commerce & Vente"],
  ["sante", "Santé"],
  ["hotellerie", "Hôtellerie & Restauration"],
] as const;
const FORMULES = [
  ["essentiel", "Essentiel"],
  ["standard", "Standard"],
  ["premium", "Premium"],
] as const;

/** Le dossier du prototype ne contient pas téléphone, profil, compétences, langues ni photo : ces rubriques restent donc absentes du CV. */
function versCv(d: Dossier) {
  return {
    nom_complet: `${d.prenom} ${d.nom}`.trim(),
    titre: d.poste,
    email: d.email,
    experiences: d.experiences.map((e) => ({
      poste: e.titre,
      entreprise: e.entreprise,
      debut: e.dateDebut,
      fin: e.dateFin,
      description: e.description,
    })),
    formations: d.formations.map((f) => ({
      diplome: f.diplome,
      ecole: f.etablissement,
      annee: f.dateFin || f.dateDebut,
    })),
  };
}

export default function ExportCv({ dossiers }: { dossiers: Dossier[] }) {
  const [index, setIndex] = useState(0);
  const [domaine, setDomaine] = useState<string>("admin");
  const [formule, setFormule] = useState<string>("standard");
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const dossier = dossiers[index];

  async function exporter(format: "pdf" | "docx") {
    if (!dossier) return;
    setEnCours(format);
    setErreur(null);
    try {
      const res = await fetch("/api/cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domaine, formule, format, cv: versCv(dossier) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Export impossible.");
      }
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `CV-${dossier.prenom}-${dossier.nom}.${format}`.replace(/\s+/g, "-");
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Export impossible.");
    } finally {
      setEnCours(null);
    }
  }

  const champ =
    "h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
  const bouton =
    "inline-flex h-10 items-center justify-center rounded-lg bg-[#315d47] px-4 text-sm font-medium text-white transition hover:bg-[#274d3a] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <section aria-labelledby="export-cv-heading" className="min-w-0 px-5 pb-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1180px] rounded-xl border border-[#e7eae6] bg-white p-5 shadow-[0_2px_8px_rgba(29,48,38,0.03)] sm:p-6">
        <h2 id="export-cv-heading" className="text-[15px] font-semibold text-[#2c3b33]">
          Exporter le CV
        </h2>
        <p className="mt-1 text-xs text-[#89958e]">
          PDF avec texte réel (lisible par les logiciels de tri) ou Word modifiable.
        </p>
        {dossiers.length === 0 ? (
          <p className="mt-4 text-sm text-[#78877f]">Aucun dossier client disponible.</p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ex-client" className="mb-2 block text-[13px] font-medium text-[#34443b]">Client</label>
              <select id="ex-client" value={index} onChange={(e) => setIndex(Number(e.target.value))} className={champ}>
                {dossiers.map((d, i) => (
                  <option key={`${d.email}-${i}`} value={i}>{d.prenom} {d.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ex-domaine" className="mb-2 block text-[13px] font-medium text-[#34443b]">Domaine</label>
              <select id="ex-domaine" value={domaine} onChange={(e) => setDomaine(e.target.value)} className={champ}>
                {DOMAINES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ex-formule" className="mb-2 block text-[13px] font-medium text-[#34443b]">Formule</label>
              <select id="ex-formule" value={formule} onChange={(e) => setFormule(e.target.value)} className={champ}>
                {FORMULES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>
        )}
        {dossiers.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => exporter("pdf")} disabled={enCours !== null} className={bouton}>
              {enCours === "pdf" ? "Création du PDF…" : "Télécharger en PDF"}
            </button>
            <button type="button" onClick={() => exporter("docx")} disabled={enCours !== null} className={bouton}>
              {enCours === "docx" ? "Création du Word…" : "Télécharger en Word"}
            </button>
          </div>
        )}
        {erreur && <p role="alert" className="mt-3 text-sm text-red-700">{erreur}</p>}
      </div>
    </section>
  );
}
