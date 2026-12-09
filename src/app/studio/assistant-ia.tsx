"use client";

import { useState } from "react";
import type { Dossier } from "@/lib/dossiers";

type Etat = { texte: string; erreur: string | null; chargement: boolean };
const vide: Etat = { texte: "", erreur: null, chargement: false };

async function appelerIA(payload: Record<string, unknown>): Promise<string> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Erreur IA");
  return data.text as string;
}

export default function AssistantIA({ dossiers }: { dossiers: Dossier[] }) {
  const [index, setIndex] = useState(0);
  const [expIndex, setExpIndex] = useState(0);
  const [offre, setOffre] = useState("");
  const [amelio, setAmelio] = useState<Etat>(vide);
  const [lettre, setLettre] = useState<Etat>(vide);
  const [copie, setCopie] = useState<string | null>(null);

  const dossier = dossiers[index];
  const experience = dossier?.experiences[expIndex];
  const descriptionOk = (experience?.description ?? "").trim().length >= 10;

  function changerClient(valeur: number) {
    setIndex(valeur);
    setExpIndex(0);
    setAmelio(vide);
    setLettre(vide);
  }

  async function ameliorer() {
    if (!dossier || !experience) return;
    setAmelio({ texte: "", erreur: null, chargement: true });
    try {
      const texte = await appelerIA({
        tache: "ameliorer",
        poste: dossier.poste,
        texte: experience.description,
      });
      setAmelio({ texte, erreur: null, chargement: false });
    } catch (e) {
      setAmelio({
        texte: "",
        erreur: e instanceof Error ? e.message : "Erreur IA",
        chargement: false,
      });
    }
  }

  async function genererLettre() {
    if (!dossier) return;
    setLettre({ texte: "", erreur: null, chargement: true });
    try {
      const texte = await appelerIA({
        tache: "lettre",
        poste: dossier.poste,
        experiences: dossier.experiences.map((e) => ({
          titre: e.titre,
          entreprise: e.entreprise,
          dateDebut: e.dateDebut,
          dateFin: e.dateFin,
          description: e.description,
        })),
        formations: dossier.formations.map((f) => ({
          diplome: f.diplome,
          etablissement: f.etablissement,
          dateDebut: f.dateDebut,
          dateFin: f.dateFin,
        })),
        offre,
      });
      // Le nom du client n'est jamais envoyé à l'IA : on le remet ici.
      const signe = texte
        .split("[PRÉNOM NOM]")
        .join(`${dossier.prenom} ${dossier.nom}`);
      setLettre({ texte: signe, erreur: null, chargement: false });
    } catch (e) {
      setLettre({
        texte: "",
        erreur: e instanceof Error ? e.message : "Erreur IA",
        chargement: false,
      });
    }
  }

  async function copier(cle: string, texte: string) {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(cle);
      setTimeout(() => setCopie(null), 2000);
    } catch {
      setCopie(null);
    }
  }

  const champ =
    "h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]";
  const bouton =
    "inline-flex h-10 items-center justify-center rounded-lg bg-[#315d47] px-4 text-sm font-medium text-white transition hover:bg-[#274d3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315d47] disabled:cursor-not-allowed disabled:opacity-50";
  const boutonClair =
    "inline-flex h-9 items-center justify-center rounded-lg border border-[#dfe5df] bg-white px-3 text-xs font-medium text-[#34443b] transition hover:border-[#a9c1ae]";

  return (
    <section
      aria-labelledby="assistant-ia-heading"
      className="min-w-0 px-5 pb-10 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px] rounded-xl border border-[#e7eae6] bg-white p-5 shadow-[0_2px_8px_rgba(29,48,38,0.03)] sm:p-6">
        <h2
          id="assistant-ia-heading"
          className="text-[15px] font-semibold text-[#2c3b33]"
        >
          Assistant IA
        </h2>
        <p className="mt-1 text-xs text-[#89958e]">
          Les e-mails et téléphones sont retirés avant l’envoi. Relisez toujours
          : l’IA peut se tromper. Rien n’est enregistré automatiquement.
        </p>

        {dossiers.length === 0 ? (
          <p className="mt-4 text-sm text-[#78877f]">
            Aucun dossier client disponible.
          </p>
        ) : (
          <>
            <label
              htmlFor="ia-client"
              className="mb-2 mt-5 block text-[13px] font-medium text-[#34443b]"
            >
              Client
            </label>
            <select
              id="ia-client"
              value={index}
              onChange={(e) => changerClient(Number(e.target.value))}
              className={champ}
            >
              {dossiers.map((d, i) => (
                <option key={`${d.email}-${i}`} value={i}>
                  {d.prenom} {d.nom} — {d.poste}
                </option>
              ))}
            </select>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="text-[13px] font-semibold text-[#2c3b33]">
                  Améliorer une expérience
                </h3>
                {dossier.experiences.length === 0 ? (
                  <p className="mt-2 text-xs text-[#89958e]">
                    Ce client n’a aucune expérience renseignée.
                  </p>
                ) : (
                  <>
                    <label htmlFor="ia-exp" className="sr-only">
                      Expérience à améliorer
                    </label>
                    <select
                      id="ia-exp"
                      value={expIndex}
                      onChange={(e) => {
                        setExpIndex(Number(e.target.value));
                        setAmelio(vide);
                      }}
                      className={`${champ} mt-2`}
                    >
                      {dossier.experiences.map((e, i) => (
                        <option key={`${e.titre}-${i}`} value={i}>
                          {e.titre} — {e.entreprise}
                        </option>
                      ))}
                    </select>
                    {!descriptionOk && (
                      <p className="mt-2 text-xs text-[#ad722c]">
                        Cette expérience n’a pas de description à reformuler.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={ameliorer}
                      disabled={!descriptionOk || amelio.chargement}
                      className={`${bouton} mt-3`}
                    >
                      {amelio.chargement ? "Rédaction…" : "Proposer une reformulation"}
                    </button>
                    {amelio.erreur && (
                      <p role="alert" className="mt-3 text-sm text-red-700">
                        {amelio.erreur}
                      </p>
                    )}
                    {amelio.texte && (
                      <div className="mt-3 rounded-lg border border-[#e7eae6] bg-[#f7faf6] p-3">
                        <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-[#26342e]">
                          {amelio.texte}
                        </pre>
                        <button
                          type="button"
                          onClick={() => copier("amelio", amelio.texte)}
                          className={`${boutonClair} mt-3`}
                        >
                          {copie === "amelio" ? "Copié" : "Copier"}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div>
                <h3 className="text-[13px] font-semibold text-[#2c3b33]">
                  Lettre de motivation (formule Premium)
                </h3>
                <label
                  htmlFor="ia-offre"
                  className="mb-2 mt-2 block text-xs text-[#78877f]"
                >
                  Offre d’emploi visée (facultatif, collez le texte)
                </label>
                <textarea
                  id="ia-offre"
                  value={offre}
                  onChange={(e) => setOffre(e.target.value)}
                  rows={4}
                  maxLength={2500}
                  className="w-full rounded-lg border border-[#dfe5df] bg-white p-3 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                />
                <button
                  type="button"
                  onClick={genererLettre}
                  disabled={lettre.chargement}
                  className={`${bouton} mt-3`}
                >
                  {lettre.chargement ? "Rédaction…" : "Générer la lettre"}
                </button>
                {lettre.erreur && (
                  <p role="alert" className="mt-3 text-sm text-red-700">
                    {lettre.erreur}
                  </p>
                )}
                {lettre.texte && (
                  <div className="mt-3 rounded-lg border border-[#e7eae6] bg-[#f7faf6] p-3">
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-[#26342e]">
                      {lettre.texte}
                    </pre>
                    <button
                      type="button"
                      onClick={() => copier("lettre", lettre.texte)}
                      className={`${boutonClair} mt-3`}
                    >
                      {copie === "lettre" ? "Copié" : "Copier"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
