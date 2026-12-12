import { supabase } from "@/lib/supabase";

export type DossierSummary = {
  nom: string;
  prenom: string;
  email: string;
  poste: string;
  statut: string;
};

export type Langue = { langue: string; niveau?: string };

/** Les rubriques CV sont facultatives : elles n'existent qu'après les migrations du 2026-12-09. */
export type Dossier = DossierSummary & {
  id?: string;
  experiences: Experience[];
  formations: Formation[];
  telephone?: string | null;
  adresse?: string | null;
  mobilite?: string | null;
  profil?: string | null;
  competences?: string[] | null;
  complements?: string[] | null;
  langues?: Langue[] | null;
  referents?: { nom: string; fonction?: string; contact?: string }[] | null;
  domaine?: string | null;
  formule?: string | null;
  /** Colonnes ajoutées le 2026-12-10 (styles Premium) */
  style?: string | null;
  linkedin?: string | null;
  chiffres?: { valeur: string; libelle?: string }[] | null;
  realisations?: string[] | null;
  atouts?: string[] | null;
  niveaux?: Record<string, number> | null;
  signature?: boolean | null;
};

export type Experience = {
  titre: string;
  entreprise: string;
  dateDebut: string;
  dateFin: string;
  description: string;
};

export type Formation = {
  diplome: string;
  etablissement: string;
  dateDebut: string;
  dateFin: string;
  description: string;
};

export async function getDossiers(): Promise<DossierSummary[]> {
  const { data, error } = await supabase
    .from("dossiers")
    .select("nom, prenom, email, poste, statut");

  if (error) {
    throw new Error(`Impossible de récupérer les dossiers : ${error.message}`);
  }

  return data;
}

export async function getDossiersForStudio(): Promise<Dossier[]> {
  // « * » : fonctionne avant comme après l'ajout des colonnes CV.
  const { data, error } = await supabase.from("dossiers").select("*");

  if (error) {
    throw new Error(`Impossible de récupérer les dossiers : ${error.message}`);
  }

  return (data ?? []).map((d) => ({
    ...d,
    experiences: Array.isArray(d.experiences) ? d.experiences : [],
    formations: Array.isArray(d.formations) ? d.formations : [],
  })) as Dossier[];
}

export function getStatusStyle(status: string) {
  switch (status) {
    case "En cours":
      return "bg-[#eaf4ef] text-[#3d8061]";
    case "En attente client":
      return "bg-[#fff3e5] text-[#ad722c]";
    case "À relire":
      return "bg-[#fff3d6] text-[#8a6d1f]";
    case "Terminé":
      return "bg-[#edf1fb] text-[#637bb6]";
    default:
      return "bg-[#f0f2f0] text-[#68776f]";
  }
}

export function getInitials(dossier: DossierSummary) {
  return `${dossier.prenom.charAt(0)}${dossier.nom.charAt(0)}`.toUpperCase();
}
