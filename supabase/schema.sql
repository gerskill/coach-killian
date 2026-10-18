-- Coach Killian : synchronisation entre appareils (iPhone, iPad, Mac)
-- À coller dans Supabase → SQL Editor → New query, puis « Run ». Peut être relancé sans risque.
--
-- Une ligne par « clé » et par utilisateur :
--   profile, presets, prefs, draft, courses, frigo        → la modification la plus récente gagne (updated_at)
--   workouts, weights, favs, myRecipes, log:AAAA-MM-JJ    → fusion élément par élément dans l'appli
--                                                           (1 ligne par jour de repas)
-- Jamais envoyés : la clé Claude, les photos physique.

create table if not exists public.user_data (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  key        text        not null check (char_length(key) between 1 and 64),
  value      jsonb       not null,
  updated_at timestamptz not null default now(),  -- heure de la modification (appareil) : la plus récente gagne
  synced_at  timestamptz not null default now(),  -- heure d'écriture côté serveur : synchro incrémentale
  primary key (user_id, key)
);

create index if not exists user_data_user_synced_idx on public.user_data (user_id, synced_at);

-- Chacun ne voit et ne modifie que ses propres lignes
alter table public.user_data enable row level security;

drop policy if exists "user_data: lire ses lignes"     on public.user_data;
drop policy if exists "user_data: créer ses lignes"    on public.user_data;
drop policy if exists "user_data: modifier ses lignes" on public.user_data;
drop policy if exists "user_data: supprimer ses lignes" on public.user_data;

create policy "user_data: lire ses lignes" on public.user_data
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "user_data: créer ses lignes" on public.user_data
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "user_data: modifier ses lignes" on public.user_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "user_data: supprimer ses lignes" on public.user_data
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;

-- Dernière écriture gagnante côté serveur : une modification plus ancienne que celle déjà
-- enregistrée est ignorée (l'appli récupère alors la version la plus récente et fusionne).
create or replace function public.user_data_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null;
  end if;
  new.synced_at := clock_timestamp();
  return new;
end;
$$;

drop trigger if exists user_data_before_write on public.user_data;
create trigger user_data_before_write
  before insert or update on public.user_data
  for each row execute function public.user_data_before_write();
