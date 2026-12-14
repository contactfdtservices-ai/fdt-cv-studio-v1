/** Listes partagées et suggestion automatique du domaine à partir du poste. */
export const DOMAINES = [
  ["admin", "Administration & Gestion"],
  ["mines", "Mines & Exploitation"],
  ["technique", "Technique & Maintenance"],
  ["hse", "HSE & Sécurité"],
  ["transport", "Transport & Logistique"],
  ["btp", "BTP & Construction"],
  ["commerce", "Commerce & Vente"],
  ["sante", "Santé"],
  ["hotellerie", "Hôtellerie & Restauration"],
  ["social", "Social & Développement"],
  ["numerique", "Numérique & IT"],
] as const;

export const FORMULES = [
  ["essentiel", "Essentiel", "1 colonne, simple et rapide"],
  ["standard", "Standard", "2 colonnes, avec photo"],
  ["premium", "Premium", "Design du métier, chiffres clés"],
  ["ong", "ONG / international", "Format long, sobre, références"],
] as const;

/** Styles de la formule Premium. */
export const STYLES = [
  ["centre", "Élégant centré", "Photo et nom au centre, une colonne"],
  ["jauges", "Technique à jauges", "Colonne couleur à droite, niveaux en jauges"],
  ["epure", "Moderne épuré", "Bandeau de chiffres, 2 colonnes"],
  ["chrono", "Chronologique sécurité", "Frise des postes, encadré à droite"],
  ["chantier", "Chantier", "En-tête sombre à bandes, titres en pastilles"],
  ["industriel", "Classique industriel", "Colonne sombre à gauche"],
  ["bandeau", "Bandeau classique", "L'ancien Premium"],
] as const;

/** Style Premium proposé par défaut pour chaque domaine. */
export const STYLE_PAR_DOMAINE: Record<string, string> = {
  admin: "centre",
  technique: "jauges",
  transport: "epure",
  hse: "chrono",
  btp: "chantier",
  mines: "industriel",
  social: "centre",
  commerce: "epure",
  sante: "epure",
  hotellerie: "centre",
  numerique: "jauges",
};

const MOTS: [string, RegExp][] = [
  ["hse", /\bq?hse\b|hygi[èe]ne.{0,20}s[ée]curit|pr[ée]venteur|agent de (?:pr[ée]vention|s[ée]curit[ée])|s[ée]curit[ée] (?:au travail|industrielle)|sst\b/i],
  ["technique", /maintenance|m[ée]cani|[ée]lectrom[ée]cani|technicien|[ée]lectricien(?! b[âa]timent)|automatis|soudeu|frigorist|chaudronn|tourneu|usine|industri/i],
  ["mines", /mine|minier|bauxite|\bor\b|forage|foreu|engins? lourds?|tombereau|g[ée]olog|exploitation mini|carri[èe]re/i],
  ["transport", /chauffeur|conducteur(?! de travaux)|transport|logisti|livreur|camion|permis|transit|magasinier/i],
  ["btp", /btp|chantier|g[ée]nie civil|ma[çc]on|conducteur de travaux|construction|b[âa]timent|topograph|[ée]lectricien b[âa]timent/i],
  ["sante", /infirmi|m[ée]decin|sage-femme|pharmac|sant[ée]|aide-soignant|laborantin|soins/i],
  ["hotellerie", /h[ôo]tel|restaura|cuisin|serveu|barman|r[ée]ception(?:niste)?|chef de rang|tourisme/i],
  ["commerce", /commerc|vente|vendeu|caissi|magasin|stock|marketing|client[èe]le|achat/i],
  ["numerique", /d[ée]veloppeu|informati|r[ée]seau|syst[èe]me|web|data|logiciel|it\b|t[ée]l[ée]com/i],
  ["social", /social|ong|humanitaire|communaut|animat|[ée]ducat|protection|projet de d[ée]veloppement/i],
  ["admin", /rh|ressources humaines|assistant|secr[ée]tai|comptab|administrat|gestionnaire|juriste|financ|audit/i],
];

export function suggererDomaine(...textes: string[]): string {
  const t = textes.join(" ");
  return MOTS.find(([, r]) => r.test(t))?.[0] ?? "admin";
}
