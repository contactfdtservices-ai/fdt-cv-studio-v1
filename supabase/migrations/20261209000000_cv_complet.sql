-- Rubriques complètes du CV, enregistrées dans le dossier (et non plus seulement sur l'appareil).
ALTER TABLE public.dossiers
  ADD COLUMN IF NOT EXISTS telephone text,
  ADD COLUMN IF NOT EXISTS adresse text,
  ADD COLUMN IF NOT EXISTS mobilite text,
  ADD COLUMN IF NOT EXISTS profil text,
  ADD COLUMN IF NOT EXISTS competences jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS complements jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS langues jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS domaine text,
  ADD COLUMN IF NOT EXISTS formule text;
