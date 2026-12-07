import { supabase } from "@/lib/supabase";

export type DossierSummary = {
  nom: string;
  prenom: string;
  email: string;
  poste: string;
  statut: string;
};

export type Dossier = DossierSummary & {
  experiences: Experience[];
  formations: Formation[];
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
  const { data, error } = await supabase
    .from("dossiers")
    .select("nom, prenom, email, poste, statut, experiences, formations");

  if (error) {
    throw new Error(`Impossible de récupérer les dossiers : ${error.message}`);
  }

  return data;
}

export function getStatusStyle(status: string) {
  switch (status) {
    case "En cours":
      return "bg-[#eaf4ef] text-[#3d8061]";
    case "En attente client":
      return "bg-[#fff3e5] text-[#ad722c]";
    case "Terminé":
      return "bg-[#edf1fb] text-[#637bb6]";
    default:
      return "bg-[#f0f2f0] text-[#68776f]";
  }
}

export function getInitials(dossier: DossierSummary) {
  return `${dossier.prenom.charAt(0)}${dossier.nom.charAt(0)}`.toUpperCase();
}
