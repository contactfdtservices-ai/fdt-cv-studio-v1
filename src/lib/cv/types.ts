export type Domaine =
  | "mines" | "technique" | "hse" | "transport" | "admin" | "social" | "btp" | "commerce" | "sante" | "hotellerie" | "numerique";
export type Formule = "essentiel" | "standard" | "premium" | "ong";
/** Mise en page de la formule Premium. */
export type Style = "bandeau" | "centre" | "jauges" | "epure" | "chrono" | "chantier" | "industriel";

export type CvData = {
  nom_complet: string;
  titre?: string;
  profil?: string;
  telephone?: string;
  email?: string;
  adresse?: string;
  linkedin?: string;
  /** data:image/...;base64,... ou URL https */
  photo?: string;
  /** Puces de missions (calculées à partir de la description) */
  experiences?: { poste: string; entreprise?: string; debut?: string; fin?: string; description?: string; puces?: string[] }[];
  formations?: { diplome: string; ecole?: string; annee?: string }[];
  langues?: { langue: string; niveau?: string }[];
  /** Liste principale (compétences / permis) */
  competences?: string[];
  /** Compétences avec leur niveau en % (0 = pas de jauge), pour le style « jauges » */
  comp_niveaux?: { nom: string; pct: number }[];
  /** Liste secondaire (certifications / outils / véhicules) */
  complements?: string[];
  /** 3 chiffres clés au plus, donnés par le client */
  chiffres?: { valeur: string; libelle?: string }[];
  /** Réalisations clés (résultats concrets) */
  realisations?: string[];
  /** Atouts (disponibilité, mobilité, qualités démontrées) */
  atouts?: string[];
  /** 2 à 3 personnes de référence, avec leur accord */
  references?: { nom: string; fonction?: string; contact?: string }[];
  /** Petit logo FDT Services en bas du CV */
  signature?: boolean;
};

export type LangueCv = "fr" | "en";

export const DOMAINES: Domaine[] = ["mines", "technique", "hse", "transport", "admin", "social", "btp", "commerce", "sante", "hotellerie", "numerique"];
export const FORMULES: Formule[] = ["essentiel", "standard", "premium", "ong"];
export const STYLES: Style[] = ["bandeau", "centre", "jauges", "epure", "chrono", "chantier", "industriel"];
