/** Contrôle qualité d'un CV selon les attentes des recruteurs en Guinée (guides Africarrières, Simoon CV). */
export type CvControle = {
  telephone: string;
  email: string;
  profil: string;
  mobilite: string;
  photo: string;
  competences: string[];
  complements: string[];
  langues: { langue: string; niveau: string }[];
  experiences: { debut: string; description: string }[];
  references: number;
  chiffres: number;
  realisations: number;
};

export type Point = { ok: boolean; texte: string };

const NATIONALES = /soussou|susu|pular|poular|peul|fula|malink|maninka|kissi|toma|lom|guerz|kpell|baga|nalou|landouma|diakhank/i;
const SECURITE = /hse|sst|secour|s[ée]curit|habilitation|iso|permis/i;

export function controlerCv(cv: CvControle, domaine: string, formule: string): Point[] {
  const missions = cv.experiences.map((e) => e.description.split(/\r?\n/).filter((l) => l.trim()).length);
  const points: Point[] = [
    { ok: /^\+224\s?\d/.test(cv.telephone.trim()), texte: "Téléphone avec l'indicatif +224" },
    { ok: cv.email.trim() !== "", texte: "Adresse e-mail professionnelle" },
    { ok: cv.profil.length >= 150 && cv.profil.length <= 600, texte: "Profil de 3 à 4 lignes (domaine, années d'expérience, objectif)" },
    { ok: cv.mobilite.trim() !== "", texte: "Mobilité indiquée (ex. Conakry, Boké, Kankan)" },
    { ok: cv.experiences.length > 0 && cv.experiences.every((e) => e.debut), texte: "Expériences datées (mois et année)" },
    { ok: missions.length > 0 && missions[0] >= 3 && missions.every((n) => n >= 2), texte: "3 missions ou plus pour le poste le plus récent, 2 pour les autres" },
    { ok: cv.experiences.some((e) => /\d/.test(e.description)), texte: "Résultats chiffrés dans les missions" },
    { ok: cv.competences.length >= 4, texte: "Au moins 4 compétences" },
    { ok: cv.langues.some((l) => /fran/i.test(l.langue)) && cv.langues.some((l) => NATIONALES.test(l.langue)), texte: "Français et au moins une langue nationale" },
  ];
  if (["mines", "technique", "hse", "btp", "numerique", "transport"].includes(domaine)) {
    points.push({ ok: cv.langues.some((l) => /angl|english/i.test(l.langue)), texte: "Niveau d'anglais indiqué (très demandé dans ce secteur)" });
  }
  if (["mines", "technique", "hse", "btp", "transport"].includes(domaine)) {
    points.push({ ok: cv.complements.some((c) => SECURITE.test(c)), texte: "Certifications HSE, sécurité ou permis" });
  }
  if (formule === "standard" || formule === "premium") {
    points.push({ ok: cv.photo !== "", texte: "Photo professionnelle (recommandée)" });
  }
  if (formule === "premium") {
    points.push({ ok: cv.chiffres >= 2, texte: "2 ou 3 chiffres clés en haut du CV (ex. années d'expérience, équipe encadrée)" });
    points.push({ ok: cv.realisations >= 1, texte: "Au moins une réalisation clé avec un résultat concret" });
  }
  if (formule === "ong") {
    points.push({ ok: cv.references >= 2, texte: "Au moins 2 références (exigées par les ONG et organisations internationales)" });
    points.push({ ok: cv.langues.every((l) => l.niveau.trim() !== ""), texte: "Niveau précisé pour chaque langue" });
  }
  return points;
}
