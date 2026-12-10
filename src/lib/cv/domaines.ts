/** Listes partagées et suggestion automatique du domaine à partir du poste. */
export const DOMAINES = [
  ["admin", "Administration & RH"],
  ["mines", "Mines & Industrie"],
  ["transport", "Transport & Chauffeurs"],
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
  ["premium", "Premium", "Bandeau couleur, photo, très visuel"],
  ["ong", "ONG / international", "Format long, sobre, références"],
] as const;

const MOTS: [string, RegExp][] = [
  ["mines", /mine|minier|bauxite|or\b|forage|foreu|engin|tombereau|g[ée]olog|industri|usine|maintenance/i],
  ["transport", /chauffeur|conducteur(?! de travaux)|transport|logisti|livreur|camion|permis/i],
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
