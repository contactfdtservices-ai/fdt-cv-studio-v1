# Cahier des Charges Fonctionnel — FDT CV STUDIO V1

## 1. Objectif de la V1
Créer un outil web privé, utilisé en interne par FDT Services, pour gérer la création, la correction, l'optimisation et la mise en page des CV des clients. 
**Périmètre strict** : Pas de comptes clients autonomes, pas de paiement en ligne, pas de SaaS. Mono-utilisateur (ou accès interne restreint).

## 2. Parcours Utilisateur Principal (Workflow)
1. **Création** : L'opérateur crée un nouveau dossier client.
2. **Import & Collecte** : Il importe l'ancien CV (PDF/Word) et saisit l'offre d'emploi ciblée.
3. **Traitement IA** : L'IA extrait les données, vérifie la grammaire, adapte le contenu à l'offre et signale les incohérences.
4. **Validation Humaine 1** : L'opérateur vérifie et corrige les données extraites (aucune invention tolérée).
5. **Mise en page** : L'opérateur choisit un gabarit HTML/CSS, prévisualise et ajuste.
6. **Contrôle Qualité** : L'outil effectue un contrôle ATS et génère un rapport de vérification.
7. **Export & Livraison** : Génération du PDF/DOCX final, téléchargement et archivage dans le dossier client.

## 3. Spécifications des Modules

### Module 1 : Tableau de bord
- **Compteurs** : Nombre de dossiers actifs, CV terminés ce mois-ci, CV en attente de validation.
- **Liste des dossiers récents** : Accès rapide aux 10 derniers dossiers modifiés.
- **Actions rapides** : Bouton "Nouveau dossier".

### Module 2 : Gestion des Clients et Dossiers
- **Fiche Client** : Nom, prénom, email, téléphone.
- **Fiche Dossier** : 
  - Poste ciblé / Offre d'emploi (texte brut ou URL).
    - Zone de dépôt (Drag & Drop) pour l'ancien CV (PDF, DOCX).
      - Stockage de l'historique des versions générées.
      - **Statuts du dossier** : "En cours", "En attente client", "Terminé".

      ### Module 3 : Assistant IA (Encadré)
      - **Extraction** : Lire le PDF/DOCX importé et remplir les champs (Expériences, Formations, Compétences).
      - **Analyse & Optimisation** : 
        - Correction orthographique et grammaticale.
          - Reformulation des expériences pour valoriser les résultats.
            - Adaptation sémantique selon l'offre d'emploi fournie.
            - **Alerte d'informations** : Signaler visuellement (rouge/orange) les dates manquantes, les doublons, les incohérences (ex: fin de contrat avant le début).
            - **Règle d'or IA** : Interdiction stricte d'inventer des données. L'IA propose, l'humain valide.

            ### Module 4 : Studio de Création & Export
            - **Bibliothèque** : Sélection parmi 2 ou 3 gabarits HTML/CSS de base (Sobre, Moderne, Classique).
            - **Éditeur** : Formulaire d'édition des données extraites pour ajustement manuel.
            - **Prévisualisation** : Rendu du CV en temps réel dans un iframe.
            - **Export** : 
              - Bouton "Exporter en PDF" (via Playwright).
                - Bouton "Exporter en DOCX".

                ### Module 5 : Contrôle Qualité (Checklist)
                - Validation des champs obligatoires (Nom, contact, au moins 1 expérience).
                - Vérification de la structure ATS (pas de tableaux complexes, polices lisibles, marges correctes).
                - Bouton de **"Validation Finale"** : débloque le téléchargement final et archive le dossier.

                ## 4. Architecture Technique V1 (Rappel)
                - **Framework** : Next.js (App Router) + TypeScript.
                - **Style** : Tailwind CSS.
                - **Base de données** : Supabase (PostgreSQL) pour stocker les clients/dossiers et Supabase Storage pour les fichiers.
                - **IA** : API OpenAI ou Claude (à connecter via le backend Next.js).
                - **Génération PDF** : Playwright.
                - **Génération DOCX** : Librairie `docx` (npm).

                ## 5. Ce qui est HORS PÉRIMÈTRE (V1)
                - Connexion des clients au logiciel (pas d'espace client).
                - Paiements en ligne (Stripe, etc.).
                - Gestion multi-utilisateurs avec rôles complexes.
                - Design ultra-personnalisé (on se concentre sur l'ATS et la lisibilité).

                ## 6. Critères de Succès de la V1
                - [ ] Je peux créer un client et importer un PDF.
                - [ ] L'IA me propose une reformulation sans inventer de faits.
                - [ ] Je peux choisir un gabarit et voir le rendu.
                - [ ] J'exporte un PDF propre, lisible par un robot ATS.
                - [ ] Aucune fuite de données (accès protégé par mot de passe simple).