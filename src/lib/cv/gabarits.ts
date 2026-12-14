import { readFile } from "node:fs/promises";
import path from "node:path";
import { remplir } from "./engine";
import { CvData, DOMAINES, Domaine, FORMULES, Formule, LangueCv, STYLES, Style } from "./types";

/** accent : titres sur fond blanc ; sombre : fonds foncés ; clair : touches de couleur sur fond foncé (style Premium). */
type Theme = { accent: string; sombre: string; clair: string; titre: string; comp: string; compl: string; police: string };

/** Un seul jeu de gabarits (src/gabarits/admin-*.html) ; chaque domaine = couleurs + police + intitulés. */
const BASE = "admin";
const CALIBRI = "Calibri,'Segoe UI',Arial,sans-serif";
const ARIAL = "Arial,'Helvetica Neue',Helvetica,sans-serif";
const THEMES: Record<Domaine, Theme> = {
  admin: { accent: "5B4BB7", sombre: "2A2160", clair: "C4B8F5", titre: "Administration &amp; Gestion", comp: "Compétences clés", compl: "Logiciels &amp; outils", police: CALIBRI },
  mines: { accent: "B8860B", sombre: "1B2A4A", clair: "E0B341", titre: "Mines &amp; Exploitation", comp: "Compétences clés", compl: "Certifications", police: ARIAL },
  technique: { accent: "9B2C3E", sombre: "2B2B2B", clair: "F2A7B0", titre: "Technique &amp; Maintenance", comp: "Compétences techniques", compl: "Certifications &amp; habilitations", police: ARIAL },
  hse: { accent: "1E7A4C", sombre: "0F3D27", clair: "F2C84B", titre: "HSE &amp; Sécurité", comp: "Compétences HSE", compl: "Certifications", police: ARIAL },
  transport: { accent: "1E4E8C", sombre: "0E2340", clair: "17A2B8", titre: "Transport &amp; Logistique", comp: "Compétences clés", compl: "Permis &amp; certifications", police: ARIAL },
  social: { accent: "0F766E", sombre: "134E4A", clair: "5EEAD4", titre: "Social &amp; Développement", comp: "Compétences communautaires", compl: "Outils &amp; méthodes", police: "Georgia,'Times New Roman',serif" },
  btp: { accent: "C85A0C", sombre: "2D2D2D", clair: "F08A2C", titre: "BTP &amp; Construction", comp: "Compétences clés", compl: "Certifications", police: ARIAL },
  commerce: { accent: "BE185D", sombre: "500724", clair: "F9A8D4", titre: "Commerce &amp; Vente", comp: "Compétences commerciales", compl: "Outils &amp; logiciels", police: CALIBRI },
  sante: { accent: "0E7490", sombre: "164E63", clair: "67E8F9", titre: "Santé", comp: "Compétences de soins", compl: "Certifications &amp; diplômes", police: CALIBRI },
  hotellerie: { accent: "7E22CE", sombre: "3B0764", clair: "D8B4FE", titre: "Hôtellerie &amp; Restauration", comp: "Compétences de service", compl: "Outils &amp; normes", police: CALIBRI },
  numerique: { accent: "1D4ED8", sombre: "172554", clair: "93C5FD", titre: "Numérique &amp; IT", comp: "Compétences techniques", compl: "Outils &amp; certifications", police: CALIBRI },
};
/** Titres des deux listes en anglais, par domaine. */
const TITRES_EN: Record<Domaine, [string, string]> = {
  admin: ["Key skills", "Software &amp; tools"],
  mines: ["Key skills", "Certifications"],
  technique: ["Technical skills", "Certifications &amp; qualifications"],
  hse: ["HSE skills", "Certifications"],
  transport: ["Key skills", "Licences &amp; certifications"],
  social: ["Community skills", "Tools &amp; methods"],
  btp: ["Key skills", "Certifications"],
  commerce: ["Sales skills", "Tools &amp; software"],
  sante: ["Care skills", "Certifications &amp; diplomas"],
  hotellerie: ["Service skills", "Tools &amp; standards"],
  numerique: ["Technical skills", "Tools &amp; certifications"],
};
const TITRES_COMMUNS_EN: [string, string][] = [
  ["Expérience professionnelle", "Professional experience"],
  ["Expérience", "Experience"],
  ["Réalisations clés", "Key achievements"],
  ["Compétences &amp; langues", "Skills &amp; languages"],
  ["Formation", "Education"],
  ["Langues", "Languages"],
  ["Atouts", "Strengths"],
  ["Profil", "Profile"],
  ["Références", "References"],
];

export const ACCENT = Object.fromEntries(DOMAINES.map((d) => [d, THEMES[d].accent])) as Record<Domaine, string>;

/** Emblèmes de métier (tracés originaux, 48x48) : reconnaissables au premier coup d'œil. */
const ICONES: Record<Domaine, string> = {
  mines: '<path d="M8 41 30 17"/><path d="M13 19Q27 5 43 16"/><path d="M43 16 39 23"/><path d="M13 19 17 26"/><path d="M33 40l4-7 4 7-4 4z"/>',
  transport: '<rect x="3" y="15" width="25" height="18" rx="1"/><path d="M28 21h9l7 7v5H28z"/><circle cx="12" cy="37" r="4"/><circle cx="35" cy="37" r="4"/>',
  admin: '<rect x="5" y="15" width="38" height="25" rx="3"/><path d="M17 15v-4h14v4"/><path d="M5 26h38"/><path d="M21 26v4h6v-4"/>',
  social: '<circle cx="16" cy="15" r="5"/><circle cx="32" cy="15" r="5"/><path d="M5 39c0-7 5-12 11-12s11 5 11 12"/><path d="M27 28c2-1 3-1 5-1 6 0 11 5 11 12"/>',
  btp: '<path d="M11 43V7"/><path d="M11 7h32"/><path d="M11 14 27 7"/><path d="M37 7v15"/><rect x="33" y="22" width="8" height="7"/><path d="M5 43h14"/>',
  commerce: '<path d="M9 16h30l2 27H7z"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/><path d="M18 26a6 6 0 0 0 12 0"/>',
  sante: '<path d="M18 5h12v13h13v12H30v13H18V30H5V18h13z"/>',
  hotellerie: '<path d="M7 33a17 17 0 0 1 34 0z"/><path d="M3 33h42"/><path d="M24 16v-3"/><path d="M21 13h6"/><path d="M7 40h34"/>',
  numerique: '<rect x="9" y="10" width="30" height="21" rx="2"/><path d="M4 37h40l-3 4H7z"/><path d="M20 17l-4 4 4 4"/><path d="M28 17l4 4-4 4"/>',
  technique: '<circle cx="17" cy="17" r="6"/><path d="M17 5v4M17 25v4M5 17h4M25 17h4M8.5 8.5l2.8 2.8M22.7 22.7l2.8 2.8M25.5 8.5l-2.8 2.8M8.5 25.5l2.8-2.8"/><path d="M27 31l10 10a3 3 0 0 0 4.2-4.2l-10-10"/><path d="M31.2 26.8a7 7 0 0 1 9.3-8.8l-4.5 4.5 1.5 3.5 3.5 1.5 4.5-4.5a7 7 0 0 1-8.8 9.3"/>',
  hse: '<path d="M24 4 41 10v12c0 11-7 18-17 22C14 40 7 33 7 22V10z"/><path d="M16 24l6 6 11-12"/>',
};

const svgIcone = (d: Domaine, couleur: string, opacite = 1) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="${couleur}" stroke-opacity="${opacite}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONES[d]}</svg>`;

function emblemer(h: string, d: Domaine, t: Theme): string {
  const premium = h.includes('class="hero"');
  const svg = svgIcone(d, premium ? "#ffffff" : `#${t.accent}`);
  const taille = premium ? "26mm" : "22mm";
  let css = `.emb{position:absolute;right:${premium ? "12mm" : "0"};top:${premium ? "9mm" : "0"};width:${taille};height:${taille}}.emb svg{width:100%;height:100%;display:block}header,.hero{position:relative}`;
  if (premium) {
    const motif = encodeURIComponent(svgIcone(d, "#ffffff", 0.13)).replace(/'/g, "%27");
    const clair = eclaircir(t.accent);
    css += `.side h2,.side li:before{color:#${clair}}.hero{padding-right:44mm;background-image:url("data:image/svg+xml,${motif}");background-size:15mm}`;
  } else css += "header{padding-right:26mm}";
  const emb = `<div class="emb" aria-hidden="true">${svg}</div>`;
  return h
    .replace("</style>", `${css}</style>`)
    .replace("<header>", `<header>${emb}`)
    .replace('<div class="hero">', `<div class="hero">${emb}`);
}

/** Rubrique Références, placée en fin de colonne principale selon la mise en page. */
const REFERENCES =
  "{{#if references}}<section><h2>Références</h2>{{#each references}}<article><h3>{{nom}}{{#if fonction}} <small>— {{fonction}}</small>{{/if}}</h3>{{#if contact}}<em>{{contact}}</em>{{/if}}</article>{{/each}}</section>{{/if}}";

/** Petit logo FDT Services (hexagone), placé là où le gabarit met <!--SIGNATURE-->. */
const SIGNATURE =
  '{{#if signature}}<div class="sig"><svg viewBox="0 0 52 56" aria-hidden="true"><path d="M26 3 48 15.5v25L26 53 4 40.5v-25z" fill="#1E1B4B" stroke="#C4B8F0" stroke-width="3"/><text x="26" y="33" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#fff">FDT</text><path d="M18 39h16" stroke="#C4B8F0" stroke-width="2"/></svg><span>FDT SERVICES</span></div>{{/if}}';

function ajouterReferences(h: string): string {
  if (h.includes("<!--REFS-->")) return h.replace("<!--REFS-->", REFERENCES);
  if (h.includes('class="hero"')) return h.replace("</div></div></body>", `${REFERENCES}</div></div></body>`);
  if (h.includes('<aside class="side">') && h.includes("</div>\n<aside")) return h.replace("</div>\n<aside", `${REFERENCES}</div>\n<aside`);
  return h.replace("</div></body>", `${REFERENCES}</div></body>`);
}

function enAnglais(h: string, d: Domaine): string {
  const t = THEMES[d];
  let r = h
    .replace('<html lang="fr">', '<html lang="en">')
    // Le gabarit est traduit avant d'être rempli : les textes du client ne sont jamais touchés.
    .replaceAll(`>${t.comp}<`, `>${TITRES_EN[d][0]}<`)
    .replaceAll(`>${t.compl}<`, `>${TITRES_EN[d][1]}<`);
  for (const [fr, en] of TITRES_COMMUNS_EN) r = r.replaceAll(`>${fr}<`, `>${en}<`);
  r = r.replace("<th>Langue</th><th>Niveau</th>", "<th>Language</th><th>Level</th>");
  return r;
}

/**
 * Couleurs du gabarit remplacées par celles du domaine :
 * 3730A3 accent, 1E1B4B sombre, C4B8F0 clair, EEECFB fond très clair (calculé).
 */
function habiller(h: string, d: Domaine, langue: LangueCv = "fr"): string {
  const t = THEMES[d];
  const style = h.includes("<!--STYLE-->");
  const couleurs = h
    .replace("<!--SIGNATURE-->", SIGNATURE)
    .replaceAll("3730A3", t.accent)
    .replaceAll("1E1B4B", t.sombre)
    .replaceAll("C4B8F0", t.clair)
    .replaceAll("EEECFB", eclaircir(t.accent, 0.9))
    .replaceAll(CALIBRI, t.police)
    .replaceAll("Administration &amp; RH", t.titre)
    .replaceAll("Compétences clés", t.comp)
    .replaceAll("Logiciels &amp; outils", t.compl);
  // Les styles Premium ont leur propre signature visuelle : pas d'emblème ajouté.
  const fr = style ? couleurs : emblemer(couleurs, d, t);
  const avecRefs = ajouterReferences(fr);
  return langue === "en" ? enAnglais(avecRefs, d) : avecRefs;
}

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/** 2009-12 -> déc. 2009 (valeurs des champs « mois » du formulaire). */
const dateFr = (v: string) =>
  v.replace(/(\d{4})-(0[1-9]|1[0-2])/g, (_, a: string, m: string) => `${MOIS[Number(m) - 1]} ${a}`);
const MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.", "Jul.", "Aug.", "Sep.", "Oct.", "Nov.", "Dec."];
const dateEn = (v: string) =>
  v
    .replace(/(\d{4})-(0[1-9]|1[0-2])/g, (_, a: string, m: string) => `${MONTHS[Number(m) - 1]} ${a}`)
    .replace(/^En cours$/i, "Present");
const ligne = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const eclaircir = (hex: string, k = 0.55) =>
  [0, 2, 4].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, "0")).join("");

const txt = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const liste = <T>(v: unknown, max: number, f: (x: Record<string, unknown>) => T | null): T[] =>
  Array.isArray(v)
    ? v.slice(0, max).flatMap((x) => (x && typeof x === "object" ? [f(x as Record<string, unknown>)] : [])).filter((x): x is T => x !== null)
    : [];
const chaines = (v: unknown, max: number) =>
  Array.isArray(v) ? v.map((x) => txt(x, 120)).filter(Boolean).slice(0, max) : [];

/** Lignes de missions -> puces (sans le tiret de début). */
const puces = (description: string) =>
  description.split(/\r?\n/).map((l) => l.replace(/^\s*[-•*▪◆]\s*/, "").trim()).filter(Boolean).slice(0, 8);

/** Valide et borne les données reçues (le front n'est jamais de confiance). */
export function nettoyer(brut: unknown, langue: LangueCv = "fr"): CvData {
  const o = (brut && typeof brut === "object" ? brut : {}) as Record<string, unknown>;
  const date = langue === "en" ? dateEn : dateFr;
  const competences = chaines(o.competences, 12);
  // Niveaux 1 à 5 dans le même ordre que les compétences (l'ordre survit à la traduction).
  const niveaux = Array.isArray(o.niveaux) ? o.niveaux : [];
  return {
    nom_complet: ligne(o.nom_complet, 120),
    titre: ligne(o.titre, 150),
    profil: txt(o.profil, 1500),
    telephone: txt(o.telephone, 40),
    email: txt(o.email, 120),
    adresse: txt(o.adresse, 160),
    linkedin: ligne(o.linkedin, 120).replace(/^https?:\/\/(www\.)?/i, ""),
    photo: typeof o.photo === "string" ? o.photo.slice(0, 2_000_000) : "",
    experiences: liste(o.experiences, 12, (x) => ({
      poste: txt(x.poste, 150), entreprise: txt(x.entreprise, 150), debut: date(txt(x.debut, 30)),
      fin: date(txt(x.fin, 30)), description: txt(x.description, 1500), puces: puces(txt(x.description, 1500)),
    })),
    formations: liste(o.formations, 10, (x) => ({ diplome: txt(x.diplome, 150), ecole: txt(x.ecole, 150), annee: date(txt(x.annee, 40)) })),
    langues: liste(o.langues, 8, (x) => ({ langue: txt(x.langue, 40), niveau: txt(x.niveau, 40) })),
    competences,
    comp_niveaux: competences.map((nom, i) => {
      const n = Math.round(Number(niveaux[i]));
      return { nom, pct: n >= 1 && n <= 5 ? n * 20 : 0 };
    }),
    complements: chaines(o.complements, 10),
    chiffres: liste(o.chiffres, 3, (x) => ({ valeur: ligne(x.valeur, 16), libelle: ligne(x.libelle, 40) })).filter((c) => c.valeur),
    realisations: Array.isArray(o.realisations) ? o.realisations.map((x) => ligne(x, 200)).filter(Boolean).slice(0, 4) : [],
    atouts: chaines(o.atouts, 4),
    signature: o.signature !== false,
    references: liste(o.references, 3, (x) => ({ nom: ligne(x.nom, 120), fonction: txt(x.fonction, 150), contact: txt(x.contact, 80) })).filter((r) => r.nom),
  };
}

export function estDomaine(v: unknown): v is Domaine {
  return typeof v === "string" && (DOMAINES as string[]).includes(v);
}
export function estFormule(v: unknown): v is Formule {
  return typeof v === "string" && (FORMULES as string[]).includes(v);
}

export function estStyle(v: unknown): v is Style {
  return typeof v === "string" && (STYLES as string[]).includes(v);
}

/** Premium : le style choisi (src/gabarits/style-*.html) ; « bandeau » = l'ancien Premium. */
export async function htmlCv(domaine: Domaine, formule: Formule, cv: CvData, langue: LangueCv = "fr", style: Style = "bandeau"): Promise<string> {
  const nom = formule === "premium" && style !== "bandeau" ? `style-${style}` : `${BASE}-${formule}`;
  const fichier = path.join(process.cwd(), "src", "gabarits", `${nom}.html`);
  const h = habiller(await readFile(fichier, "utf8"), domaine, langue);
  return remplir(h, cv as unknown as Record<string, unknown>);
}
