export type Domaine = "mines" | "transport" | "admin" | "social" | "btp" | "commerce" | "sante" | "hotellerie" | "numerique";
export type Formule = "essentiel" | "standard" | "premium" | "ong";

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
  /** 2 à 3 personnes de référence, avec leur accord */
  references?: { nom: string; fonction?: string; contact?: string }[];
};

export type LangueCv = "fr" | "en";

export const DOMAINES: Domaine[] = ["mines", "transport", "admin", "social", "btp", "commerce", "sante", "hotellerie", "numerique"];
export const FORMULES: Formule[] = ["essentiel", "standard", "premium", "ong"];
