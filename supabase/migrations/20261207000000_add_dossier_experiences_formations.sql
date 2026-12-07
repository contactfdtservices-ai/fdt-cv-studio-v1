ALTER TABLE public.dossiers
  ADD COLUMN IF NOT EXISTS experiences jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS formations jsonb NOT NULL DEFAULT '[]'::jsonb;
