"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Experience, Formation, Langue } from "@/lib/dossiers";
import { compresserImage } from "@/lib/images-client";

type Propose = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  poste: string;
  adresse: string;
  mobilite: string;
  profil: string;
  competences: string[];
  complements: string[];
  langues: Langue[];
  experiences: Experience[];
  formations: Formation[];
  source?: "texte" | "image";
};

const champ =
  "h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
const zone =
  "w-full rounded-lg border border-[#dfe5df] bg-white p-3 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
const etiquette = "mb-2 block text-[13px] font-medium text-[#34443b]";
const bouton =
  "inline-flex h-11 items-center justify-center rounded-lg bg-[#315d47] px-4 text-[13px] font-medium text-white transition hover:bg-[#274d3a] disabled:cursor-not-allowed disabled:opacity-50";

const lignes = (t: string) => t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

export default function ImporterCvPage() {
  const [etat, setEtat] = useState<"saisie" | "analyse" | "revue" | "enregistrement" | "fini">("saisie");
  const [erreur, setErreur] = useState<string | null>(null);
  const [p, setP] = useState<Propose | null>(null);

  async function analyser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur(null);
    setEtat("analyse");
    try {
      const saisie = new FormData(event.currentTarget);
      const fichiers = saisie.getAll("fichiers").filter((f): f is File => f instanceof File && f.size > 0);
      const envoi = new FormData();
      envoi.append("prenom", String(saisie.get("prenom") ?? ""));
      envoi.append("nom", String(saisie.get("nom") ?? ""));
      const pdf = fichiers.find((f) => f.type === "application/pdf");
      if (pdf) envoi.append("cv", pdf);
      else {
        if (fichiers.length > 3) throw new Error("3 photos au maximum.");
        for (const f of fichiers) envoi.append("images", await compresserImage(f), f.name);
      }
      const res = await fetch("/api/import-cv", { method: "POST", body: envoi });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Analyse impossible.");
      setP(data as Propose);
      setEtat("revue");
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Analyse impossible.");
      setEtat("saisie");
    }
  }

  async function creer() {
    if (!p) return;
    if (!p.email || !p.poste) {
      setErreur("L’e-mail et le poste ciblé sont obligatoires.");
      return;
    }
    setErreur(null);
    setEtat("enregistrement");
    const { error } = await supabase.from("dossiers").insert({
      prenom: p.prenom,
      nom: p.nom,
      email: p.email,
      poste: p.poste,
      statut: "En cours",
      telephone: p.telephone || null,
      adresse: p.adresse || null,
      mobilite: p.mobilite || null,
      profil: p.profil || null,
      competences: p.competences,
      complements: p.complements,
      langues: p.langues,
      experiences: p.experiences,
      formations: p.formations,
    });
    if (error) {
      setErreur(`Échec de l’enregistrement : ${error.message}`);
      setEtat("revue");
      return;
    }
    setEtat("fini");
  }

  const maj = (champ: keyof Propose, valeur: unknown) => setP((x) => (x ? { ...x, [champ]: valeur } : x));

  return (
    <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-[920px]">
        <p className="mb-2 text-xs font-medium text-[#78877f]">
          <Link href="/" className="transition hover:text-[#315d47]">FDT Services</Link>{" "}
          <span className="px-1 text-[#b2bbb5]">/</span> Importer un ancien CV
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#23352d] sm:text-[30px]">Importer un ancien CV</h1>
        <p className="mt-1.5 text-sm text-[#78877f]">
          L’IA lit le PDF ou les photos du CV papier et pré-remplit le dossier. Vous relisez tout avant de l’enregistrer.
        </p>

        {etat === "fini" ? (
          <div className="mt-8 rounded-xl border border-[#e7eae6] bg-white p-6">
            <p className="text-sm text-[#315d47]">Le dossier a été créé.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={`/studio?client=${encodeURIComponent(p?.email ?? "")}`} className={bouton}>Ouvrir dans le Studio</Link>
              <button type="button" onClick={() => { setP(null); setEtat("saisie"); }} className="inline-flex h-11 items-center rounded-lg border border-[#dfe5df] px-4 text-[13px] font-medium text-[#526158]">
                Importer un autre CV
              </button>
            </div>
          </div>
        ) : etat === "saisie" || etat === "analyse" ? (
          <form onSubmit={analyser} className="mt-8 grid gap-5 rounded-xl border border-[#e7eae6] bg-white p-5 sm:grid-cols-2 sm:p-8">
            <div>
              <label htmlFor="prenom" className={etiquette}>Prénom *</label>
              <input id="prenom" name="prenom" required autoComplete="off" className={champ} />
            </div>
            <div>
              <label htmlFor="nom" className={etiquette}>Nom *</label>
              <input id="nom" name="nom" required autoComplete="off" className={champ} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="fichiers" className={etiquette}>CV en PDF (5 Mo max) ou 1 à 3 photos des pages *</label>
              <input id="fichiers" name="fichiers" type="file" accept="application/pdf,image/*" multiple required className="block w-full text-sm" />
              <p className="mt-2 text-xs text-[#89958e]">
                PDF avec texte : le nom, l’e-mail et le téléphone sont retirés avant l’envoi à l’IA. Photo ou PDF scanné : l’IA lit l’image entière, nom et contacts compris.
                Photographiez à plat, bien éclairé, une page par photo.
              </p>
            </div>
            <label className="flex items-start gap-2 text-xs text-[#526158] sm:col-span-2">
              <input type="checkbox" required className="mt-0.5" />
              Le client a accepté que son CV soit analysé par l’IA.
            </label>
            {erreur && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{erreur}</p>}
            <div className="sm:col-span-2">
              <button type="submit" disabled={etat === "analyse"} className={bouton}>
                {etat === "analyse" ? "Lecture du CV en cours (jusqu’à 1 minute 30)…" : "Analyser le CV"}
              </button>
            </div>
          </form>
        ) : p ? (
          <div className="mt-8 space-y-5 rounded-xl border border-[#e7eae6] bg-white p-5 sm:p-8">
            <p className="rounded-lg bg-[#fff8e8] px-4 py-3 text-xs text-[#8a6d1f]">
              Vérifiez chaque champ avec le client : l’IA peut se tromper ou oublier une information.
              {p.source === "image" && " Lu depuis une image : contrôlez surtout les dates, les chiffres et les mots marqués [ILLISIBLE]."}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="r-email" className={etiquette}>E-mail *</label><input id="r-email" value={p.email} onChange={(e) => maj("email", e.target.value)} className={champ} /></div>
              <div><label htmlFor="r-tel" className={etiquette}>Téléphone</label><input id="r-tel" value={p.telephone} onChange={(e) => maj("telephone", e.target.value)} className={champ} /></div>
              <div><label htmlFor="r-poste" className={etiquette}>Poste ciblé *</label><input id="r-poste" value={p.poste} onChange={(e) => maj("poste", e.target.value)} className={champ} /></div>
              <div><label htmlFor="r-adr" className={etiquette}>Quartier, commune</label><input id="r-adr" value={p.adresse} onChange={(e) => maj("adresse", e.target.value)} className={champ} /></div>
              <div className="sm:col-span-2"><label htmlFor="r-profil" className={etiquette}>Profil</label><textarea id="r-profil" rows={3} value={p.profil} onChange={(e) => maj("profil", e.target.value)} className={zone} /></div>
              <div><label htmlFor="r-comp" className={etiquette}>Compétences (une par ligne)</label><textarea id="r-comp" rows={4} value={p.competences.join("\n")} onChange={(e) => maj("competences", lignes(e.target.value))} className={zone} /></div>
              <div><label htmlFor="r-compl" className={etiquette}>Certifications / outils / permis</label><textarea id="r-compl" rows={4} value={p.complements.join("\n")} onChange={(e) => maj("complements", lignes(e.target.value))} className={zone} /></div>
            </div>

            <div>
              <h2 className="text-[15px] font-semibold text-[#2c3b33]">Expériences ({p.experiences.length})</h2>
              {p.experiences.map((x, i) => (
                <div key={i} className="mt-3 rounded-lg border border-[#e7eae6] p-4">
                  <p className="text-sm font-medium text-[#34443b]">{x.titre}{x.entreprise ? ` — ${x.entreprise}` : ""}</p>
                  <p className="text-xs text-[#89958e]">{x.dateDebut || "date ?"} – {x.dateFin || "en cours / ?"}</p>
                  <textarea aria-label={`Missions de ${x.titre}`} rows={4} value={x.description} onChange={(e) => maj("experiences", p.experiences.map((y, j) => (j === i ? { ...y, description: e.target.value } : y)))} className={`${zone} mt-2`} />
                  <button type="button" onClick={() => maj("experiences", p.experiences.filter((_, j) => j !== i))} className="mt-2 text-xs font-medium text-[#a34c3b] hover:underline">Retirer</button>
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-[15px] font-semibold text-[#2c3b33]">Formations ({p.formations.length})</h2>
              <ul className="mt-2 space-y-1 text-sm text-[#34443b]">
                {p.formations.map((f, i) => (
                  <li key={i}>{f.diplome}{f.etablissement ? ` — ${f.etablissement}` : ""} <span className="text-xs text-[#89958e]">({f.dateDebut || "?"} – {f.dateFin || "?"})</span></li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-[#89958e]">
                Langues : {p.langues.map((l) => (l.niveau ? `${l.langue} (${l.niveau})` : l.langue)).join(", ") || "aucune trouvée"}
              </p>
            </div>

            {erreur && <p role="alert" className="text-sm text-red-700">{erreur}</p>}
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={creer} disabled={etat === "enregistrement"} className={bouton}>
                {etat === "enregistrement" ? "Enregistrement…" : "Créer le dossier"}
              </button>
              <button type="button" onClick={() => setEtat("saisie")} className="inline-flex h-11 items-center rounded-lg border border-[#dfe5df] px-4 text-[13px] font-medium text-[#526158]">
                Recommencer
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
