"use client";

import { useEffect, useRef, useState } from "react";
import type { Dossier } from "@/lib/dossiers";
import { supabase } from "@/lib/supabase";
import { controlerCv } from "./controle";

const DOMAINES = [
  ["mines", "Mines & Industrie"],
  ["transport", "Transport & Chauffeurs"],
  ["admin", "Administration & RH"],
  ["social", "Social & Développement"],
  ["btp", "BTP & Construction"],
  ["commerce", "Commerce & Vente"],
  ["sante", "Santé"],
  ["hotellerie", "Hôtellerie & Restauration"],
  ["numerique", "Numérique & IT"],
] as const;
const FORMULES = [
  ["essentiel", "Essentiel"],
  ["standard", "Standard"],
  ["premium", "Premium"],
] as const;

/** Rubriques du CV en cours d'édition. La photo reste sur l'appareil ; le reste s'enregistre dans le dossier. */
type Extra = {
  domaine: string;
  formule: string;
  telephone: string;
  adresse: string;
  mobilite: string;
  profil: string;
  competences: string;
  complements: string;
  langues: string;
  photo: string;
};

const lignes = (t: string) => t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

function depuisDossier(d: Dossier): Extra {
  return {
    domaine: d.domaine || "admin",
    formule: d.formule || "standard",
    telephone: d.telephone ?? "",
    adresse: d.adresse ?? "",
    mobilite: d.mobilite ?? "",
    profil: d.profil ?? "",
    competences: (d.competences ?? []).join("\n"),
    complements: (d.complements ?? []).join("\n"),
    langues: (d.langues ?? []).map((l) => (l.niveau ? `${l.langue} — ${l.niveau}` : l.langue)).join("\n"),
    photo: "",
  };
}

function languesDe(x: Extra) {
  return lignes(x.langues).map((l) => {
    const [langue, ...reste] = l.split(/\s+(?:—|–|-|:)\s+|\s*:\s*/);
    return { langue, niveau: reste.join(" - ") };
  });
}

function versCv(d: Dossier, x: Extra) {
  return {
    nom_complet: `${d.prenom} ${d.nom}`.trim(),
    titre: d.poste,
    email: d.email,
    telephone: x.telephone,
    adresse: [x.adresse, x.mobilite && `Mobilité : ${x.mobilite}`].filter(Boolean).join(" · "),
    profil: x.profil,
    photo: x.photo,
    competences: lignes(x.competences),
    complements: lignes(x.complements),
    langues: languesDe(x),
    experiences: d.experiences.map((e) => ({
      poste: e.titre,
      entreprise: e.entreprise,
      debut: e.dateDebut,
      // même règle que l'aperçu du Studio : pas de date de fin = en cours
      fin: e.dateFin || (e.dateDebut ? "En cours" : ""),
      description: e.description,
    })),
    formations: d.formations.map((f) => ({
      diplome: f.diplome,
      ecole: f.etablissement,
      annee: [f.dateDebut, f.dateFin].filter(Boolean).join(" – "),
    })),
  };
}

export default function ExportCv({ dossiers }: { dossiers: Dossier[] }) {
  const [index, setIndex] = useState(0);
  const dossier = dossiers[index];
  const [extra, setExtra] = useState<Extra>(() => (dossier ? depuisDossier(dossier) : depuisDossier({} as Dossier)));
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [apercu, setApercu] = useState<string>("");
  const [echelle, setEchelle] = useState(0.5);
  const zone = useRef<HTMLDivElement>(null);
  const cle = dossier ? `fdt-extra-${dossier.id ?? `${dossier.email}-${index}`}` : "";

  // Arrivée depuis la liste des clients : /studio?client=email
  useEffect(() => {
    const email = new URLSearchParams(window.location.search).get("client");
    if (!email) return;
    const i = dossiers.findIndex((d) => d.email === email);
    if (i >= 0) setIndex(i);
  }, [dossiers]);

  // Données du dossier, puis modifications non enregistrées de cet appareil (et la photo).
  useEffect(() => {
    setApercu("");
    setInfo(null);
    if (!dossier) return;
    const base = depuisDossier(dossier);
    try {
      const brut = localStorage.getItem(cle);
      setExtra(brut ? { ...base, ...JSON.parse(brut) } : base);
    } catch {
      setExtra(base);
    }
  }, [cle, dossier]);

  function changer(champ: keyof Extra, valeur: string) {
    const suite = { ...extra, [champ]: valeur };
    setExtra(suite);
    setInfo(null);
    try {
      localStorage.setItem(cle, JSON.stringify(suite));
    } catch {
      /* stockage plein ou interdit : on continue sans mémorisation */
    }
  }

  async function enregistrer() {
    if (!dossier?.id) {
      setErreur("Enregistrement impossible : ce dossier n'a pas d'identifiant (colonne id).");
      return;
    }
    setEnCours("save");
    setErreur(null);
    const { error } = await supabase
      .from("dossiers")
      .update({
        domaine: extra.domaine,
        formule: extra.formule,
        telephone: extra.telephone.trim() || null,
        adresse: extra.adresse.trim() || null,
        mobilite: extra.mobilite.trim() || null,
        profil: extra.profil.trim() || null,
        competences: lignes(extra.competences),
        complements: lignes(extra.complements),
        langues: languesDe(extra),
      })
      .eq("id", dossier.id);
    setEnCours(null);
    if (error) {
      setErreur(`Enregistrement impossible : ${error.message}. La migration 20261209000000_cv_complet.sql a-t-elle été exécutée ?`);
      return;
    }
    // Seule la photo reste sur l'appareil.
    try {
      if (extra.photo) localStorage.setItem(cle, JSON.stringify({ photo: extra.photo }));
      else localStorage.removeItem(cle);
    } catch {
      /* rien */
    }
    setInfo("Enregistré dans le dossier (visible sur tous les appareils).");
  }

  function choisirPhoto(fichier: File | undefined) {
    if (!fichier) return;
    if (!/^image\/(png|jpeg|webp)$/.test(fichier.type) || fichier.size > 1_000_000) {
      setErreur("Photo : PNG, JPEG ou WebP, 1 Mo maximum.");
      return;
    }
    setErreur(null);
    const lecteur = new FileReader();
    lecteur.onload = () => changer("photo", String(lecteur.result));
    lecteur.readAsDataURL(fichier);
  }

  useEffect(() => {
    const el = zone.current;
    if (!el) return;
    const maj = () => setEchelle(Math.min(1, el.clientWidth / 794));
    maj();
    const obs = new ResizeObserver(maj);
    obs.observe(el);
    return () => obs.disconnect();
  }, [apercu]);

  async function agir(format: "pdf" | "docx" | "html") {
    if (!dossier) return;
    setEnCours(format);
    setErreur(null);
    try {
      const res = await fetch("/api/cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domaine: extra.domaine, formule: extra.formule, format, cv: versCv(dossier, extra) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Export impossible.");
      }
      if (format === "html") {
        setApercu(await res.text());
      } else {
        const url = URL.createObjectURL(await res.blob());
        const a = document.createElement("a");
        a.href = url;
        a.download = `CV-${dossier.prenom}-${dossier.nom}`.trim().replace(/\s+/g, "-").replace(/-+/g, "-") + `.${format}`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Export impossible.");
    } finally {
      setEnCours(null);
    }
  }

  const cv = dossier ? versCv(dossier, extra) : null;
  const points = cv
    ? controlerCv(
        {
          telephone: extra.telephone,
          email: dossier.email ?? "",
          profil: extra.profil,
          mobilite: extra.mobilite,
          photo: extra.photo,
          competences: cv.competences,
          complements: cv.complements,
          langues: cv.langues,
          experiences: cv.experiences.map((e) => ({ debut: e.debut, description: e.description ?? "" })),
        },
        extra.domaine,
        extra.formule,
      )
    : [];
  const score = points.length ? Math.round((points.filter((p) => p.ok).length / points.length) * 100) : 0;
  const couleurScore = score >= 80 ? "bg-[#315d47]" : score >= 50 ? "bg-[#c78435]" : "bg-[#b45f4a]";

  const champ =
    "h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
  const zoneTexte =
    "w-full rounded-lg border border-[#dfe5df] bg-white p-3 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
  const etiquette = "mb-2 block text-[13px] font-medium text-[#34443b]";
  const bouton =
    "inline-flex h-10 items-center justify-center rounded-lg bg-[#315d47] px-4 text-sm font-medium text-white transition hover:bg-[#274d3a] disabled:cursor-not-allowed disabled:opacity-50";
  const boutonClair =
    "inline-flex h-10 items-center justify-center rounded-lg border border-[#cbd8ce] bg-white px-4 text-sm font-medium text-[#315d47] transition hover:bg-[#f7faf6] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <section aria-labelledby="export-cv-heading" className="min-w-0 px-5 pb-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1180px] rounded-xl border border-[#e7eae6] bg-white p-5 shadow-[0_2px_8px_rgba(29,48,38,0.03)] sm:p-6">
        <h2 id="export-cv-heading" className="text-[15px] font-semibold text-[#2c3b33]">
          Créer le CV (PDF et Word)
        </h2>
        <p className="mt-1 text-xs text-[#89958e]">
          PDF avec texte réel (lisible par les logiciels de tri) ou Word modifiable. Les rubriques vides n’apparaissent pas.
        </p>
        {dossiers.length === 0 ? (
          <p className="mt-4 text-sm text-[#78877f]">Aucun dossier client disponible.</p>
        ) : (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ex-client" className={etiquette}>Client</label>
                <select id="ex-client" value={index} onChange={(e) => setIndex(Number(e.target.value))} className={champ}>
                  {dossiers.map((d, i) => (
                    <option key={`${d.id ?? d.email}-${i}`} value={i}>{d.prenom} {d.nom}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ex-domaine" className={etiquette}>Domaine</label>
                <select id="ex-domaine" value={extra.domaine} onChange={(e) => changer("domaine", e.target.value)} className={champ}>
                  {DOMAINES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="ex-formule" className={etiquette}>Formule</label>
                <select id="ex-formule" value={extra.formule} onChange={(e) => changer("formule", e.target.value)} className={champ}>
                  {FORMULES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-[#e7eae6] bg-[#fbfcfa] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-semibold text-[#2c3b33]">Qualité du CV (standards des recruteurs en Guinée)</p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold text-white ${couleurScore}`}>{score} %</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e7eae6]">
                <div className={`h-full ${couleurScore}`} style={{ width: `${score}%` }} />
              </div>
              <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {points.map((p) => (
                  <li key={p.texte} className={`text-xs ${p.ok ? "text-[#47785b]" : "text-[#a34c3b]"}`}>
                    <span aria-hidden="true">{p.ok ? "✓ " : "○ "}</span>
                    <span className="sr-only">{p.ok ? "Fait : " : "À compléter : "}</span>
                    {p.texte}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-[#89958e]">
                Les missions et les dates se complètent dans le dossier du client. Ne saisissez que des informations confirmées par le client.
              </p>
            </div>

            <details className="mt-5 rounded-lg border border-[#e7eae6] p-4" open>
              <summary className="cursor-pointer text-[13px] font-medium text-[#34443b]">
                Compléter le CV (téléphone, profil, compétences, langues, photo)
              </summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ex-tel" className={etiquette}>Téléphone (+224…)</label>
                  <input id="ex-tel" value={extra.telephone} onChange={(e) => changer("telephone", e.target.value)} autoComplete="off" inputMode="tel" className={champ} />
                </div>
                <div>
                  <label htmlFor="ex-adr" className={etiquette}>Quartier, commune</label>
                  <input id="ex-adr" value={extra.adresse} onChange={(e) => changer("adresse", e.target.value)} autoComplete="off" className={champ} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ex-mob" className={etiquette}>Mobilité (ex. Conakry, Boké, Kankan)</label>
                  <input id="ex-mob" value={extra.mobilite} onChange={(e) => changer("mobilite", e.target.value)} autoComplete="off" className={champ} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ex-profil" className={etiquette}>Profil (3 à 4 lignes : domaine, années d’expérience, objectif)</label>
                  <textarea id="ex-profil" rows={3} maxLength={1500} value={extra.profil} onChange={(e) => changer("profil", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-comp" className={etiquette}>Compétences (une par ligne)</label>
                  <textarea id="ex-comp" rows={4} value={extra.competences} onChange={(e) => changer("competences", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-compl" className={etiquette}>Certifications / outils / permis (un par ligne)</label>
                  <textarea id="ex-compl" rows={4} value={extra.complements} onChange={(e) => changer("complements", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-lang" className={etiquette}>Langues (ex. Soussou — Langue maternelle)</label>
                  <textarea id="ex-lang" rows={4} value={extra.langues} onChange={(e) => changer("langues", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-photo" className={etiquette}>Photo (PNG, JPEG, WebP, 1 Mo max, reste sur cet appareil)</label>
                  <input id="ex-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => choisirPhoto(e.target.files?.[0])} className="block w-full text-sm" />
                  {extra.photo && (
                    <button type="button" onClick={() => changer("photo", "")} className="mt-2 text-xs font-medium text-[#a34c3b] hover:underline">
                      Retirer la photo
                    </button>
                  )}
                </div>
              </div>
              <button type="button" onClick={enregistrer} disabled={enCours !== null} className={`${boutonClair} mt-4`}>
                {enCours === "save" ? "Enregistrement…" : "Enregistrer dans le dossier"}
              </button>
              {info && <p role="status" className="mt-2 text-xs text-[#315d47]">{info}</p>}
            </details>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => agir("html")} disabled={enCours !== null} className={boutonClair}>
                {enCours === "html" ? "Aperçu…" : "Voir l’aperçu"}
              </button>
              <button type="button" onClick={() => agir("pdf")} disabled={enCours !== null} className={bouton}>
                {enCours === "pdf" ? "PDF…" : "PDF"}
              </button>
              <button type="button" onClick={() => agir("docx")} disabled={enCours !== null} className={bouton}>
                {enCours === "docx" ? "Word…" : "Word"}
              </button>
            </div>
            {erreur && <p role="alert" className="mt-3 text-sm text-red-700">{erreur}</p>}

            {apercu && (
              <div ref={zone} className="mt-5 overflow-hidden rounded-lg border border-[#e7eae6] bg-[#f6f7f5]" style={{ height: 1123 * echelle }}>
                <iframe
                  title="Aperçu du CV"
                  sandbox=""
                  srcDoc={apercu}
                  style={{ width: 794, height: 1123, border: 0, transform: `scale(${echelle})`, transformOrigin: "top left", background: "#fff" }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
