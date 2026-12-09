export type Domaine = "mines" | "transport" | "admin" | "social" | "btp" | "commerce" | "sante" | "hotellerie" | "numerique";
export type Formule = "essentiel" | "standard" | "premium";

export type CvData = {
  nom_complet: string;
  titre?: string;
  profil?: string;
  telephone?: string;
  email?: string;
  adresse?: string;
  /** data:image/...;base64,... ou URL https */
  photo?: string;
  experiences?: { poste: string; entreprise?: string; debut?: string; fin?: string; description?: string }[];
  formations?: { diplome: string; ecole?: string; annee?: string }[];
  langues?: { langue: string; niveau?: string }[];
  /** Liste principale (compétences / permis) */
  competences?: string[];
  /** Liste secondaire (certifications / outils / véhicules) */
  complements?: string[];
};

export const DOMAINES: Domaine[] = ["mines", "transport", "admin", "social", "btp", "commerce", "sante", "hotellerie", "numerique"];
export const FORMULES: Formule[] = ["essentiel", "standard", "premium"];
