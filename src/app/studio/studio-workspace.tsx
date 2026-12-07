"use client";

import { useRef, useState } from "react";
import type { Dossier } from "@/lib/dossiers";

const templates = [
  {
    name: "Moderne",
    description: "Épuré et structuré",
  },
  {
    name: "Sobre",
    description: "Simple et classique",
  },
  {
    name: "Classique",
    description: "Traditionnel et lisible",
  },
] as const;

type TemplateName = (typeof templates)[number]["name"];

const previewStyles: Record<
  TemplateName,
  {
    article: string;
    header: string;
    eyebrow: string;
    name: string;
    role: string;
    contact: string;
    section: string;
    detail: string;
  }
> = {
  Moderne: {
    article: "border-[#e7eae6] bg-white font-sans text-left",
    header: "border-b border-[#e7eae6] pb-5",
    eyebrow: "text-[#47785b]",
    name: "text-[#23352d]",
    role: "text-[#78877f]",
    contact: "text-[#89958e]",
    section: "text-[#315d47]",
    detail: "text-[#89958e]",
  },
  Sobre: {
    article: "border-[#dfe2e4] bg-white font-serif text-center",
    header: "border-b border-[#cfd4d8] pb-5",
    eyebrow: "text-[#737b82]",
    name: "text-[#262b30]",
    role: "text-[#565e65]",
    contact: "text-[#737b82]",
    section: "text-[#454d54]",
    detail: "text-[#626a70]",
  },
  Classique: {
    article: "border-[#263c5a] bg-white font-serif text-left",
    header: "col-span-2 bg-[#263c5a] p-6 text-white sm:p-7",
    eyebrow: "text-[#c9d7ea]",
    name: "text-white",
    role: "text-[#e0e8f2]",
    contact: "text-[#344b6a]",
    section: "text-[#263c5a]",
    detail: "text-[#53657a]",
  },
};

export default function StudioWorkspace({
  dossiers,
}: {
  dossiers: Dossier[];
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    dossiers.length > 0 ? 0 : null,
  );
  const selectedDossier =
    selectedIndex === null ? undefined : dossiers[selectedIndex];
  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplateName>("Moderne");
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const previewRef = useRef<HTMLElement>(null);
  const styles = previewStyles[selectedTemplate];

  async function downloadPdf() {
    if (!previewRef.current || !selectedDossier) return;

    setIsExporting(true);
    setExportError(null);
    try {
      const { default: html2pdf } = await import("html2pdf.js");
      const filename = `CV-${selectedDossier.prenom}-${selectedDossier.nom}`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9-]/g, "-");

      await html2pdf()
        .set({
          filename: `${filename}.pdf`,
          margin: 10,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(previewRef.current)
        .save();
    } catch (error) {
      setExportError(
        error instanceof Error
          ? `La génération du PDF a échoué : ${error.message}`
          : "La génération du PDF a échoué.",
      );
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-[1180px]">
        <header className="mb-8">
          <p className="mb-2 text-xs font-medium text-[#78877f]">
            FDT Services <span className="px-1 text-[#b2bbb5]">/</span> Création
          </p>
          <h1 className="text-[26px] font-semibold tracking-tight text-[#23352d] sm:text-[30px]">
            Studio de Création CV
          </h1>
          <p className="mt-1.5 text-sm text-[#78877f]">
            Choisissez un client et un modèle pour visualiser son CV avec les
            informations enregistrées.
          </p>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section
            aria-labelledby="client-select-heading"
            className="rounded-xl border border-[#e7eae6] bg-white p-5 shadow-[0_2px_8px_rgba(29,48,38,0.03)] sm:p-6"
          >
            <div className="mb-6">
              <h2
                id="client-select-heading"
                className="text-[15px] font-semibold text-[#2c3b33]"
              >
                Choisir un client
              </h2>
              <label
                htmlFor="client-select"
                className="mb-2 mt-3 block text-[13px] font-medium text-[#34443b]"
              >
                Client et dossier
              </label>
              <select
                id="client-select"
                value={selectedIndex ?? ""}
                onChange={(event) =>
                  setSelectedIndex(
                    event.target.value === ""
                      ? null
                      : Number(event.target.value),
                  )
                }
                disabled={dossiers.length === 0}
                className="h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef] disabled:cursor-not-allowed disabled:bg-[#f7f8f6] disabled:text-[#89958e]"
              >
                {dossiers.length === 0 ? (
                  <option value="">Aucun dossier client disponible</option>
                ) : (
                  dossiers.map((dossier, index) => (
                    <option key={`${dossier.email}-${index}`} value={index}>
                      {dossier.prenom} {dossier.nom} — {dossier.poste}
                    </option>
                  ))
                )}
              </select>
              <p className="mt-2 text-xs text-[#89958e]">
                {dossiers.length} dossier{dossiers.length > 1 ? "s" : ""}{" "}
                disponible{dossiers.length > 1 ? "s" : ""}
              </p>
            </div>

            <div className="mb-5">
              <h2
                id="templates-heading"
                className="text-[15px] font-semibold text-[#2c3b33]"
              >
                Choisir un modèle
              </h2>
              <p className="mt-1 text-xs text-[#89958e]">
                Trois styles de présentation pour commencer.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {templates.map((template) => (
                <button
                  type="button"
                  key={template.name}
                  aria-pressed={selectedTemplate === template.name}
                  onClick={() => setSelectedTemplate(template.name)}
                  className={`rounded-lg border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315d47] ${
                    selectedTemplate === template.name
                      ? "border-[#6f987d] bg-[#f7faf6] ring-2 ring-[#eaf4ef]"
                      : "border-[#e7eae6] bg-white hover:border-[#a9c1ae]"
                  }`}
                >
                  <div
                    className={`mb-3 flex h-24 gap-2 rounded-md border border-[#edf0ed] bg-white p-2 ${
                      template.name === "Sobre"
                        ? "font-serif"
                        : template.name === "Classique"
                          ? "font-serif"
                          : ""
                    }`}
                    aria-hidden="true"
                  >
                    <div
                      className={`w-1/3 rounded-sm p-1.5 ${
                        template.name === "Classique"
                          ? "bg-[#263c5a]"
                          : template.name === "Sobre"
                            ? "bg-[#f0f1f2]"
                            : "bg-[#eaf4ef]"
                      }`}
                    >
                      <div
                        className={`mb-2 h-2 w-3/4 rounded-sm ${
                          template.name === "Classique"
                            ? "bg-[#c9d7ea]"
                            : template.name === "Sobre"
                              ? "bg-[#737b82]"
                              : "bg-[#6f987d]"
                        }`}
                      />
                      <div className="space-y-1">
                        <div className="h-1 w-full rounded-sm bg-[#dfe5df]" />
                        <div className="h-1 w-4/5 rounded-sm bg-[#dfe5df]" />
                      </div>
                    </div>
                    <div className="flex-1 py-1">
                      <div
                        className={`mb-2 h-2 w-2/3 rounded-sm ${
                          template.name === "Classique"
                            ? "bg-[#263c5a]"
                            : template.name === "Sobre"
                              ? "bg-[#454d54]"
                              : "bg-[#34443b]"
                        }`}
                      />
                      <div className="space-y-1.5">
                        <div className="h-1 w-full rounded-sm bg-[#e7eae6]" />
                        <div className="h-1 w-5/6 rounded-sm bg-[#e7eae6]" />
                        <div className="h-1 w-4/5 rounded-sm bg-[#e7eae6]" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-[13px] font-medium text-[#34443b]">
                    {template.name}
                    {selectedTemplate === template.name && (
                      <span className="ml-2 text-[10px] font-medium text-[#47785b]">
                        Sélectionné
                      </span>
                    )}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#89958e]">
                    {template.description}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="preview-heading"
            className="overflow-hidden rounded-xl border border-[#e7eae6] bg-white shadow-[0_2px_8px_rgba(29,48,38,0.03)]"
          >
            <div className="flex items-center justify-between border-b border-[#edf0ed] px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="preview-heading"
                  className="text-[15px] font-semibold text-[#2c3b33]"
                >
                  Aperçu du modèle
                </h2>
                <p className="mt-1 text-xs text-[#89958e]">
                  {selectedDossier
                    ? `${selectedDossier.prenom} ${selectedDossier.nom}`
                    : "Sélectionnez un client pour afficher son CV"}
                </p>
              </div>
              <button
                type="button"
                onClick={downloadPdf}
                disabled={!selectedDossier || isExporting}
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-[#315d47] px-3 text-xs font-medium text-white transition hover:bg-[#274d3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315d47] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isExporting ? "Génération…" : "Télécharger en PDF"}
              </button>
            </div>
            <p className="border-b border-[#edf0ed] px-5 py-2 text-right text-[10px] font-medium text-[#47785b] sm:px-6">
              Modèle {selectedTemplate}
            </p>
            {exportError && (
              <p role="alert" className="px-5 pt-3 text-sm text-red-700 sm:px-6">
                {exportError}
              </p>
            )}
            <div className="bg-[#f6f7f5] p-5 sm:p-8">
              <article
                ref={previewRef}
                className={`mx-auto grid max-w-[440px] overflow-hidden shadow-[0_3px_12px_rgba(29,48,38,0.05)] ${
                  selectedTemplate === "Classique"
                    ? "grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)]"
                    : "grid-cols-1"
                } ${styles.article}`}
              >
                <header
                  className={`${styles.header} ${
                    selectedTemplate === "Sobre" ? "text-center" : ""
                  }`}
                >
                  <p
                    className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${styles.eyebrow}`}
                  >
                    Curriculum vitæ
                  </p>
                  <h3
                    className={`mt-2 text-xl font-semibold tracking-tight ${styles.name}`}
                  >
                    {selectedDossier
                      ? `${selectedDossier.prenom} ${selectedDossier.nom}`
                      : "Aucun client sélectionné"}
                  </h3>
                  {selectedDossier && (
                    <p className={`mt-1 text-xs ${styles.role}`}>
                      {selectedDossier.poste}
                    </p>
                  )}
                  {selectedTemplate !== "Classique" && selectedDossier && (
                    <p className={`mt-3 break-all text-[10px] ${styles.contact}`}>
                      {selectedDossier.email}
                    </p>
                  )}
                </header>
                {selectedTemplate === "Classique" && selectedDossier && (
                  <aside className="bg-[#eef2f7] p-4">
                    <h4 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#263c5a]">
                      Coordonnées
                    </h4>
                    <p className={`mt-2 break-all text-[10px] ${styles.contact}`}>
                      {selectedDossier.email}
                    </p>
                    <section className="mt-6">
                      <h4
                        className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${styles.section}`}
                      >
                        Formation
                      </h4>
                      {selectedDossier.formations.length ? (
                        <div className="mt-2 space-y-3">
                          {selectedDossier.formations.map((formation, index) => (
                            <article key={`${formation.diplome}-${index}`}>
                              <p className="text-[10px] font-semibold text-[#263c5a]">
                                {formation.diplome}
                              </p>
                              <p
                                className={`mt-1 text-[10px] leading-4 ${styles.detail}`}
                              >
                                {formation.etablissement}
                              </p>
                              <p
                                className={`mt-1 text-[10px] leading-4 ${styles.detail}`}
                              >
                                {formation.dateDebut}
                                {formation.dateFin
                                  ? ` – ${formation.dateFin}`
                                  : ""}
                              </p>
                            </article>
                          ))}
                        </div>
                      ) : (
                        <p
                          className={`mt-2 text-[10px] leading-4 ${styles.detail}`}
                        >
                          Non renseignée
                        </p>
                      )}
                    </section>
                  </aside>
                )}
                <div
                  className={`space-y-5 p-6 sm:p-9 ${
                    selectedTemplate === "Classique" ? "p-4 sm:p-5" : ""
                  }`}
                >
                  <section>
                    <h4
                      className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${styles.section}`}
                    >
                      Expérience professionnelle
                    </h4>
                    {selectedDossier?.experiences.length ? (
                      <div className="mt-3 space-y-4">
                        {selectedDossier.experiences.map((experience, index) => (
                          <article key={`${experience.titre}-${index}`}>
                            <h5 className={`text-xs font-semibold ${styles.name}`}>
                              {experience.titre}
                            </h5>
                            <p className={`mt-1 text-[10px] ${styles.detail}`}>
                              {experience.entreprise}
                              {experience.dateDebut &&
                                ` · ${experience.dateDebut}`}
                              {experience.dateFin
                                ? ` – ${experience.dateFin}`
                                : experience.dateDebut
                                  ? " – En cours"
                                  : ""}
                            </p>
                            {experience.description && (
                              <p
                                className={`mt-2 whitespace-pre-wrap text-xs leading-5 ${styles.detail}`}
                              >
                                {experience.description}
                              </p>
                            )}
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className={`mt-3 text-xs leading-5 ${styles.detail}`}>
                        Aucune expérience renseignée.
                      </p>
                    )}
                  </section>
                  {selectedTemplate !== "Classique" && (
                    <section>
                      <h4
                        className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${styles.section}`}
                      >
                        Formation
                      </h4>
                      {selectedDossier?.formations.length ? (
                        <div className="mt-3 space-y-4">
                          {selectedDossier.formations.map((formation, index) => (
                            <article key={`${formation.diplome}-${index}`}>
                              <h5
                                className={`text-xs font-semibold ${styles.name}`}
                              >
                                {formation.diplome}
                              </h5>
                              <p className={`mt-1 text-[10px] ${styles.detail}`}>
                                {formation.etablissement}
                                {formation.dateDebut &&
                                  ` · ${formation.dateDebut}`}
                                {formation.dateFin
                                  ? ` – ${formation.dateFin}`
                                  : ""}
                              </p>
                              {formation.description && (
                                <p
                                  className={`mt-2 whitespace-pre-wrap text-xs leading-5 ${styles.detail}`}
                                >
                                  {formation.description}
                                </p>
                              )}
                            </article>
                          ))}
                        </div>
                      ) : (
                        <p className={`mt-3 text-xs leading-5 ${styles.detail}`}>
                          Aucune formation renseignée.
                        </p>
                      )}
                    </section>
                  )}
                </div>
              </article>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
