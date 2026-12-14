-- Données de démonstration FICTIVES (FDT CV Studio). À exécuter dans Supabase > SQL Editor,
-- après la migration 20261209000000_cv_complet.sql.
-- 1) Sauvegarde complète de la table avant modification (à garder jusqu'à validation).
CREATE TABLE IF NOT EXISTS public.dossiers_sauvegarde_20261209 AS TABLE public.dossiers;

-- 2) Mise à jour des 6 dossiers de test (repérés par prénom + nom actuels).
BEGIN;
UPDATE public.dossiers SET
  prenom = 'Mariama',
  nom = 'DIALLO',
  email = 'mariama.diallo@example.com',
  poste = 'Chargée des ressources humaines',
  domaine = 'admin',
  formule = 'standard',
  telephone = '+224 600 00 00 01',
  adresse = 'Kaloum, Conakry',
  mobilite = 'Conakry, Boké',
  profil = 'Chargée RH avec 5 ans d''expérience dans les secteurs minier et du conseil. Maîtrise de la paie, des déclarations CNSS et du Code du travail guinéen. Objectif : piloter le recrutement local d''un site industriel.',
  competences = '["Administration du personnel", "Recrutement et intégration", "Paie et déclarations CNSS", "Code du travail guinéen", "Excel avancé (tableaux croisés)"]'::jsonb,
  complements = '["Microsoft 365", "Logiciel de paie Sage", "Formation continue : droit social guinéen (2023)"]'::jsonb,
  langues = '[{"langue": "Français", "niveau": "Courant (C1)"}, {"langue": "Pular", "niveau": "Langue maternelle"}, {"langue": "Soussou", "niveau": "Courant"}, {"langue": "Anglais", "niveau": "Intermédiaire (B1)"}]'::jsonb,
  experiences = '[{"titre": "Assistante ressources humaines", "entreprise": "Société minière fictive SMF — Kamsar, Boké", "dateDebut": "2021-03", "dateFin": "", "description": "- Gère les dossiers administratifs de 320 salariés (contrats, absences, congés).\n- Prépare la paie mensuelle et les déclarations CNSS, sans pénalité de retard depuis 2022.\n- Organise 45 recrutements locaux par an avec les autorités préfectorales.\n- Met en place un tableau de bord RH sous Excel suivi chaque mois par la direction."}, {"titre": "Stagiaire ressources humaines", "entreprise": "Cabinet Conseil Fictif — Conakry", "dateDebut": "2019-09", "dateFin": "2021-02", "description": "- Présélectionne les candidatures pour 12 missions de recrutement.\n- Rédige les fiches de poste et les annonces diffusées sur les réseaux professionnels.\n- Archive et numérise 1 500 dossiers du personnel."}]'::jsonb,
  formations = '[{"diplome": "Licence en gestion des ressources humaines", "etablissement": "Université Général Lansana Conté de Sonfonia — Conakry", "dateDebut": "2015-10", "dateFin": "2019-07", "description": "Mention Bien"}]'::jsonb
WHERE regexp_replace(trim(prenom || ' ' || nom), '\s+', ' ', 'g') = 'BARIEU SERVICE';
UPDATE public.dossiers SET
  prenom = 'Ibrahima',
  nom = 'SAMOURA',
  email = 'ibrahima.samoura@example.com',
  poste = 'Développeur web et mobile',
  domaine = 'numerique',
  formule = 'premium',
  telephone = '+224 600 00 00 02',
  adresse = 'Ratoma, Conakry',
  mobilite = 'Conakry, télétravail',
  profil = 'Développeur web et mobile avec 4 ans d''expérience sur des applications de gestion et de paiement mobile. Spécialisé en React, Next.js et PostgreSQL. Objectif : rejoindre une équipe produit d''une banque ou d''un opérateur.',
  competences = '["JavaScript / TypeScript", "React et Next.js", "Node.js et API REST", "PostgreSQL et Supabase", "Git et déploiement continu"]'::jsonb,
  complements = '["Intégration de paiements mobile money", "Figma (maquettes)", "Certification en ligne : développement web full stack (2022)"]'::jsonb,
  langues = '[{"langue": "Français", "niveau": "Courant (C1)"}, {"langue": "Malinké", "niveau": "Langue maternelle"}, {"langue": "Anglais", "niveau": "Avancé (B2)"}]'::jsonb,
  experiences = '[{"titre": "Développeur web", "entreprise": "Agence Numérique Fictive — Conakry", "dateDebut": "2022-01", "dateFin": "", "description": "- Développe 6 applications de gestion pour des PME guinéennes (stocks, facturation, RH).\n- Intègre le paiement mobile money : 3 000 transactions par mois traitées sans incident majeur.\n- Réduit de 40 % le temps de chargement d''une application grâce à l''optimisation des requêtes.\n- Forme 2 développeurs juniors aux bonnes pratiques Git."}, {"titre": "Développeur stagiaire", "entreprise": "Start-up Fictive — Conakry", "dateDebut": "2021-03", "dateFin": "2021-12", "description": "- Développe le tableau de bord d''une application de livraison en React.\n- Rédige les tests automatisés des fonctions de paiement."}]'::jsonb,
  formations = '[{"diplome": "Licence en génie informatique", "etablissement": "Université Gamal Abdel Nasser de Conakry", "dateDebut": "2017-10", "dateFin": "2021-07", "description": ""}]'::jsonb
WHERE regexp_replace(trim(prenom || ' ' || nom), '\s+', ' ', 'g') = 'ALI SAM';
UPDATE public.dossiers SET
  prenom = 'Mina',
  nom = 'SOUMAH',
  email = 'mina.soumah@example.com',
  poste = 'Gestionnaire de stocks',
  domaine = 'commerce',
  formule = 'essentiel',
  telephone = '+224 600 00 00 03',
  adresse = 'Matoto, Conakry',
  mobilite = 'Conakry, Kindia',
  profil = 'Gestionnaire de stocks avec 7 ans d''expérience dans la distribution de produits de grande consommation. Rigoureuse sur les inventaires et la réduction des pertes. Objectif : responsable logistique d''un entrepôt.',
  competences = '["Gestion des stocks et inventaires", "Réception et contrôle des marchandises", "Logiciel de gestion commerciale", "Excel (suivi des stocks)", "Encadrement d''équipe"]'::jsonb,
  complements = '["Permis B", "Formation : gestion d''entrepôt (2021)"]'::jsonb,
  langues = '[{"langue": "Français", "niveau": "Courant"}, {"langue": "Soussou", "niveau": "Langue maternelle"}, {"langue": "Anglais", "niveau": "Notions"}]'::jsonb,
  experiences = '[{"titre": "Gestionnaire de stocks", "entreprise": "Distribution Fictive SARL — Matoto, Conakry", "dateDebut": "2020-02", "dateFin": "", "description": "- Gère un entrepôt de 1 200 références et 6 magasiniers.\n- Réduit les écarts d''inventaire de 4 % à moins de 1 % en 18 mois.\n- Planifie les réapprovisionnements avec 15 fournisseurs locaux et importateurs."}, {"titre": "Magasinière", "entreprise": "Commerce Général Fictif — Kindia", "dateDebut": "2017-01", "dateFin": "2020-01", "description": "- Réceptionne et contrôle les livraisons hebdomadaires.\n- Tient les fiches de stock et prépare 80 commandes clients par jour."}]'::jsonb,
  formations = '[{"diplome": "BTS en gestion commerciale", "etablissement": "Institut supérieur de commerce fictif — Conakry", "dateDebut": "2014-10", "dateFin": "2016-07", "description": ""}]'::jsonb
WHERE regexp_replace(trim(prenom || ' ' || nom), '\s+', ' ', 'g') = 'Mina SOUMAH';
UPDATE public.dossiers SET
  prenom = 'Mamadou',
  nom = 'BAH',
  email = 'mamadou.bah@example.com',
  poste = 'Directeur des opérations BTP',
  domaine = 'btp',
  formule = 'premium',
  telephone = '+224 600 00 00 04',
  adresse = 'Dixinn, Conakry',
  mobilite = 'Toute la Guinée',
  profil = 'Directeur des opérations avec 14 ans d''expérience en bâtiment et travaux publics. Pilote des chantiers routiers et immobiliers jusqu''à 25 milliards GNF. Objectif : diriger les opérations d''une entreprise de BTP en croissance.',
  competences = '["Pilotage de chantiers", "Budget et contrôle des coûts", "Planification (MS Project)", "Management d''équipes pluridisciplinaires", "Relations avec les maîtres d''ouvrage"]'::jsonb,
  complements = '["Formation HSE chantier (40 h)", "Sauveteur secouriste du travail (SST)", "AutoCAD"]'::jsonb,
  langues = '[{"langue": "Français", "niveau": "Courant (C2)"}, {"langue": "Pular", "niveau": "Langue maternelle"}, {"langue": "Anglais", "niveau": "Avancé (B2)"}]'::jsonb,
  experiences = '[{"titre": "Directeur des opérations", "entreprise": "BTP Fictif Guinée — Conakry", "dateDebut": "2018-01", "dateFin": "", "description": "- Dirige 4 conducteurs de travaux et 180 ouvriers sur 6 chantiers simultanés.\n- Livre 32 km de route bitumée dans les délais contractuels.\n- Réduit de 12 % les coûts de matériaux grâce à la centralisation des achats.\n- Fait passer le taux d''accidents avec arrêt de 9 à 2 par an."}, {"titre": "Conducteur de travaux", "entreprise": "Entreprise Fictive de Construction — Conakry", "dateDebut": "2012-03", "dateFin": "2017-12", "description": "- Suit la construction de 3 immeubles R+5 (budget, planning, qualité).\n- Coordonne les sous-traitants et les réceptions de travaux."}]'::jsonb,
  formations = '[{"diplome": "Master en génie civil", "etablissement": "Université Gamal Abdel Nasser de Conakry", "dateDebut": "2008-10", "dateFin": "2011-07", "description": ""}]'::jsonb
WHERE regexp_replace(trim(prenom || ' ' || nom), '\s+', ' ', 'g') = 'BARIEUs SERVICEs';
UPDATE public.dossiers SET
  prenom = 'Sékou',
  nom = 'KOUROUMA',
  email = 'sekou.kourouma@example.com',
  poste = 'Technicien de maintenance d''engins miniers',
  domaine = 'mines',
  formule = 'premium',
  telephone = '+224 600 00 00 05',
  adresse = 'Kamsar, Boké',
  mobilite = 'Boké, Siguiri, Kankan',
  profil = 'Technicien de maintenance avec 8 ans d''expérience sur engins miniers (tombereaux, chargeuses, foreuses). Culture HSE forte et zéro accident avec arrêt depuis 2019. Objectif : chef d''équipe maintenance sur un site de bauxite.',
  competences = '["Maintenance préventive et corrective", "Diagnostic hydraulique et électrique", "Lecture de schémas techniques", "Gestion des pièces détachées", "Consignation / déconsignation (LOTO)"]'::jsonb,
  complements = '["Sauveteur secouriste du travail (SST)", "Habilitation électrique (fictive)", "Permis C", "Formation HSE site minier"]'::jsonb,
  langues = '[{"langue": "Français", "niveau": "Courant (B2)"}, {"langue": "Malinké", "niveau": "Langue maternelle"}, {"langue": "Soussou", "niveau": "Courant"}, {"langue": "Anglais technique", "niveau": "Intermédiaire (A2)"}]'::jsonb,
  experiences = '[{"titre": "Technicien de maintenance d''engins", "entreprise": "Compagnie minière fictive — Kamsar, Boké", "dateDebut": "2019-05", "dateFin": "", "description": "- Entretient une flotte de 25 tombereaux et 6 chargeuses sur un site de bauxite.\n- Porte la disponibilité mécanique de la flotte de 82 % à 91 %.\n- Applique les procédures LOTO : zéro accident avec arrêt depuis 2019.\n- Forme 5 apprentis mécaniciens recrutés localement."}, {"titre": "Mécanicien poids lourds", "entreprise": "Garage Fictif Transport — Conakry", "dateDebut": "2016-02", "dateFin": "2019-04", "description": "- Répare camions et engins de chantier (moteur, freinage, hydraulique).\n- Tient le registre d''entretien de 40 véhicules."}]'::jsonb,
  formations = '[{"diplome": "BTS en maintenance industrielle", "etablissement": "Centre de formation professionnelle fictif — Conakry", "dateDebut": "2013-10", "dateFin": "2015-07", "description": ""}]'::jsonb
WHERE regexp_replace(trim(prenom || ' ' || nom), '\s+', ' ', 'g') = 'BARIEUj SERVICEj';
UPDATE public.dossiers SET
  prenom = 'Sultan Abdoul Madjid',
  nom = 'CAMARA',
  email = 'sultan.camara@example.com',
  poste = 'Assistant de direction',
  domaine = 'admin',
  formule = 'standard',
  telephone = '+224 600 00 00 06',
  adresse = 'Kindia',
  mobilite = 'Kindia, Conakry',
  profil = 'Assistant de direction avec plus de 10 ans d''expérience en gestion administrative et en organisation. Fiable sur l''agenda, le courrier et le suivi des dossiers sensibles. Objectif : assister une direction générale à Conakry.',
  competences = '["Gestion d''agenda et de déplacements", "Rédaction de courriers et comptes rendus", "Classement et archivage", "Accueil et relations avec les partenaires", "Word, Excel, Outlook"]'::jsonb,
  complements = '["Google Workspace", "Formation : secrétariat de direction (2015)"]'::jsonb,
  langues = '[{"langue": "Français", "niveau": "Courant (C1)"}, {"langue": "Soussou", "niveau": "Langue maternelle"}, {"langue": "Pular", "niveau": "Courant"}, {"langue": "Anglais", "niveau": "Intermédiaire (B1)"}]'::jsonb,
  experiences = '[{"titre": "Assistant de direction", "entreprise": "Société Fictive de Services — Kindia", "dateDebut": "2013-03", "dateFin": "", "description": "- Gère l''agenda et les déplacements du directeur général.\n- Rédige 30 courriers et comptes rendus par mois.\n- Met en place un archivage numérique et réduit de moitié le temps de recherche des dossiers.\n- Coordonne l''organisation de 4 conseils d''administration par an."}, {"titre": "Assistant administratif (stage)", "entreprise": "FDT Services", "dateDebut": "2009-12", "dateFin": "2013-02", "description": "- Accueille les clients et suit le traitement de leurs dossiers.\n- Saisit et classe les documents administratifs."}]'::jsonb,
  formations = '[{"diplome": "Licence en gestion des ressources humaines", "etablissement": "Université de Kindia", "dateDebut": "2006-10", "dateFin": "2009-07", "description": ""}]'::jsonb
WHERE regexp_replace(trim(prenom || ' ' || nom), '\s+', ' ', 'g') = 'Sultan Abdoul Madjid CAMARA';
COMMIT;

-- 3) Vérification : doit afficher 6 lignes.
SELECT prenom, nom, poste, domaine, formule FROM public.dossiers WHERE email LIKE '%@example.com';
