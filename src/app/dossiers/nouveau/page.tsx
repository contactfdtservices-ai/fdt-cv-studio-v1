"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Experience, Formation } from "@/lib/dossiers";

const fields = [
  {
    id: "nom",
    label: "Nom",
    type: "text",
    autoComplete: "family-name",
  },
  {
    id: "prenom",
    label: "Prénom",
    type: "text",
    autoComplete: "given-name",
  },
] as const;

const TAILLE_MAX_PDF = 5 * 1024 * 1024;

export default function NouveauDossierPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [fichierNom, setFichierNom] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const savedExperiences = experiences.filter((experience) =>
      Object.values(experience).some((value) => value.trim() !== ""),
    );
    const savedFormations = formations.filter((formation) =>
      Object.values(formation).some((value) => value.trim() !== ""),
    );

    const brut = formData.get("cv");
    const pdf = brut instanceof File && brut.size > 0 ? brut : null;
    if (pdf && (pdf.type !== "application/pdf" || pdf.size > TAILLE_MAX_PDF)) {
      setFeedback({
        type: "error",
        message: "Le CV doit être un PDF de 5 Mo maximum.",
      });
      setIsSaving(false);
      return;
    }

    try {
      const ligne = {
        nom: formData.get("nom"),
        prenom: formData.get("prenom"),
        email: formData.get("email"),
        poste: formData.get("poste"),
        statut: "En cours",
        experiences: savedExperiences,
        formations: savedFormations,
      };
      // On ne redemande l'id que si un PDF est à rattacher (évite toute dépendance inutile aux droits de lecture).
      const requete = supabase.from("dossiers").insert(ligne);
      const { data, error } = pdf
        ? await requete.select("id").single()
        : { data: null, error: (await requete).error };

      if (error) {
        setFeedback({
          type: "error",
          message: `Échec de l’enregistrement : ${error.message}`,
        });
        return;
      }

      let avertissement = "";
      if (pdf) {
        const id = (data as { id?: string } | null)?.id;
        if (!id) {
          avertissement = " Le PDF n’a pas pu être rattaché (identifiant du dossier introuvable).";
        } else {
          const chemin = `${id}.pdf`;
          const depot = await supabase.storage
            .from("cv-clients")
            .upload(chemin, pdf, { contentType: "application/pdf", upsert: false });
          if (depot.error) {
            avertissement = ` Le PDF n’a pas été importé : ${depot.error.message}`;
          } else {
            const maj = await supabase
              .from("dossiers")
              .update({ cv_path: chemin })
              .eq("id", id);
            if (maj.error) {
              avertissement = ` PDF importé, mais non référencé dans le dossier : ${maj.error.message}`;
            }
          }
        }
      }

      form.reset();
      setFichierNom("");
      setExperiences([]);
      setFormations([]);
      setFeedback({
        type: avertissement ? "error" : "success",
        message: `Le dossier a été enregistré avec succès.${avertissement}`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? `Échec de la connexion à Supabase : ${error.message}`
            : "Une erreur inattendue a empêché l’enregistrement du dossier.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-[920px]">
        <p className="mb-2 text-xs font-medium text-[#78877f]">
          <Link href="/" className="transition hover:text-[#315d47]">
            FDT Services
          </Link>{" "}
          <span className="px-1 text-[#b2bbb5]">/</span> Nouveau dossier
        </p>

        <header className="mb-8">
          <h1 className="text-[26px] font-semibold tracking-tight text-[#23352d] sm:text-[30px]">
            Créer un dossier
          </h1>
          <p className="mt-1.5 text-sm text-[#78877f]">
            Renseignez les informations du client et ajoutez son CV si vous le
            souhaitez.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#e7eae6] bg-white shadow-[0_2px_8px_rgba(29,48,38,0.03)]"
        >
          <section
            aria-labelledby="client-heading"
            className="border-b border-[#edf0ed] px-5 py-6 sm:px-8 sm:py-7"
          >
            <div className="mb-6">
              <h2
                id="client-heading"
                className="text-[15px] font-semibold text-[#2c3b33]"
              >
                Informations du client
              </h2>
              <p className="mt-1 text-xs text-[#89958e]">
                Les champs marqués d’un * sont obligatoires.
              </p>
            </div>

            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.id}>
                  <label
                    htmlFor={field.id}
                    className="mb-2 block text-[13px] font-medium text-[#34443b]"
                  >
                    {field.label} <span className="text-[#b45f4a]">*</span>
                  </label>
                  <input
                    id={field.id}
                    name={field.id}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    required
                    className="h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                    placeholder={`Saisir le ${field.label.toLowerCase()}`}
                  />
                </div>
              ))}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[13px] font-medium text-[#34443b]"
                >
                  Email <span className="text-[#b45f4a]">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                  placeholder="exemple@domaine.fr"
                />
              </div>

              <div>
                <label
                  htmlFor="poste"
                  className="mb-2 block text-[13px] font-medium text-[#34443b]"
                >
                  Poste ciblé <span className="text-[#b45f4a]">*</span>
                </label>
                <input
                  id="poste"
                  name="poste"
                  type="text"
                  autoComplete="organization-title"
                  required
                  className="h-11 w-full rounded-lg border border-[#dfe5df] bg-white px-3.5 text-sm text-[#26342e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                  placeholder="Ex. Assistante de direction"
                />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="experiences-heading"
            className="border-t border-[#edf0ed] px-5 py-6 sm:px-8 sm:py-7"
          >
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2
                  id="experiences-heading"
                  className="text-[15px] font-semibold text-[#2c3b33]"
                >
                  Expériences professionnelles
                </h2>
                <p className="mt-1 text-xs text-[#89958e]">
                  Ajoutez une ou plusieurs expériences du client.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setExperiences((current) => [
                    ...current,
                    {
                      titre: "",
                      entreprise: "",
                      dateDebut: "",
                      dateFin: "",
                      description: "",
                    },
                  ])
                }
                className="inline-flex h-9 items-center justify-center self-start rounded-lg border border-[#cbd8ce] px-3 text-xs font-medium text-[#315d47] transition hover:bg-[#f7faf6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f987d]"
              >
                + Ajouter une expérience
              </button>
            </div>

            {experiences.length === 0 ? (
              <p className="rounded-lg bg-[#f7f8f6] px-4 py-3 text-xs text-[#89958e]">
                Aucune expérience ajoutée.
              </p>
            ) : (
              <div className="space-y-4">
                {experiences.map((experience, index) => (
                  <fieldset
                    key={index}
                    className="rounded-lg border border-[#e7eae6] p-4 sm:p-5"
                  >
                    <legend className="px-1 text-xs font-medium text-[#526158]">
                      Expérience {index + 1}
                    </legend>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`experience-titre-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Titre du poste *
                        </label>
                        <input
                          id={`experience-titre-${index}`}
                          value={experience.titre}
                          onChange={(event) =>
                            setExperiences((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, titre: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          required
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                          placeholder="Ex. Assistante de direction"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`experience-entreprise-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Entreprise *
                        </label>
                        <input
                          id={`experience-entreprise-${index}`}
                          value={experience.entreprise}
                          onChange={(event) =>
                            setExperiences((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, entreprise: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          required
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                          placeholder="Nom de l’entreprise"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`experience-date-debut-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Date de début *
                        </label>
                        <input
                          id={`experience-date-debut-${index}`}
                          type="month"
                          value={experience.dateDebut}
                          onChange={(event) =>
                            setExperiences((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, dateDebut: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          required
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`experience-date-fin-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Date de fin
                        </label>
                        <input
                          id={`experience-date-fin-${index}`}
                          type="month"
                          value={experience.dateFin}
                          onChange={(event) =>
                            setExperiences((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, dateFin: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          min={experience.dateDebut || undefined}
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`experience-description-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Description
                        </label>
                        <textarea
                          id={`experience-description-${index}`}
                          value={experience.description}
                          onChange={(event) =>
                            setExperiences((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, description: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          rows={3}
                          className="w-full rounded-lg border border-[#dfe5df] px-3 py-2 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                          placeholder="Missions et réalisations"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setExperiences((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      className="mt-4 text-xs font-medium text-[#a34c3b] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a34c3b]"
                    >
                      Supprimer cette expérience
                    </button>
                  </fieldset>
                ))}
              </div>
            )}
          </section>

          <section
            aria-labelledby="formations-heading"
            className="border-t border-[#edf0ed] px-5 py-6 sm:px-8 sm:py-7"
          >
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2
                  id="formations-heading"
                  className="text-[15px] font-semibold text-[#2c3b33]"
                >
                  Formations
                </h2>
                <p className="mt-1 text-xs text-[#89958e]">
                  Ajoutez une ou plusieurs formations du client.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFormations((current) => [
                    ...current,
                    {
                      diplome: "",
                      etablissement: "",
                      dateDebut: "",
                      dateFin: "",
                      description: "",
                    },
                  ])
                }
                className="inline-flex h-9 items-center justify-center self-start rounded-lg border border-[#cbd8ce] px-3 text-xs font-medium text-[#315d47] transition hover:bg-[#f7faf6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f987d]"
              >
                + Ajouter une formation
              </button>
            </div>

            {formations.length === 0 ? (
              <p className="rounded-lg bg-[#f7f8f6] px-4 py-3 text-xs text-[#89958e]">
                Aucune formation ajoutée.
              </p>
            ) : (
              <div className="space-y-4">
                {formations.map((formation, index) => (
                  <fieldset
                    key={index}
                    className="rounded-lg border border-[#e7eae6] p-4 sm:p-5"
                  >
                    <legend className="px-1 text-xs font-medium text-[#526158]">
                      Formation {index + 1}
                    </legend>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`formation-diplome-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Diplôme ou formation *
                        </label>
                        <input
                          id={`formation-diplome-${index}`}
                          value={formation.diplome}
                          onChange={(event) =>
                            setFormations((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, diplome: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          required
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                          placeholder="Ex. BTS Gestion PME"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`formation-etablissement-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Établissement *
                        </label>
                        <input
                          id={`formation-etablissement-${index}`}
                          value={formation.etablissement}
                          onChange={(event) =>
                            setFormations((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? {
                                      ...item,
                                      etablissement: event.target.value,
                                    }
                                  : item,
                              ),
                            )
                          }
                          required
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                          placeholder="Nom de l’établissement"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`formation-date-debut-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Date de début *
                        </label>
                        <input
                          id={`formation-date-debut-${index}`}
                          type="month"
                          value={formation.dateDebut}
                          onChange={(event) =>
                            setFormations((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, dateDebut: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          required
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`formation-date-fin-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Date de fin
                        </label>
                        <input
                          id={`formation-date-fin-${index}`}
                          type="month"
                          value={formation.dateFin}
                          onChange={(event) =>
                            setFormations((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, dateFin: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          min={formation.dateDebut || undefined}
                          className="h-10 w-full rounded-lg border border-[#dfe5df] px-3 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`formation-description-${index}`}
                          className="mb-2 block text-[13px] font-medium text-[#34443b]"
                        >
                          Description
                        </label>
                        <textarea
                          id={`formation-description-${index}`}
                          value={formation.description}
                          onChange={(event) =>
                            setFormations((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, description: event.target.value }
                                  : item,
                              ),
                            )
                          }
                          rows={3}
                          className="w-full rounded-lg border border-[#dfe5df] px-3 py-2 text-sm text-[#26342e] outline-none focus:border-[#6f987d] focus:ring-3 focus:ring-[#eaf4ef]"
                          placeholder="Spécialité ou détails complémentaires"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormations((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      className="mt-4 text-xs font-medium text-[#a34c3b] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a34c3b]"
                    >
                      Supprimer cette formation
                    </button>
                  </fieldset>
                ))}
              </div>
            )}
          </section>

          <section
            aria-labelledby="cv-heading"
            className="border-t border-[#edf0ed] px-5 py-6 sm:px-8 sm:py-7"
          >
            <div className="mb-4">
              <h2
                id="cv-heading"
                className="text-[15px] font-semibold text-[#2c3b33]"
              >
                CV du client
              </h2>
              <p className="mt-1 text-xs text-[#89958e]">
                Ajoutez le CV existant au format PDF, 5 Mo maximum (facultatif).
              </p>
            </div>

            <label
              htmlFor="cv"
              className="group relative flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd8ce] bg-[#fbfcfa] px-5 py-7 text-center transition hover:border-[#6f987d] hover:bg-[#f7faf6] focus-within:ring-3 focus-within:ring-[#eaf4ef]"
            >
              <input
                id="cv"
                name="cv"
                type="file"
                accept=".pdf,application/pdf"
                aria-describedby="cv-help"
                onChange={(event) =>
                  setFichierNom(event.target.files?.[0]?.name ?? "")
                }
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
              <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-[#eaf4ef] text-[#47785b] transition group-hover:bg-[#e1eee4]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5 stroke-current"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path
                    d="M12 15V4m0 0L8 8m4-4 4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[13px] font-medium text-[#34443b]">
                {fichierNom ? (
                  <span className="text-[#315d47]">{fichierNom}</span>
                ) : (
                  <>
                    <span className="text-[#47785b]">Choisir un fichier</span> ou
                    le déposer ici
                  </>
                )}
              </span>
              <span id="cv-help" className="mt-1.5 text-xs text-[#89958e]">
                Format PDF uniquement · Facultatif
              </span>
            </label>
          </section>

          {feedback && (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              className={`px-5 pt-4 text-sm sm:px-8 ${
                feedback.type === "error" ? "text-red-700" : "text-[#315d47]"
              }`}
            >
              {feedback.message}
            </p>
          )}

          <footer className="flex flex-col-reverse gap-3 border-t border-[#edf0ed] px-5 py-5 sm:flex-row sm:justify-end sm:px-8">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#dfe5df] px-4 text-[13px] font-medium text-[#526158] transition hover:bg-[#f7f8f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f987d]"
            >
              Annuler
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#315d47] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#274d3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315d47] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-4 stroke-current"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  d="M5 4h12l3 3v13H4V4h1Zm3 0v5h8V4M8 20v-7h8v7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {isSaving ? "Enregistrement…" : "Enregistrer le dossier"}
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}
