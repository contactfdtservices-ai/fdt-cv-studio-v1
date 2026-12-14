-- Import du CV PDF d'un client (Supabase). À exécuter une fois dans SQL Editor.
-- 1) Colonne de référence du fichier (la table dossiers doit avoir une colonne id).
alter table public.dossiers add column if not exists cv_path text;

-- 2) Compartiment privé pour les PDF.
insert into storage.buckets (id, name, public)
values ('cv-clients', 'cv-clients', false)
on conflict (id) do nothing;

-- 3) Dépôt autorisé depuis l'app (clé anon), lecture interdite : les PDF restent privés.
--    Pour les consulter : tableau de bord Supabase > Storage > cv-clients.
drop policy if exists "cv-clients depot" on storage.objects;
create policy "cv-clients depot" on storage.objects
  for insert to anon
  with check (bucket_id = 'cv-clients');
