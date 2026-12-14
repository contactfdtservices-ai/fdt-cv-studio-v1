"use client";

import { useState, type FormEvent } from "react";
import Dictee from "../../studio/dictee";

type Emploi = { titre: string; entreprise: string; dateDebut: string; dateFin: string; enCours: boolean; description: string };
type Diplome = { diplome: string; etablissement: string; dateFin: string };

const champ =
  "h-12 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-[15px] text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
const zone =
  "w-full rounded-lg border border-[#dfe5df] bg-white p-3 text-[15px] text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
const etiquette = "mb-1.5 block text-sm font-medium text-[#34443b]";
const carte = "rounded-xl border border-[#e7eae6] bg-white p-4 sm:p-5";
const emploiVide: Emploi = { titre: "", entreprise: "", dateDebut: "", dateFin: "", enCours: false, description: "" };
const lignes = (t: string) => t.split(/\r?\n|,/).map((l) => l.trim()).filter(Boolean);

/** Formulaire envoyé au client par WhatsApp : court, gros champs, dictée vocale possible. */
export default function FormulaireClient({ jeton }: { jeton: string }) {
  const [emplois, setEmplois] = useState<Emploi[]>([{ ...emploiVide }]);
  const [diplomes, setDiplomes] = useState<Diplome[]>([{ diplome: "", etablissement: "", dateFin: "" }]);
  const [competences, setCompetences] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [fini, setFini] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const majEmploi = (i: number, champ: keyof Emploi, valeur: string | boolean) =>
    setEmplois((l) => l.map((e, j) => (j === i ? { ...e, [champ]: valeur } : e)));
  const majDiplome = (i: number, champ: keyof Diplome, valeur: string) =>
    setDiplomes((l) => l.map((d, j) => (j === i ? { ...d, [champ]: valeur } : d)));

  async function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEnvoi(true);
    setErreur(null);
    const f = new FormData(event.currentTarget);
    const texte = (n: string) => String(f.get(n) ?? "").trim();
    try {
      const res = await fetch("/api/formulaire/envoyer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jeton,
          site: texte("site"),
          consentement: f.get("consentement") === "on",
          prenom: texte("prenom"),
          nom: texte("nom"),
          telephone: texte("telephone"),
          email: texte("email"),
          adresse: texte("adresse"),
          poste: texte("poste"),
          mobilite: texte("mobilite"),
          competences: lignes(competences),
          langues: lignes(texte("langues").replace(/,/g, "\n")).map((l) => {
            const [langue, ...niveau] = l.split(/\s+(?:—|–|-|:)\s+|\s*:\s*/);
            return { langue, niveau: niveau.join(" ") };
          }),
          experiences: emplois.map((e) => ({ ...e, dateFin: e.enCours ? "" : e.dateFin })),
          formations: diplomes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "L’envoi a échoué.");
      setFini(true);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "L’envoi a échoué.");
    } finally {
      setEnvoi(false);
    }
  }

  if (fini) {
    return (
      <div className={carte}>
        <p className="text-lg font-semibold text-[#23352d]">Merci, c’est envoyé.</p>
        <p className="mt-2 text-sm text-[#526158]">FDT Services prépare votre CV et vous recontacte sur WhatsApp.</p>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} className="space-y-4">
      <p className="text-sm text-[#526158]">
        5 minutes suffisent. Remplissez ce que vous savez : nous complétons le reste avec vous. Le bouton <strong>Dicter</strong> permet de parler au lieu d’écrire.
      </p>
      <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <section className={carte}>
        <h2 className="mb-3 text-base font-semibold text-[#23352d]">1. Vous</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="prenom" className={etiquette}>Prénom *</label><input id="prenom" name="prenom" required autoComplete="given-name" className={champ} /></div>
          <div><label htmlFor="nom" className={etiquette}>Nom *</label><input id="nom" name="nom" required autoComplete="family-name" className={champ} /></div>
          <div><label htmlFor="telephone" className={etiquette}>Téléphone</label><input id="telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+224 6.. .. .. .." className={champ} /></div>
          <div><label htmlFor="email" className={etiquette}>E-mail</label><input id="email" name="email" type="email" autoComplete="email" className={champ} /></div>
          <div><label htmlFor="adresse" className={etiquette}>Quartier, commune</label><input id="adresse" name="adresse" placeholder="Ex. Kipé, Ratoma" className={champ} /></div>
          <div><label htmlFor="poste" className={etiquette}>Poste recherché *</label><input id="poste" name="poste" required placeholder="Ex. Chauffeur poids lourd" className={champ} /></div>
          <div className="sm:col-span-2"><label htmlFor="mobilite" className={etiquette}>Villes où vous pouvez travailler</label><input id="mobilite" name="mobilite" placeholder="Ex. Conakry, Boké, Kamsar" className={champ} /></div>
        </div>
      </section>

      <section className={carte}>
        <h2 className="mb-1 text-base font-semibold text-[#23352d]">2. Vos emplois et stages</h2>
        <p className="mb-3 text-xs text-[#89958e]">Du plus récent au plus ancien.</p>
        {emplois.map((e, i) => (
          <fieldset key={i} className="mb-4 space-y-3 border-t border-[#f0f2f0] pt-4 first-of-type:border-0 first-of-type:pt-0">
            <legend className="sr-only">Emploi {i + 1}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label htmlFor={`t${i}`} className={etiquette}>Poste</label><input id={`t${i}`} value={e.titre} onChange={(v) => majEmploi(i, "titre", v.target.value)} className={champ} /></div>
              <div><label htmlFor={`e${i}`} className={etiquette}>Entreprise et ville</label><input id={`e${i}`} value={e.entreprise} onChange={(v) => majEmploi(i, "entreprise", v.target.value)} className={champ} /></div>
              <div><label htmlFor={`d${i}`} className={etiquette}>Début (mois et année)</label><input id={`d${i}`} type="month" value={e.dateDebut} onChange={(v) => majEmploi(i, "dateDebut", v.target.value)} className={champ} /></div>
              <div>
                <label htmlFor={`f${i}`} className={etiquette}>Fin</label>
                <input id={`f${i}`} type="month" disabled={e.enCours} value={e.dateFin} onChange={(v) => majEmploi(i, "dateFin", v.target.value)} className={`${champ} disabled:bg-[#f7f8f6]`} />
                <label className="mt-1.5 flex items-center gap-2 text-sm text-[#526158]"><input type="checkbox" checked={e.enCours} onChange={(v) => majEmploi(i, "enCours", v.target.checked)} className="size-4 accent-[#315d47]" /> J’y travaille encore</label>
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor={`m${i}`} className="text-sm font-medium text-[#34443b]">Ce que vous faisiez (une tâche par ligne)</label>
                <Dictee onTexte={(t) => majEmploi(i, "description", `${e.description}${e.description ? "\n" : ""}${t}`)} />
              </div>
              <textarea id={`m${i}`} rows={4} value={e.description} onChange={(v) => majEmploi(i, "description", v.target.value)} placeholder="Ex. Je livrais 20 clients par jour…" className={zone} />
            </div>
            {emplois.length > 1 && (
              <button type="button" onClick={() => setEmplois((l) => l.filter((_, j) => j !== i))} className="text-sm text-[#a34c3b] underline">Retirer cet emploi</button>
            )}
          </fieldset>
        ))}
        <button type="button" onClick={() => setEmplois((l) => [...l, { ...emploiVide }])} className="h-11 w-full rounded-lg border border-dashed border-[#a9c1ae] text-sm font-medium text-[#315d47]">
          + Ajouter un autre emploi
        </button>
      </section>

      <section className={carte}>
        <h2 className="mb-3 text-base font-semibold text-[#23352d]">3. Vos diplômes et formations</h2>
        {diplomes.map((d, i) => (
          <div key={i} className="mb-3 grid gap-3 border-t border-[#f0f2f0] pt-3 first-of-type:border-0 first-of-type:pt-0 sm:grid-cols-3">
            <div><label htmlFor={`dip${i}`} className={etiquette}>Diplôme</label><input id={`dip${i}`} value={d.diplome} onChange={(v) => majDiplome(i, "diplome", v.target.value)} placeholder="Ex. Licence, BTS, CAP" className={champ} /></div>
            <div><label htmlFor={`eta${i}`} className={etiquette}>Établissement</label><input id={`eta${i}`} value={d.etablissement} onChange={(v) => majDiplome(i, "etablissement", v.target.value)} className={champ} /></div>
            <div><label htmlFor={`an${i}`} className={etiquette}>Obtenu en</label><input id={`an${i}`} type="month" value={d.dateFin} onChange={(v) => majDiplome(i, "dateFin", v.target.value)} className={champ} /></div>
          </div>
        ))}
        <button type="button" onClick={() => setDiplomes((l) => [...l, { diplome: "", etablissement: "", dateFin: "" }])} className="h-11 w-full rounded-lg border border-dashed border-[#a9c1ae] text-sm font-medium text-[#315d47]">
          + Ajouter un diplôme
        </button>
      </section>

      <section className={carte}>
        <h2 className="mb-3 text-base font-semibold text-[#23352d]">4. Langues et savoir-faire</h2>
        <label htmlFor="langues" className={etiquette}>Langues parlées et niveau</label>
        <input id="langues" name="langues" placeholder="Ex. Français : courant, Soussou : maternelle, Anglais : notions" className={champ} />
        <div className="mb-1.5 mt-3 flex items-center justify-between gap-2">
          <label htmlFor="comp" className="text-sm font-medium text-[#34443b]">Ce que vous savez faire, outils, permis</label>
          <Dictee onTexte={(t) => setCompetences((c) => `${c}${c ? "\n" : ""}${t}`)} />
        </div>
        <textarea id="comp" rows={3} value={competences} onChange={(e) => setCompetences(e.target.value)} placeholder="Ex. Permis C, Excel, gestion de caisse" className={zone} />
      </section>

      <label className="flex items-start gap-3 rounded-xl border border-[#e7eae6] bg-white p-4 text-sm text-[#34443b]">
        <input type="checkbox" name="consentement" required className="mt-0.5 size-5 shrink-0 accent-[#315d47]" />
        J’accepte que FDT Services utilise ces informations pour préparer mon CV.
      </label>

      {erreur && <p role="alert" className="rounded-lg bg-[#fdf1ee] px-4 py-3 text-sm text-[#a34c3b]">{erreur}</p>}
      <button type="submit" disabled={envoi} className="h-12 w-full rounded-lg bg-[#315d47] text-base font-semibold text-white disabled:opacity-60">
        {envoi ? "Envoi…" : "Envoyer à FDT Services"}
      </button>
    </form>
  );
}
