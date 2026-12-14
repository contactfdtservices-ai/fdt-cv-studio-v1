-- Origine du dossier (formulaire client, import…) et un seul envoi par lien de formulaire.
ALTER TABLE public.dossiers ADD COLUMN IF NOT EXISTS source text;
CREATE UNIQUE INDEX IF NOT EXISTS dossiers_source_formulaire_unique
  ON public.dossiers (source) WHERE source LIKE 'formulaire:%';
