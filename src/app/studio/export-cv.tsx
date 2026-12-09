"use client";

import { useEffect, useRef, useState } from "react";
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

/** Rubriques absentes du dossier Supabase : saisies ici, mémorisées sur cet appareil. */
type Extra = {
  domaine: string;
  formule: string;
  telephone: string;
  adresse: string;
  profil: string;
  competences: string;
  complements: string;
  langues: string;
  photo: string;
};
const EXTRA_VIDE: Extra = {
  domaine: "admin",
  formule: "standard",
  telephone: "",
  adresse: "",
  profil: "",
  competences: "",
  complements: "",
  langues: "",
  photo: "",
};

const lignes = (t: string) => t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

function versCv(d: Dossier, x: Extra) {
  return {
    nom_complet: `${d.prenom} ${d.nom}`.trim(),
    titre: d.poste,
    email: d.email,
    telephone: x.telephone,
    adresse: x.adresse,
    profil: x.profil,
    photo: x.photo,
    competences: lignes(x.competences),
    complements: lignes(x.complements),
    langues: lignes(x.langues).map((l) => {
      const [langue, ...reste] = l.split(/\s*(?:—|–|-|:)\s*/);
      return { langue, niveau: reste.join(" - ") };
    }),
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
  const [extra, setExtra] = useState<Extra>(EXTRA_VIDE);
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [apercu, setApercu] = useState<string>("");
  const [echelle, setEchelle] = useState(0.5);
  const zone = useRef<HTMLDivElement>(null);
  const dossier = dossiers[index];
  const cle = dossier ? `fdt-extra-${dossier.email}` : "";

  // Arrivée depuis la liste des clients : /studio?client=email
  useEffect(() => {
    const email = new URLSearchParams(window.location.search).get("client");
    if (!email) return;
    const i = dossiers.findIndex((d) => d.email === email);
    if (i >= 0) setIndex(i);
  }, [dossiers]);

  // Recharge les rubriques mémorisées du client choisi.
  useEffect(() => {
    setApercu("");
    if (!cle) return;
    try {
      const brut = localStorage.getItem(cle);
      setExtra(brut ? { ...EXTRA_VIDE, ...JSON.parse(brut) } : EXTRA_VIDE);
    } catch {
      setExtra(EXTRA_VIDE);
    }
  }, [cle]);

  function changer(champ: keyof Extra, valeur: string) {
    const suite = { ...extra, [champ]: valeur };
    setExtra(suite);
    try {
      localStorage.setItem(cle, JSON.stringify(suite));
    } catch {
      /* stockage plein ou interdit : on continue sans mémorisation */
    }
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

  async function demander(format: "pdf" | "docx" | "html") {
    const res = await fetch("/api/cv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domaine: extra.domaine, formule: extra.formule, format, cv: versCv(dossier, extra) }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Export impossible.");
    }
    return res;
  }

  async function agir(format: "pdf" | "docx" | "html") {
    if (!dossier) return;
    setEnCours(format);
    setErreur(null);
    try {
      const res = await demander(format);
      if (format === "html") {
        setApercu(await res.text());
      } else {
        const url = URL.createObjectURL(await res.blob());
        const a = document.createElement("a");
        a.href = url;
        a.download = `CV-${dossier.prenom}-${dossier.nom}.${format}`.replace(/\s+/g, "-");
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Export impossible.");
    } finally {
      setEnCours(null);
    }
  }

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
                    <option key={`${d.email}-${i}`} value={i}>{d.prenom} {d.nom}</option>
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

            <details className="mt-5 rounded-lg border border-[#e7eae6] p-4">
              <summary className="cursor-pointer text-[13px] font-medium text-[#34443b]">
                Compléter le CV (téléphone, profil, compétences, langues, photo)
              </summary>
              <p className="mt-2 text-xs text-[#89958e]">
                Ces rubriques ne sont pas dans le dossier : elles sont mémorisées sur cet appareil, pour ce client. Ne saisissez que des informations données par le client.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ex-tel" className={etiquette}>Téléphone</label>
                  <input id="ex-tel" value={extra.telephone} onChange={(e) => changer("telephone", e.target.value)} autoComplete="off" className={champ} />
                </div>
                <div>
                  <label htmlFor="ex-adr" className={etiquette}>Adresse / ville</label>
                  <input id="ex-adr" value={extra.adresse} onChange={(e) => changer("adresse", e.target.value)} autoComplete="off" className={champ} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ex-profil" className={etiquette}>Profil (2 à 4 lignes)</label>
                  <textarea id="ex-profil" rows={3} maxLength={1500} value={extra.profil} onChange={(e) => changer("profil", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-comp" className={etiquette}>Compétences (une par ligne)</label>
                  <textarea id="ex-comp" rows={4} value={extra.competences} onChange={(e) => changer("competences", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-compl" className={etiquette}>Certifications / outils / véhicules (un par ligne)</label>
                  <textarea id="ex-compl" rows={4} value={extra.complements} onChange={(e) => changer("complements", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-lang" className={etiquette}>Langues (ex. Français — Courant)</label>
                  <textarea id="ex-lang" rows={3} value={extra.langues} onChange={(e) => changer("langues", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="ex-photo" className={etiquette}>Photo (PNG, JPEG, WebP, 1 Mo max)</label>
                  <input id="ex-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => choisirPhoto(e.target.files?.[0])} className="block w-full text-sm" />
                  {extra.photo && (
                    <button type="button" onClick={() => changer("photo", "")} className="mt-2 text-xs font-medium text-[#a34c3b] hover:underline">
                      Retirer la photo
                    </button>
                  )}
                </div>
              </div>
            </details>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => agir("html")} disabled={enCours !== null} className={boutonClair}>
                {enCours === "html" ? "Aperçu…" : "Voir l’aperçu"}
              </button>
              <button type="button" onClick={() => agir("pdf")} disabled={enCours !== null} className={bouton}>
                {enCours === "pdf" ? "Création du PDF…" : "Télécharger en PDF"}
              </button>
              <button type="button" onClick={() => agir("docx")} disabled={enCours !== null} className={bouton}>
                {enCours === "docx" ? "Création du Word…" : "Télécharger en Word"}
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
