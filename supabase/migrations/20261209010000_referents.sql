-- Références du candidat (2 à 3 personnes, avec leur accord).
ALTER TABLE public.dossiers
  ADD COLUMN IF NOT EXISTS referents jsonb NOT NULL DEFAULT '[]'::jsonb;
