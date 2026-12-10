"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Dossier } from "@/lib/dossiers";
import { supabase } from "@/lib/supabase";
import { DOMAINES, FORMULES, suggererDomaine } from "@/lib/cv/domaines";
import AdapterOffre from "./adapter-offre";
import CompleterIA, { type Application } from "./completer-ia";
import { controlerCv } from "./controle";
import Dictee from "./dictee";
import LettreIA from "./lettre-ia";

/** Ce qui est modifié dans le Studio. La photo reste sur l'appareil ; le reste s'enregistre dans le dossier. */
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
  references: string;
  photo: string;
  missions: string[];
};

const ETAPES = ["Client", "Contenu", "Présentation", "Envoi"] as const;
const lignes = (t: string) => t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

function depuisDossier(d: Dossier): Extra {
  return {
    domaine: d.domaine || suggererDomaine(d.poste ?? "", ...d.experiences.map((e) => e.titre)),
    formule: d.formule || "standard",
    telephone: d.telephone ?? "",
    adresse: d.adresse ?? "",
    mobilite: d.mobilite ?? "",
    profil: d.profil ?? "",
    competences: (d.competences ?? []).join("\n"),
    complements: (d.complements ?? []).join("\n"),
    langues: (d.langues ?? []).map((l) => (l.niveau ? `${l.langue} — ${l.niveau}` : l.langue)).join("\n"),
    references: (d.referents ?? []).map((r) => [r.nom, r.fonction, r.contact].filter(Boolean).join(" — ")).join("\n"),
    photo: "",
    missions: d.experiences.map((e) => e.description ?? ""),
  };
}

const languesDe = (x: Extra) =>
  lignes(x.langues).map((l) => {
    const [langue, ...reste] = l.split(/\s+(?:—|–|-|:)\s+|\s*:\s*/);
    return { langue, niveau: reste.join(" - ") };
  });

const referencesDe = (x: Extra) =>
  lignes(x.references).slice(0, 3).map((l) => {
    const [nom, fonction = "", contact = ""] = l.split(/\s+(?:—|–|-)\s+/);
    return { nom, fonction, contact };
  });

const experiencesDe = (d: Dossier, x: Extra) => d.experiences.map((e, i) => ({ ...e, description: x.missions[i] ?? e.description ?? "" }));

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
    references: referencesDe(x),
    experiences: experiencesDe(d, x).map((e) => ({
      poste: e.titre,
      entreprise: e.entreprise,
      debut: e.dateDebut,
      fin: e.dateFin || (e.dateDebut ? "En cours" : ""),
      description: e.description,
    })),
    formations: d.formations.map((f) => ({ diplome: f.diplome, ecole: f.etablissement, annee: [f.dateDebut, f.dateFin].filter(Boolean).join(" – ") })),
  };
}

const champ =
  "h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
const zoneTexte =
  "w-full rounded-lg border border-[#dfe5df] bg-white p-3 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
const etiquette = "mb-1.5 block text-[13px] font-medium text-[#34443b]";
const bouton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#315d47] px-5 text-sm font-medium text-white transition hover:bg-[#274d3a] disabled:cursor-not-allowed disabled:opacity-50";
const boutonClair =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#cbd8ce] bg-white px-5 text-sm font-medium text-[#315d47] transition hover:bg-[#f7faf6] disabled:cursor-not-allowed disabled:opacity-50";

export default function AssistantCv({ dossiers }: { dossiers: Dossier[] }) {
  const [etape, setEtape] = useState(0);
  const [index, setIndex] = useState(0);
  const [recherche, setRecherche] = useState("");
  const [majs, setMajs] = useState<Record<string, Partial<Dossier>>>({});
  const base = dossiers[index];
  const dossier = base ? ({ ...base, ...(base.id ? majs[base.id] : {}) } as Dossier) : undefined;
  const [extra, setExtra] = useState<Extra>(() => (dossier ? depuisDossier(dossier) : ({} as Extra)));
  const [modifie, setModifie] = useState(false);
  const [plus, setPlus] = useState(false);
  const [voirManques, setVoirManques] = useState(false);
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [apercu, setApercu] = useState("");
  const [echelle, setEchelle] = useState(0.5);
  const [langue, setLangue] = useState<"fr" | "en">("fr");
  const [traduction, setTraduction] = useState<{ cle: string; cv: Record<string, unknown> } | null>(null);
  const [annuler, setAnnuler] = useState<{ index: number; texte: string } | null>(null);
  const zone = useRef<HTMLDivElement>(null);
  const cle = base ? `fdt-cv-${base.id ?? `${base.email}-${index}`}` : "";

  // Arrivée depuis la liste des clients : /studio?client=email → étape Contenu.
  useEffect(() => {
    const email = new URLSearchParams(window.location.search).get("client");
    if (!email) return;
    const i = dossiers.findIndex((d) => d.email === email);
    if (i >= 0) {
      setIndex(i);
      setEtape(1);
    }
  }, [dossiers]);

  // Dossier choisi : données enregistrées, puis brouillon de cet appareil.
  useEffect(() => {
    setApercu("");
    setInfo(null);
    setErreur(null);
    setModifie(false);
    if (!dossier) return;
    const depart = depuisDossier(dossier);
    try {
      const brut = localStorage.getItem(cle);
      setExtra(brut ? { ...depart, ...JSON.parse(brut) } : depart);
    } catch {
      setExtra(depart);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);

  function memoriser(suite: Extra) {
    setExtra(suite);
    setModifie(true);
    setInfo(null);
    try {
      localStorage.setItem(cle, JSON.stringify(suite));
    } catch {
      /* stockage indisponible : on continue */
    }
  }
  const changer = (champ: keyof Omit<Extra, "missions">, valeur: string) => memoriser({ ...extra, [champ]: valeur });
  const changerMission = (i: number, texte: string) => memoriser({ ...extra, missions: extra.missions.map((m, j) => (j === i ? texte : m)) });

  function appliquerIA(a: Application) {
    const competences = lignes(extra.competences);
    for (const c of a.competences ?? []) if (!competences.includes(c)) competences.push(c);
    const missions = [...extra.missions];
    for (const m of a.missions ?? []) missions[m.index] = m.texte;
    memoriser({ ...extra, profil: a.profil ?? extra.profil, competences: competences.join("\n"), missions });
    setInfo("Propositions appliquées. Relisez puis continuez.");
  }

  async function ameliorerMission(i: number) {
    if (!dossier) return;
    setEnCours(`mission-${i}`);
    setErreur(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tache: "ameliorer", poste: dossier.poste, texte: extra.missions[i] }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Erreur IA");
      setAnnuler({ index: i, texte: extra.missions[i] });
      changerMission(i, String(data.text));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur IA");
    } finally {
      setEnCours(null);
    }
  }

  /** Enregistre dans Supabase. Silencieux quand il est déclenché par « Continuer ». */
  async function enregistrer(silencieux = false): Promise<boolean> {
    if (!dossier?.id) {
      if (!silencieux) setErreur("Enregistrement impossible : ce dossier n'a pas d'identifiant.");
      return false;
    }
    setEnCours("save");
    const champs: Partial<Dossier> = {
      domaine: extra.domaine,
      formule: extra.formule,
      telephone: extra.telephone.trim() || null,
      adresse: extra.adresse.trim() || null,
      mobilite: extra.mobilite.trim() || null,
      profil: extra.profil.trim() || null,
      competences: lignes(extra.competences),
      complements: lignes(extra.complements),
      langues: languesDe(extra),
      referents: referencesDe(extra),
      experiences: experiencesDe(dossier, extra),
    };
    const { error } = await supabase.from("dossiers").update(champs).eq("id", dossier.id);
    setEnCours(null);
    if (error) {
      setErreur(`Non enregistré : ${error.message}. Vos modifications restent sur cet appareil.`);
      return false;
    }
    setMajs((m) => ({ ...m, [dossier.id as string]: { ...m[dossier.id as string], ...champs } }));
    try {
      if (extra.photo) localStorage.setItem(cle, JSON.stringify({ photo: extra.photo }));
      else localStorage.removeItem(cle);
    } catch {
      /* rien */
    }
    setModifie(false);
    if (!silencieux) setInfo("Enregistré.");
    return true;
  }

  async function allerA(n: number) {
    setErreur(null);
    if (modifie && dossier?.id) await enregistrer(true);
    setEtape(Math.max(0, Math.min(ETAPES.length - 1, n)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function choisirPhoto(fichier: File | undefined) {
    if (!fichier) return;
    if (!/^image\/(png|jpeg|webp)$/.test(fichier.type) || fichier.size > 1_000_000) {
      setErreur("Photo : PNG, JPEG ou WebP, 1 Mo maximum.");
      return;
    }
    const lecteur = new FileReader();
    lecteur.onload = () => changer("photo", String(lecteur.result));
    lecteur.readAsDataURL(fichier);
  }

  async function contenu(): Promise<Record<string, unknown>> {
    if (!dossier) return {};
    const { photo, ...cv } = versCv(dossier, extra);
    if (langue === "fr") return { ...cv, photo };
    const empreinte = JSON.stringify(cv);
    if (traduction?.cle === empreinte) return { ...traduction.cv, photo };
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tache: "traduire", cv }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Traduction impossible.");
    setTraduction({ cle: empreinte, cv: data.data });
    return { ...data.data, photo };
  }

  async function obtenir(format: "pdf" | "docx" | "html"): Promise<Response> {
    const res = await fetch("/api/cv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domaine: extra.domaine, formule: extra.formule, format, langue, cv: await contenu() }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Export impossible.");
    }
    return res;
  }

  const nomFichier = (format: string) =>
    `CV-${langue === "en" ? "EN-" : ""}${dossier?.prenom}-${dossier?.nom}`.trim().replace(/\s+/g, "-").replace(/-+/g, "-") + `.${format}`;

  function telecharger(blob: Blob, nom: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nom;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exporter(format: "pdf" | "docx" | "html") {
    setEnCours(format);
    setErreur(null);
    try {
      const res = await obtenir(format);
      if (format === "html") setApercu(await res.text());
      else telecharger(await res.blob(), nomFichier(format));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Export impossible.");
    } finally {
      setEnCours(null);
    }
  }

  async function partager() {
    if (!dossier) return;
    setEnCours("partage");
    setErreur(null);
    try {
      const nom = nomFichier("pdf");
      const fichier = new File([await (await obtenir("pdf")).blob()], nom, { type: "application/pdf" });
      const message = `Bonjour, voici le CV de ${dossier.prenom} ${dossier.nom} (${dossier.poste}). FDT Services`;
      if (navigator.canShare?.({ files: [fichier] })) await navigator.share({ files: [fichier], title: nom, text: message });
      else {
        telecharger(fichier, nom);
        window.open(`https://wa.me/?text=${encodeURIComponent(`${message}\n(PDF joint)`)}`, "_blank", "noopener");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setErreur(e instanceof Error ? e.message : "Partage impossible.");
    } finally {
      setEnCours(null);
    }
  }

  // Aperçu automatique à l'étape Présentation.
  useEffect(() => {
    if (etape !== 2 || !dossier) return;
    const t = setTimeout(() => exporter("html"), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etape, extra.domaine, extra.formule, langue, cle]);

  useEffect(() => {
    const el = zone.current;
    if (!el) return;
    const maj = () => setEchelle(Math.min(1, el.clientWidth / 794));
    maj();
    const obs = new ResizeObserver(maj);
    obs.observe(el);
    return () => obs.disconnect();
  }, [apercu, etape]);

  if (dossiers.length === 0) {
    return (
      <section className="px-5 pb-10 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[920px] rounded-xl border border-[#e7eae6] bg-white p-6 text-sm text-[#526158]">
          Aucun dossier pour le moment.{" "}
          <Link href="/dossiers/nouveau" className="font-medium text-[#315d47] underline">Créer un dossier</Link> ou{" "}
          <Link href="/dossiers/importer" className="font-medium text-[#315d47] underline">importer un ancien CV</Link>.
        </div>
      </section>
    );
  }
  if (!dossier) return null;

  const cv = versCv(dossier, extra);
  const points = controlerCv(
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
      references: cv.references.length,
    },
    extra.domaine,
    extra.formule,
  );
  const manques = points.filter((p) => !p.ok);
  const score = Math.round(((points.length - manques.length) / points.length) * 100);
  const couleur = score >= 80 ? "bg-[#315d47]" : score >= 50 ? "bg-[#c78435]" : "bg-[#b45f4a]";
  const filtres = dossiers
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => `${d.prenom} ${d.nom} ${d.poste}`.toLowerCase().includes(recherche.trim().toLowerCase()));
  const suggestion = suggererDomaine(dossier.poste ?? "", ...dossier.experiences.map((e) => e.titre));

  return (
    <section aria-label="Création du CV" className="min-w-0 px-5 pb-28 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[920px]">
        {/* Étapes */}
        <ol className="mb-4 grid grid-cols-4 gap-1.5">
          {ETAPES.map((nom, i) => (
            <li key={nom}>
              <button
                type="button"
                onClick={() => allerA(i)}
                aria-current={etape === i ? "step" : undefined}
                className={`w-full rounded-lg px-2 py-2 text-left text-xs transition ${
                  etape === i ? "bg-[#13241f] text-white" : i < etape ? "bg-[#eaf4ef] text-[#315d47]" : "bg-white text-[#89958e]"
                }`}
              >
                <span className="block text-[10px] font-semibold uppercase tracking-wider opacity-70">Étape {i + 1}</span>
                <span className="font-medium">{nom}</span>
              </button>
            </li>
          ))}
        </ol>

        {/* Client en cours + niveau du CV : une seule ligne */}
        <div className="mb-4 rounded-xl border border-[#e7eae6] bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#34443b]">
              <strong>{dossier.prenom} {dossier.nom}</strong> <span className="text-[#89958e]">· {dossier.poste}</span>
            </p>
            <button type="button" onClick={() => setVoirManques((v) => !v)} className="flex items-center gap-2 text-xs font-medium text-[#34443b]">
              <span className={`rounded-full px-2.5 py-1 text-white ${couleur}`}>CV prêt à {score} %</span>
              {manques.length > 0 && <span className="underline">{voirManques ? "Masquer" : `${manques.length} point${manques.length > 1 ? "s" : ""} à améliorer`}</span>}
            </button>
          </div>
          {voirManques && manques.length > 0 && (
            <ul className="mt-2 space-y-1 border-t border-[#f0f2f0] pt-2 text-xs text-[#a34c3b]">
              {manques.map((p) => <li key={p.texte}>○ {p.texte}</li>)}
            </ul>
          )}
        </div>

        {erreur && <p role="alert" className="mb-4 rounded-lg bg-[#fdf1ee] px-4 py-3 text-sm text-[#a34c3b]">{erreur}</p>}
        {info && <p role="status" className="mb-4 rounded-lg bg-[#eaf4ef] px-4 py-3 text-sm text-[#315d47]">{info}</p>}

        {/* Étape 1 : Client */}
        {etape === 0 && (
          <div className="rounded-xl border border-[#e7eae6] bg-white p-5">
            <h2 className="text-[16px] font-semibold text-[#23352d]">Pour quel client ?</h2>
            <input type="search" placeholder="Rechercher un nom ou un poste…" value={recherche} onChange={(e) => setRecherche(e.target.value)} className={`${champ} mt-3`} aria-label="Rechercher un client" />
            <ul className="mt-3 max-h-[420px] space-y-2 overflow-y-auto">
              {filtres.map(({ d, i }) => (
                <li key={`${d.id ?? d.email}-${i}`}>
                  <button
                    type="button"
                    onClick={() => { setIndex(i); allerA(1); }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${i === index ? "border-[#315d47] bg-[#f7faf6]" : "border-[#e7eae6] hover:border-[#a9c1ae]"}`}
                  >
                    <span>
                      <span className="block text-sm font-medium text-[#23352d]">{d.prenom} {d.nom}</span>
                      <span className="text-xs text-[#89958e]">{d.poste} · {d.experiences.length} expérience{d.experiences.length > 1 ? "s" : ""}</span>
                    </span>
                    <span className="text-xs font-medium text-[#47785b]">Choisir →</span>
                  </button>
                </li>
              ))}
              {filtres.length === 0 && <li className="text-sm text-[#89958e]">Aucun client trouvé.</li>}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 border-t border-[#f0f2f0] pt-4 text-sm">
              <Link href="/dossiers/importer" className={boutonClair}>Importer un ancien CV (PDF ou photo)</Link>
              <Link href="/dossiers/nouveau" className={boutonClair}>+ Nouveau dossier</Link>
            </div>
          </div>
        )}

        {/* Étape 2 : Contenu */}
        {etape === 1 && (
          <div className="space-y-4">
            <CompleterIA
              poste={dossier.poste}
              profil={extra.profil}
              competences={lignes(extra.competences)}
              experiences={experiencesDe(dossier, extra)}
              formations={dossier.formations}
              onAppliquer={appliquerIA}
            />

            <div className="rounded-xl border border-[#e7eae6] bg-white p-5">
              <h2 className="text-[16px] font-semibold text-[#23352d]">Coordonnées et profil</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="tel" className={etiquette}>Téléphone</label>
                  <input id="tel" value={extra.telephone} onChange={(e) => changer("telephone", e.target.value)} placeholder="+224 6.. .. .. .." inputMode="tel" autoComplete="off" className={champ} />
                </div>
                <div>
                  <label htmlFor="adr" className={etiquette}>Quartier, commune</label>
                  <input id="adr" value={extra.adresse} onChange={(e) => changer("adresse", e.target.value)} placeholder="Ex. Ratoma, Conakry" autoComplete="off" className={champ} />
                </div>
                <div>
                  <label htmlFor="mob" className={etiquette}>Prêt à travailler à</label>
                  <input id="mob" value={extra.mobilite} onChange={(e) => changer("mobilite", e.target.value)} placeholder="Ex. Conakry, Boké" autoComplete="off" className={champ} />
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="profil" className="text-[13px] font-medium text-[#34443b]">Profil (3 à 4 lignes)</label>
                  <Dictee onTexte={(t) => changer("profil", `${extra.profil}${extra.profil ? " " : ""}${t}`)} />
                </div>
                <textarea id="profil" rows={3} maxLength={1500} value={extra.profil} onChange={(e) => changer("profil", e.target.value)} placeholder="Ex. Comptable avec 5 ans d’expérience… Objectif : …" className={zoneTexte} />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="comp" className="text-[13px] font-medium text-[#34443b]">Compétences (une par ligne)</label>
                    <Dictee onTexte={(t) => changer("competences", `${extra.competences}${extra.competences ? "\n" : ""}${t}`)} />
                  </div>
                  <textarea id="comp" rows={5} value={extra.competences} onChange={(e) => changer("competences", e.target.value)} className={zoneTexte} />
                </div>
                <div>
                  <label htmlFor="lang" className={etiquette}>Langues (une par ligne : langue — niveau)</label>
                  <textarea id="lang" rows={5} value={extra.langues} onChange={(e) => changer("langues", e.target.value)} placeholder={"Français — Courant\nSoussou — Langue maternelle"} className={zoneTexte} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#e7eae6] bg-white p-5">
              <h2 className="text-[16px] font-semibold text-[#23352d]">Missions par expérience</h2>
              {dossier.experiences.length === 0 && (
                <p className="mt-2 text-sm text-[#89958e]">Aucune expérience dans ce dossier.</p>
              )}
              {dossier.experiences.map((e, i) => (
                <div key={i} className="mt-4 border-t border-[#f0f2f0] pt-4 first-of-type:border-0 first-of-type:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#23352d]">
                      {e.titre} <span className="font-normal text-[#89958e]">— {e.entreprise} · {e.dateDebut || "?"} – {e.dateFin || "en cours"}</span>
                    </p>
                    <button type="button" onClick={() => ameliorerMission(i)} disabled={enCours !== null || (extra.missions[i] ?? "").trim().length < 10} className="text-xs font-medium text-[#315d47] underline disabled:no-underline disabled:opacity-40">
                      {enCours === `mission-${i}` ? "Réécriture…" : "Améliorer avec l’IA"}
                    </button>
                  </div>
                  <textarea aria-label={`Missions : ${e.titre}`} rows={4} value={extra.missions[i] ?? ""} onChange={(ev) => changerMission(i, ev.target.value)} placeholder="- Une mission par ligne, qui commence par un verbe" className={`${zoneTexte} mt-2`} />
                  {annuler?.index === i && (
                    <button type="button" onClick={() => { changerMission(i, annuler.texte); setAnnuler(null); }} className="mt-1 text-xs text-[#a34c3b] underline">
                      Revenir au texte d’avant
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#e7eae6] bg-white p-5">
              <button type="button" onClick={() => setPlus((v) => !v)} aria-expanded={plus} className="flex w-full items-center justify-between text-left">
                <span className="text-[15px] font-semibold text-[#23352d]">Plus de rubriques</span>
                <span className="text-xs text-[#526158]">Certifications, références, photo {plus ? "▲" : "▼"}</span>
              </button>
              {plus && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="compl" className={etiquette}>Certifications, outils, permis</label>
                    <textarea id="compl" rows={4} value={extra.complements} onChange={(e) => changer("complements", e.target.value)} className={zoneTexte} />
                  </div>
                  <div>
                    <label htmlFor="refs" className={etiquette}>Références (avec leur accord) : Nom — Fonction — Téléphone</label>
                    <textarea id="refs" rows={4} value={extra.references} onChange={(e) => changer("references", e.target.value)} className={zoneTexte} />
                  </div>
                  <div>
                    <label htmlFor="photo" className={etiquette}>Photo (1 Mo max, reste sur cet appareil)</label>
                    <input id="photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => choisirPhoto(e.target.files?.[0])} className="block w-full text-sm" />
                    {extra.photo && <button type="button" onClick={() => changer("photo", "")} className="mt-2 text-xs text-[#a34c3b] underline">Retirer la photo</button>}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Étape 3 : Présentation */}
        {etape === 2 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#e7eae6] bg-white p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="domaine" className={etiquette}>Domaine</label>
                  <select id="domaine" value={extra.domaine} onChange={(e) => changer("domaine", e.target.value)} className={champ}>
                    {DOMAINES.map(([v, l]) => <option key={v} value={v}>{l}{v === suggestion ? " (suggéré)" : ""}</option>)}
                  </select>
                </div>
                <div>
                  <span className={etiquette}>Langue du CV</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(["fr", "en"] as const).map((l) => (
                      <button key={l} type="button" onClick={() => setLangue(l)} aria-pressed={langue === l} className={`h-11 rounded-lg border text-sm ${langue === l ? "border-[#315d47] bg-[#eaf4ef] font-medium text-[#23352d]" : "border-[#dfe5df] text-[#526158]"}`}>
                        {l === "fr" ? "Français" : "Anglais (IA)"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <p className={`${etiquette} mt-4`}>Formule</p>
              <div className="grid gap-2 sm:grid-cols-4">
                {FORMULES.map(([v, l, desc]) => (
                  <button key={v} type="button" onClick={() => changer("formule", v)} aria-pressed={extra.formule === v} className={`rounded-lg border p-3 text-left transition ${extra.formule === v ? "border-[#315d47] bg-[#f7faf6] ring-2 ring-[#eaf4ef]" : "border-[#e7eae6] hover:border-[#a9c1ae]"}`}>
                    <span className="block text-sm font-medium text-[#23352d]">{l}</span>
                    <span className="text-[11px] text-[#89958e]">{desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div ref={zone} className="overflow-hidden rounded-xl border border-[#e7eae6] bg-[#f6f7f5]" style={{ height: apercu ? 1123 * echelle : 160 }}>
              {apercu ? (
                <iframe title="Aperçu du CV" sandbox="" srcDoc={apercu} style={{ width: 794, height: 1123, border: 0, transform: `scale(${echelle})`, transformOrigin: "top left", background: "#fff" }} />
              ) : (
                <p className="p-6 text-sm text-[#89958e]">{enCours === "html" ? (langue === "en" ? "Traduction et aperçu…" : "Préparation de l’aperçu…") : "L’aperçu s’affiche ici."}</p>
              )}
            </div>
          </div>
        )}

        {/* Étape 4 : Envoi */}
        {etape === 3 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#e7eae6] bg-white p-5">
              <h2 className="text-[16px] font-semibold text-[#23352d]">Le CV est prêt</h2>
              <p className="mt-1 text-xs text-[#89958e]">
                {FORMULES.find(([v]) => v === extra.formule)?.[1]} · {DOMAINES.find(([v]) => v === extra.domaine)?.[1]} · {langue === "fr" ? "Français" : "Anglais"}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <button type="button" onClick={() => exporter("pdf")} disabled={enCours !== null} className={bouton}>{enCours === "pdf" ? "PDF…" : "Télécharger le PDF"}</button>
                <button type="button" onClick={() => exporter("docx")} disabled={enCours !== null} className={boutonClair}>{enCours === "docx" ? "Word…" : "Télécharger le Word"}</button>
                <button type="button" onClick={partager} disabled={enCours !== null} className={boutonClair}>{enCours === "partage" ? "Préparation…" : "Envoyer (WhatsApp…)"}</button>
              </div>
            </div>
            <AdapterOffre
              poste={dossier.poste}
              profil={extra.profil}
              competences={lignes(extra.competences)}
              experiences={cv.experiences.map((e) => ({ poste: e.poste, description: e.description ?? "" }))}
              onOrdonner={(liste) => changer("competences", liste.join("\n"))}
            />
            <LettreIA prenom={dossier.prenom} nom={dossier.nom} poste={dossier.poste} experiences={experiencesDe(dossier, extra)} formations={dossier.formations} />
          </div>
        )}
      </div>

      {/* Navigation fixe en bas (pratique sur téléphone) */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[#e7eae6] bg-white/95 px-5 py-3 backdrop-blur md:left-[248px]">
        <div className="mx-auto flex max-w-[920px] items-center justify-between gap-3">
          <button type="button" onClick={() => allerA(etape - 1)} disabled={etape === 0 || enCours === "save"} className={boutonClair}>Retour</button>
          <span className="text-xs text-[#89958e]">
            {enCours === "save" ? "Enregistrement…" : modifie ? "Modifications non enregistrées" : "À jour"}
          </span>
          {etape < ETAPES.length - 1 ? (
            <button type="button" onClick={() => allerA(etape + 1)} disabled={enCours === "save"} className={bouton}>Continuer</button>
          ) : (
            <button type="button" onClick={() => enregistrer()} disabled={enCours !== null || !modifie} className={bouton}>Enregistrer</button>
          )}
        </div>
      </div>
    </section>
  );
}
