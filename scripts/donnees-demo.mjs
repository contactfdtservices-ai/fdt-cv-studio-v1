// Dossiers de démonstration FICTIFS pour tester tous les modèles de CV (FDT CV Studio).
// Personnes, entreprises, numéros et e-mails inventés (@example.com).
//
// Lancer dans le Codespace, à la racine du projet :
//   node --env-file=.env.local scripts/donnees-demo.mjs
//
// 1) Sauvegarde toute la table dans ~/sauvegarde-dossiers-AAAA-MM-JJ.json (hors du dépôt).
// 2) Remplit les 6 dossiers de test existants (repérés par leur nom actuel).
// 3) Crée les dossiers manquants (repérés par leur e-mail : relancer ne crée pas de doublon).
import { createClient } from "@supabase/supabase-js";
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !cle) {
  console.error("Variables Supabase absentes : lancez avec  node --env-file=.env.local scripts/donnees-demo.mjs");
  process.exit(1);
}

const exp = (titre, entreprise, dateDebut, dateFin, missions) => ({
  titre, entreprise, dateDebut, dateFin, description: missions.map((m) => `- ${m}`).join("\n"),
});
const form = (diplome, etablissement, dateDebut, dateFin) => ({ diplome, etablissement, dateDebut, dateFin, description: "" });
const ch = (valeur, libelle) => ({ valeur, libelle });

const DOSSIERS = [
  {
    cible: "BARIEU SERVICE",
    prenom: "Mariama", nom: "DIALLO", email: "mariama.diallo@example.com",
    poste: "Chargée des ressources humaines", domaine: "admin", formule: "Standard", style: "centre",
    telephone: "+224 600 00 00 01", adresse: "Kaloum, Conakry", mobilite: "Conakry, Boké",
    linkedin: "linkedin.com/in/mariama-diallo-exemple",
    profil: "Chargée RH avec 5 ans d'expérience dans les secteurs minier et du conseil. Maîtrise de la paie, des déclarations CNSS et du Code du travail guinéen. Objectif : piloter le recrutement local d'un site industriel.",
    competences: ["Administration du personnel", "Recrutement et intégration", "Paie et déclarations CNSS", "Code du travail guinéen", "Excel avancé"],
    complements: ["Microsoft 365", "Logiciel de paie Sage", "Formation droit social guinéen (2023)"],
    langues: [{ langue: "Français", niveau: "Courant (C1)" }, { langue: "Pular", niveau: "Langue maternelle" }, { langue: "Soussou", niveau: "Courant" }, { langue: "Anglais", niveau: "Intermédiaire (B1)" }],
    experiences: [
      exp("Assistante ressources humaines", "Société minière fictive SMF — Kamsar, Boké", "2021-03", "", [
        "Gère les dossiers administratifs de 320 salariés (contrats, absences, congés).",
        "Prépare la paie mensuelle et les déclarations CNSS, sans pénalité de retard depuis 2022.",
        "Organise 45 recrutements locaux par an avec les autorités préfectorales.",
        "Met en place un tableau de bord RH suivi chaque mois par la direction.",
      ]),
      exp("Stagiaire ressources humaines", "Cabinet Conseil Fictif — Conakry", "2019-09", "2021-02", [
        "Présélectionne les candidatures pour 12 missions de recrutement.",
        "Rédige les fiches de poste et les annonces.",
        "Archive et numérise 1 500 dossiers du personnel.",
      ]),
    ],
    formations: [form("Licence en gestion des ressources humaines", "Université Général Lansana Conté de Sonfonia", "2015-10", "2019-07")],
    chiffres: [ch("5 ans", "d'expérience RH"), ch("320", "salariés gérés"), ch("45", "recrutements par an")],
    realisations: ["Paie et déclarations CNSS sans pénalité de retard depuis 2022", "Archivage numérique de 1 500 dossiers du personnel"],
    atouts: ["Discrétion", "Déplacements possibles à Boké"],
    referents: [{ nom: "Alseny SOUARÉ (fictif)", fonction: "DRH, Société minière fictive", contact: "+224 600 00 10 01" }],
    niveaux: {},
  },
  {
    cible: "ALI SAM",
    prenom: "Ibrahima", nom: "SAMOURA", email: "ibrahima.samoura@example.com",
    poste: "Développeur web et mobile", domaine: "numerique", formule: "Premium", style: "jauges",
    telephone: "+224 600 00 00 02", adresse: "Ratoma, Conakry", mobilite: "Conakry, télétravail",
    linkedin: "linkedin.com/in/ibrahima-samoura-exemple",
    profil: "Développeur web et mobile avec 4 ans d'expérience sur des applications de gestion et de paiement mobile. Spécialisé en React, Next.js et PostgreSQL. Objectif : rejoindre l'équipe produit d'une banque ou d'un opérateur.",
    competences: ["JavaScript / TypeScript", "React et Next.js", "Node.js et API REST", "PostgreSQL", "Git"],
    complements: ["Paiement mobile money", "Figma", "Certificat développement web full stack (2022)"],
    langues: [{ langue: "Français", niveau: "Courant (C1)" }, { langue: "Malinké", niveau: "Langue maternelle" }, { langue: "Anglais", niveau: "Avancé (B2)" }],
    experiences: [
      exp("Développeur web", "Agence Numérique Fictive — Conakry", "2022-01", "", [
        "Développe 6 applications de gestion pour des PME (stocks, facturation, RH).",
        "Intègre le paiement mobile money : 3 000 transactions par mois sans incident majeur.",
        "Réduit de 40 % le temps de chargement d'une application.",
        "Forme 2 développeurs juniors à Git.",
      ]),
      exp("Développeur stagiaire", "Start-up Fictive — Conakry", "2021-03", "2021-12", [
        "Développe le tableau de bord d'une application de livraison en React.",
        "Rédige les tests automatisés des fonctions de paiement.",
      ]),
    ],
    formations: [form("Licence en génie informatique", "Université Gamal Abdel Nasser de Conakry", "2017-10", "2021-07")],
    chiffres: [ch("4 ans", "en développement"), ch("6", "applications livrées"), ch("3 000", "paiements par mois")],
    realisations: ["Temps de chargement réduit de 40 % sur une application de gestion", "Paiement mobile money intégré : 3 000 transactions par mois"],
    atouts: ["Autonome en télétravail", "Pédagogue"],
    referents: [],
    niveaux: { "JavaScript / TypeScript": 5, "React et Next.js": 5, "Node.js et API REST": 4, "PostgreSQL": 4, "Git": 4 },
  },
  {
    cible: "Mina SOUMAH",
    prenom: "Mina", nom: "SOUMAH", email: "mina.soumah@example.com",
    poste: "Gestionnaire de stocks", domaine: "commerce", formule: "Essentiel", style: "epure",
    telephone: "+224 600 00 00 03", adresse: "Matoto, Conakry", mobilite: "Conakry, Kindia",
    linkedin: "",
    profil: "Gestionnaire de stocks avec 7 ans d'expérience dans la distribution de produits de grande consommation. Rigoureuse sur les inventaires et la réduction des pertes. Objectif : responsable logistique d'un entrepôt.",
    competences: ["Gestion des stocks et inventaires", "Contrôle des marchandises", "Logiciel de gestion commerciale", "Excel", "Encadrement d'équipe"],
    complements: ["Permis B", "Formation gestion d'entrepôt (2021)"],
    langues: [{ langue: "Français", niveau: "Courant" }, { langue: "Soussou", niveau: "Langue maternelle" }, { langue: "Anglais", niveau: "Notions" }],
    experiences: [
      exp("Gestionnaire de stocks", "Distribution Fictive SARL — Matoto, Conakry", "2020-02", "", [
        "Gère un entrepôt de 1 200 références et 6 magasiniers.",
        "Réduit les écarts d'inventaire de 4 % à moins de 1 % en 18 mois.",
        "Planifie les réapprovisionnements avec 15 fournisseurs.",
      ]),
      exp("Magasinière", "Commerce Général Fictif — Kindia", "2017-01", "2020-01", [
        "Réceptionne et contrôle les livraisons hebdomadaires.",
        "Prépare 80 commandes clients par jour.",
      ]),
    ],
    formations: [form("BTS en gestion commerciale", "Institut supérieur de commerce fictif — Conakry", "2014-10", "2016-07")],
    chiffres: [ch("7 ans", "d'expérience"), ch("1 200", "références gérées"), ch("< 1 %", "d'écart d'inventaire")],
    realisations: ["Écarts d'inventaire ramenés de 4 % à moins de 1 % en 18 mois"],
    atouts: ["Rigueur", "Disponible immédiatement"],
    referents: [],
    niveaux: {},
  },
  {
    cible: "BARIEUs SERVICEs",
    prenom: "Mamadou", nom: "BAH", email: "mamadou.bah@example.com",
    poste: "Directeur des opérations BTP", domaine: "btp", formule: "Premium", style: "chantier",
    telephone: "+224 600 00 00 04", adresse: "Dixinn, Conakry", mobilite: "Toute la Guinée",
    linkedin: "linkedin.com/in/mamadou-bah-exemple",
    profil: "Directeur des opérations avec 14 ans d'expérience en bâtiment et travaux publics. Pilote des chantiers routiers et immobiliers. Objectif : diriger les opérations d'une entreprise de BTP en croissance.",
    competences: ["Pilotage de chantiers", "Budget et contrôle des coûts", "MS Project", "Management d'équipes", "Relations maîtres d'ouvrage"],
    complements: ["Formation HSE chantier (40 h)", "Secourisme (SST)", "AutoCAD"],
    langues: [{ langue: "Français", niveau: "Courant (C2)" }, { langue: "Pular", niveau: "Langue maternelle" }, { langue: "Anglais", niveau: "Avancé (B2)" }],
    experiences: [
      exp("Directeur des opérations", "BTP Fictif Guinée — Conakry", "2018-01", "", [
        "Dirige 4 conducteurs de travaux et 180 ouvriers sur 6 chantiers simultanés.",
        "Livre 32 km de route bitumée dans les délais contractuels.",
        "Réduit de 12 % les coûts de matériaux grâce à la centralisation des achats.",
        "Fait passer les accidents avec arrêt de 9 à 2 par an.",
      ]),
      exp("Conducteur de travaux", "Entreprise Fictive de Construction — Conakry", "2012-03", "2017-12", [
        "Suit la construction de 3 immeubles R+5 (budget, planning, qualité).",
        "Coordonne les sous-traitants et les réceptions de travaux.",
      ]),
    ],
    formations: [form("Master en génie civil", "Université Gamal Abdel Nasser de Conakry", "2008-10", "2011-07")],
    chiffres: [ch("14 ans", "en BTP"), ch("32 km", "de route livrés"), ch("-12 %", "coûts matériaux")],
    realisations: ["32 km de route bitumée livrés dans les délais", "Accidents avec arrêt passés de 9 à 2 par an"],
    atouts: ["Mobilité nationale", "Négociation fournisseurs"],
    referents: [],
    niveaux: {},
  },
  {
    cible: "BARIEUj SERVICEj",
    prenom: "Sékou", nom: "KOUROUMA", email: "sekou.kourouma@example.com",
    poste: "Technicien de maintenance d'engins miniers", domaine: "mines", formule: "Premium", style: "industriel",
    telephone: "+224 600 00 00 05", adresse: "Kamsar, Boké", mobilite: "Boké, Siguiri, Kankan",
    linkedin: "",
    profil: "Technicien de maintenance avec 8 ans d'expérience sur engins miniers (tombereaux, chargeuses, foreuses). Zéro accident avec arrêt depuis 2019. Objectif : chef d'équipe maintenance sur un site de bauxite.",
    competences: ["Maintenance préventive et corrective", "Diagnostic hydraulique", "Lecture de schémas", "Pièces détachées", "Consignation (LOTO)"],
    complements: ["Secourisme (SST)", "Habilitation électrique", "Permis C", "Formation HSE site minier"],
    langues: [{ langue: "Français", niveau: "Courant (B2)" }, { langue: "Malinké", niveau: "Langue maternelle" }, { langue: "Soussou", niveau: "Courant" }, { langue: "Anglais technique", niveau: "A2" }],
    experiences: [
      exp("Technicien de maintenance d'engins", "Compagnie minière fictive — Kamsar, Boké", "2019-05", "", [
        "Entretient une flotte de 25 tombereaux et 6 chargeuses sur un site de bauxite.",
        "Porte la disponibilité mécanique de la flotte de 82 % à 91 %.",
        "Applique les procédures LOTO : zéro accident avec arrêt depuis 2019.",
        "Forme 5 apprentis mécaniciens recrutés localement.",
      ]),
      exp("Mécanicien poids lourds", "Garage Fictif Transport — Conakry", "2016-02", "2019-04", [
        "Répare camions et engins de chantier (moteur, freinage, hydraulique).",
        "Tient le registre d'entretien de 40 véhicules.",
      ]),
    ],
    formations: [form("BTS en maintenance industrielle", "Centre de formation professionnelle fictif — Conakry", "2013-10", "2015-07")],
    chiffres: [ch("8 ans", "sur engins miniers"), ch("25", "tombereaux suivis"), ch("91 %", "disponibilité flotte")],
    realisations: ["Disponibilité mécanique de la flotte portée de 82 % à 91 %", "Zéro accident avec arrêt depuis 2019"],
    atouts: ["Disponible en rotation", "Permis C"],
    referents: [],
    niveaux: {},
  },
  {
    cible: "Sultan Abdoul Madjid CAMARA",
    prenom: "Sultan Abdoul Madjid", nom: "CAMARA", email: "sultan.camara@example.com",
    poste: "Assistant de direction", domaine: "admin", formule: "Premium", style: "centre",
    telephone: "+224 600 00 00 06", adresse: "Kindia", mobilite: "Kindia, Conakry",
    linkedin: "linkedin.com/in/sultan-camara-exemple",
    profil: "Assistant de direction avec 13 ans d'expérience en gestion administrative et en organisation. Fiable sur l'agenda, le courrier et le suivi des dossiers sensibles. Objectif : assister une direction générale à Conakry.",
    competences: ["Gestion d'agenda", "Rédaction de courriers", "Classement et archivage", "Relations partenaires", "Word, Excel, Outlook"],
    complements: ["Google Workspace", "Formation secrétariat de direction (2015)"],
    langues: [{ langue: "Français", niveau: "Courant (C1)" }, { langue: "Soussou", niveau: "Langue maternelle" }, { langue: "Pular", niveau: "Courant" }, { langue: "Anglais", niveau: "Intermédiaire (B1)" }],
    experiences: [
      exp("Assistant de direction", "Société Fictive de Services — Kindia", "2013-03", "", [
        "Gère l'agenda et les déplacements du directeur général.",
        "Rédige 30 courriers et comptes rendus par mois.",
        "Met en place un archivage numérique : temps de recherche des dossiers divisé par 2.",
        "Organise 4 conseils d'administration par an.",
      ]),
      exp("Assistant administratif (stage)", "Entreprise Fictive — Conakry", "2009-12", "2013-02", [
        "Accueille les clients et suit le traitement de leurs dossiers.",
        "Saisit et classe les documents administratifs.",
      ]),
    ],
    formations: [form("Licence en gestion des ressources humaines", "Université de Kindia", "2006-10", "2009-07")],
    chiffres: [ch("13 ans", "d'expérience"), ch("30", "courriers par mois"), ch("4", "conseils d'administration par an")],
    realisations: ["Archivage numérique : temps de recherche des dossiers divisé par 2"],
    atouts: ["Discrétion", "Sens de l'organisation"],
    referents: [],
    niveaux: {},
  },
  {
    prenom: "Alpha Oumar", nom: "BARRY", email: "alpha.barry@example.com",
    poste: "Technicien supérieur de maintenance industrielle", domaine: "technique", formule: "Premium", style: "jauges",
    telephone: "+224 600 00 00 07", adresse: "Matoto, Conakry", mobilite: "Conakry, Kamsar, Fria",
    linkedin: "linkedin.com/in/alpha-barry-exemple",
    profil: "Technicien de maintenance avec 9 ans d'expérience en mécanique, électricité et hydraulique industrielle. Spécialiste du diagnostic et de la maintenance préventive. Objectif : chef d'équipe maintenance.",
    competences: ["Mécanique", "Électricité industrielle", "Hydraulique", "Diagnostic de pannes", "GMAO", "Automatismes"],
    complements: ["Habilitation électrique", "Consignation / déconsignation", "Travaux en hauteur"],
    langues: [{ langue: "Français", niveau: "Courant" }, { langue: "Pular", niveau: "Langue maternelle" }, { langue: "Anglais technique", niveau: "Intermédiaire" }],
    experiences: [
      exp("Technicien supérieur de maintenance", "Usine fictive de transformation — Conakry", "2020-01", "", [
        "Assure la maintenance préventive et corrective de 50 équipements.",
        "Réduit de 30 % les arrêts machines en 2 ans.",
        "Gère le stock de pièces de rechange dans la GMAO.",
      ]),
      exp("Électromécanicien", "Site minier fictif — Fria", "2016-03", "2019-12", [
        "Dépanne moteurs, pompes, compresseurs et tableaux électriques.",
        "Rédige les rapports d'intervention dans la GMAO.",
      ]),
      exp("Mécanicien", "Garage poids lourds fictif — Conakry", "2014-01", "2016-02", [
        "Entretient et répare des moteurs diesel.",
        "Contrôle les véhicules avant chaque départ.",
      ]),
    ],
    formations: [form("BTS Maintenance industrielle", "Institut technique fictif — Conakry", "2012-10", "2014-07"), form("Formation automatismes (API)", "Centre de formation fictif", "2021-03", "2021-06")],
    chiffres: [ch("9 ans", "en maintenance"), ch("-30 %", "d'arrêts machines"), ch("50", "équipements suivis")],
    realisations: ["Arrêts machines réduits de 30 % en 2 ans", "Plan de maintenance préventive déployé sur toute la ligne"],
    atouts: ["Astreinte possible", "Esprit d'analyse"],
    referents: [],
    niveaux: { "Mécanique": 5, "Électricité industrielle": 5, "Hydraulique": 4, "Diagnostic de pannes": 5, "GMAO": 4, "Automatismes": 3 },
  },
  {
    prenom: "Aïssatou", nom: "SYLLA", email: "aissatou.sylla@example.com",
    poste: "Responsable HSE — Sites industriels et miniers", domaine: "hse", formule: "Premium", style: "chrono",
    telephone: "+224 600 00 00 08", adresse: "Boké", mobilite: "Boké, Siguiri, Conakry",
    linkedin: "linkedin.com/in/aissatou-sylla-exemple",
    profil: "Responsable HSE avec 8 ans d'expérience sur sites miniers et industriels. A réduit les incidents de 45 % en deux ans en installant une vraie culture sécurité. Objectif : responsable HSE d'un site à forts enjeux.",
    competences: ["Analyse des risques", "Audits internes", "ISO 45001", "Formation sécurité", "Permis de travail", "Reporting HSE"],
    complements: ["ISO 45001 — Auditrice interne", "Secourisme (SST)", "Lutte contre l'incendie"],
    langues: [{ langue: "Français", niveau: "Courant" }, { langue: "Soussou", niveau: "Langue maternelle" }, { langue: "Anglais", niveau: "Professionnel" }],
    experiences: [
      exp("Responsable HSE", "Site minier fictif — Boké", "2021-01", "", [
        "Déploie le plan de prévention : -45 % d'incidents en 2 ans.",
        "Réalise 24 audits internes par an.",
        "Forme 400 personnes (EPI, travail en hauteur, incendie).",
      ]),
      exp("Superviseure sécurité", "Chantier industriel fictif — Conakry", "2017-01", "2020-12", [
        "Anime les causeries sécurité quotidiennes et contrôle les permis de travail.",
        "Analyse les accidents par la méthode de l'arbre des causes.",
      ]),
      exp("Agente de prévention", "Entreprise BTP fictive — Kindia", "2015-01", "2016-12", [
        "Contrôle le port des EPI et anime les quarts d'heure sécurité.",
      ]),
    ],
    formations: [form("Licence Hygiène, Sécurité, Environnement", "Université fictive de Conakry", "2011-10", "2014-07"), form("Certification ISO 45001 — Auditeur interne", "Organisme fictif", "2020-02", "2020-03")],
    chiffres: [ch("-45 %", "d'incidents en 2 ans"), ch("8 ans", "d'expérience HSE"), ch("400", "personnes formées")],
    realisations: ["Certification ISO 45001 du site obtenue au premier audit", "1 000 jours sans accident avec arrêt sur un chantier de 300 personnes"],
    atouts: ["Leadership terrain", "Rigueur et pédagogie"],
    referents: [],
    niveaux: {},
  },
  {
    prenom: "Mohamed", nom: "CISSÉ", email: "mohamed.cisse@example.com",
    poste: "Responsable logistique et transport", domaine: "transport", formule: "Premium", style: "epure",
    telephone: "+224 600 00 00 09", adresse: "Kamsar, Boké", mobilite: "Toute la Guinée",
    linkedin: "linkedin.com/in/mohamed-cisse-exemple",
    profil: "Responsable logistique avec 9 ans d'expérience en transport de marchandises et de minerai. Gestion de flotte, planification des rotations et maîtrise des coûts, avec 98 % de livraisons à l'heure. Objectif : responsable transport.",
    competences: ["Gestion de flotte", "Planification des rotations", "Maîtrise des coûts", "Sécurité routière", "Excel", "Gestion des stocks"],
    complements: ["Permis C, D et E", "Formation sécurité routière", "Secourisme (SST)"],
    langues: [{ langue: "Français", niveau: "Courant" }, { langue: "Malinké", niveau: "Langue maternelle" }, { langue: "Anglais", niveau: "Professionnel" }],
    experiences: [
      exp("Responsable transport", "Transport de minerai fictif — Kamsar", "2020-01", "", [
        "Pilote une flotte de 60 camions et 75 chauffeurs.",
        "Porte le taux de livraisons à l'heure à 98 %.",
        "Réduit de 10 % la consommation de carburant.",
      ]),
      exp("Chef de parc", "Logistique fictive — Conakry", "2016-01", "2019-12", [
        "Suit les entretiens et la disponibilité de la flotte.",
        "Met en place un tableau de bord des rotations.",
      ]),
      exp("Agent d'exploitation", "Transport routier fictif — Conakry", "2014-01", "2015-12", [
        "Affecte les chauffeurs et suit les bons de livraison.",
      ]),
    ],
    formations: [form("Licence en logistique et transport", "Université fictive de Conakry", "2010-10", "2013-07"), form("Formation sécurité routière", "Centre fictif", "2019-04", "2019-05")],
    chiffres: [ch("9 ans", "en logistique"), ch("60", "camions gérés"), ch("98 %", "livraisons à l'heure")],
    realisations: ["Nouveau planning des rotations : +18 % de tonnage transporté", "Accidents de la route réduits de 35 % en un an"],
    atouts: ["Connaissance des axes routiers", "Négociation fournisseurs"],
    referents: [],
    niveaux: {},
  },
  {
    prenom: "Hawa", nom: "KEÏTA", email: "hawa.keita@example.com",
    poste: "Infirmière diplômée d'État", domaine: "sante", formule: "ONG", style: "epure",
    telephone: "+224 600 00 00 10", adresse: "Kankan", mobilite: "Kankan, Siguiri, Conakry",
    linkedin: "",
    profil: "Infirmière diplômée d'État avec 6 ans d'expérience en hôpital régional et en projets de santé communautaire. Prise en charge de la santé maternelle et infantile et campagnes de vaccination. Objectif : coordinatrice santé dans une ONG.",
    competences: ["Soins infirmiers", "Santé maternelle et infantile", "Campagnes de vaccination", "Éducation sanitaire", "Collecte de données (DHIS2)"],
    complements: ["Diplôme d'État d'infirmière", "Formation prévention des infections (2022)", "Kobo Toolbox"],
    langues: [{ langue: "Français", niveau: "Courant (C1)" }, { langue: "Malinké", niveau: "Langue maternelle" }, { langue: "Anglais", niveau: "Intermédiaire (B1)" }],
    experiences: [
      exp("Infirmière, projet santé communautaire", "ONG fictive Santé Plus — Kankan", "2021-06", "", [
        "Suit 1 200 femmes enceintes dans 8 centres de santé.",
        "Organise 3 campagnes de vaccination par an avec les relais communautaires.",
        "Forme 40 agents de santé communautaire.",
        "Saisit les données mensuelles dans DHIS2.",
      ]),
      exp("Infirmière", "Hôpital régional fictif — Kankan", "2018-09", "2021-05", [
        "Assure les soins dans un service de pédiatrie de 30 lits.",
        "Participe aux gardes de nuit et aux urgences.",
      ]),
    ],
    formations: [form("Diplôme d'État d'infirmière", "École nationale de santé fictive — Kindia", "2015-10", "2018-07")],
    chiffres: [ch("6 ans", "de soins"), ch("1 200", "femmes suivies"), ch("40", "agents formés")],
    realisations: ["3 campagnes de vaccination par an organisées avec les relais communautaires"],
    atouts: ["Travail en zone rurale", "Écoute"],
    referents: [
      { nom: "Dr Fanta KOUYATÉ (fictive)", fonction: "Coordinatrice médicale, ONG fictive Santé Plus", contact: "+224 600 00 10 10" },
      { nom: "Moussa DIABATÉ (fictif)", fonction: "Major de service, Hôpital régional fictif", contact: "+224 600 00 10 11" },
    ],
    niveaux: {},
  },
  {
    prenom: "Ousmane", nom: "TOURÉ", email: "ousmane.toure@example.com",
    poste: "Chef de réception hôtelière", domaine: "hotellerie", formule: "Premium", style: "bandeau",
    telephone: "+224 600 00 00 11", adresse: "Kaloum, Conakry", mobilite: "Conakry",
    linkedin: "linkedin.com/in/ousmane-toure-exemple",
    profil: "Chef de réception avec 7 ans d'expérience en hôtellerie d'affaires. Accueil de clientèle internationale, gestion des réservations et encadrement d'équipe. Objectif : responsable hébergement.",
    competences: ["Accueil client", "Gestion des réservations", "Encadrement d'équipe", "Gestion des réclamations", "Caisse et facturation"],
    complements: ["Logiciel hôtelier Opera (notions)", "Formation service client (2020)"],
    langues: [{ langue: "Français", niveau: "Courant" }, { langue: "Anglais", niveau: "Courant (B2)" }, { langue: "Soussou", niveau: "Langue maternelle" }],
    experiences: [
      exp("Chef de réception", "Hôtel d'affaires fictif — Kaloum", "2021-02", "", [
        "Encadre une équipe de 8 réceptionnistes en 3 équipes.",
        "Porte la note de satisfaction clients de 7,8 à 8,9 sur 10.",
        "Gère 120 chambres et les réservations de groupes.",
      ]),
      exp("Réceptionniste", "Hôtel fictif — Conakry", "2017-06", "2021-01", [
        "Accueille la clientèle, gère les arrivées et les départs.",
        "Traite les réservations en français et en anglais.",
      ]),
    ],
    formations: [form("BTS Hôtellerie et tourisme", "École hôtelière fictive — Conakry", "2015-10", "2017-06")],
    chiffres: [ch("7 ans", "en hôtellerie"), ch("120", "chambres gérées"), ch("8,9/10", "satisfaction clients")],
    realisations: ["Satisfaction clients portée de 7,8 à 8,9 sur 10"],
    atouts: ["Présentation soignée", "Travail en horaires décalés"],
    referents: [],
    niveaux: {},
  },
  {
    prenom: "Kadiatou", nom: "CONDÉ", email: "kadiatou.conde@example.com",
    poste: "Chargée de projets communautaires", domaine: "social", formule: "Standard", style: "centre",
    telephone: "+224 600 00 00 12", adresse: "N'Zérékoré", mobilite: "Guinée forestière, Conakry",
    linkedin: "linkedin.com/in/kadiatou-conde-exemple",
    profil: "Chargée de projets avec 5 ans d'expérience en développement communautaire et protection de l'enfance. Animation de groupements de femmes et suivi-évaluation. Objectif : coordinatrice de projet dans une ONG internationale.",
    competences: ["Gestion de projet", "Animation communautaire", "Suivi-évaluation", "Protection de l'enfance", "Rédaction de rapports"],
    complements: ["Kobo Toolbox", "Excel", "Formation gestion du cycle de projet (2022)"],
    langues: [{ langue: "Français", niveau: "Courant (C1)" }, { langue: "Kpèlè", niveau: "Langue maternelle" }, { langue: "Anglais", niveau: "Intermédiaire (B1)" }],
    experiences: [
      exp("Chargée de projets communautaires", "ONG fictive Avenir Enfants — N'Zérékoré", "2021-04", "", [
        "Accompagne 25 groupements de femmes dans des activités génératrices de revenus.",
        "Suit les indicateurs de 3 projets financés par des bailleurs.",
        "Rédige les rapports trimestriels aux bailleurs.",
      ]),
      exp("Animatrice communautaire", "Association fictive — N'Zérékoré", "2019-01", "2021-03", [
        "Anime des séances de sensibilisation dans 12 villages.",
        "Organise les réunions avec les autorités locales.",
      ]),
    ],
    formations: [form("Licence en sociologie", "Université fictive de N'Zérékoré", "2014-10", "2018-07")],
    chiffres: [ch("5 ans", "en projets"), ch("25", "groupements accompagnés"), ch("12", "villages")],
    realisations: ["25 groupements de femmes accompagnés dans des activités génératrices de revenus"],
    atouts: ["Terrain en zone rurale", "Médiation"],
    referents: [],
    niveaux: {},
  },
];

const sb = createClient(url, cle);
const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

const { data: tous, error } = await sb.from("dossiers").select("*");
if (error) {
  console.error("Lecture impossible :", error.message);
  process.exit(1);
}
const fichier = `${homedir()}/sauvegarde-dossiers-${new Date().toISOString().slice(0, 10)}.json`;
writeFileSync(fichier, JSON.stringify(tous, null, 2));
console.log(`Sauvegarde : ${fichier} (${tous.length} dossiers)`);

let ok = 0;
for (const { cible, ...champs } of DOSSIERS) {
  const ligne = { ...champs, source: "demo" };
  const existant =
    (cible && tous.find((x) => norm(`${x.prenom} ${x.nom}`) === cible)) || tous.find((x) => x.email === champs.email);
  const r = existant
    ? await sb.from("dossiers").update(ligne).eq("id", existant.id).select("id")
    : await sb.from("dossiers").insert({ ...ligne, statut: "En cours" }).select("id");
  if (r.error || !r.data?.length) {
    console.error(`ÉCHEC ${champs.prenom} ${champs.nom} : ${r.error?.message ?? "aucune ligne modifiée (droits ?)"}`);
  } else {
    ok++;
    console.log(`${existant ? "Rempli " : "Créé   "} ${champs.prenom} ${champs.nom} — ${champs.domaine}, ${champs.formule}${champs.formule === "Premium" ? ` (${champs.style})` : ""}`);
  }
}
console.log(`Terminé : ${ok}/${DOSSIERS.length}`);
