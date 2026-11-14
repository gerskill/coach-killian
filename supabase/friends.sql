-- Coach Killian : cartes, amis et comparaisons
-- À coller dans Supabase → SQL Editor → New query, puis « Run ».
-- Peut être relancé sans risque. Ne touche pas à la table user_data (synchro).
-- Toi seul lis ta carte, et tes amis acceptés lisent la tienne. Un code ami
-- ne révèle que le pseudo, jamais la carte, tant que la demande n'est pas acceptée.

create table if not exists public.profiles (
  user_id      uuid        primary key references auth.users (id) on delete cascade,
  pseudo       text        not null check (char_length(trim(pseudo)) between 2 and 24),
  friend_code  text        not null check (friend_code ~ '^[A-Z0-9]{6,8}$'),
  card         jsonb,
  last_session jsonb,
  updated_at   timestamptz not null default now()
);

create unique index if not exists profiles_pseudo_lower_idx on public.profiles (lower(pseudo));
create unique index if not exists profiles_friend_code_idx on public.profiles (friend_code);

create table if not exists public.friendships (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  friend_id  uuid        not null references auth.users (id) on delete cascade,
  status     text        not null check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create index if not exists friendships_friend_idx on public.friendships (friend_id, status);

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;

drop policy if exists "profiles: lire soi ou un ami accepté" on public.profiles;
drop policy if exists "profiles: créer sa fiche" on public.profiles;
drop policy if exists "profiles: modifier sa fiche" on public.profiles;
drop policy if exists "profiles: supprimer sa fiche" on public.profiles;

create policy "profiles: lire soi ou un ami accepté" on public.profiles
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.friendships f
      where f.status = 'accepted'
        and f.user_id = (select auth.uid())
        and f.friend_id = profiles.user_id
    )
  );

create policy "profiles: créer sa fiche" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "profiles: modifier sa fiche" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "profiles: supprimer sa fiche" on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "friendships: lire ses demandes" on public.friendships;
drop policy if exists "friendships: envoyer une demande" on public.friendships;
drop policy if exists "friendships: répondre à une demande" on public.friendships;
drop policy if exists "friendships: retirer un ami" on public.friendships;

create policy "friendships: lire ses demandes" on public.friendships
  for select to authenticated
  using ((select auth.uid()) in (user_id, friend_id));

create policy "friendships: envoyer une demande" on public.friendships
  for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending');

create policy "friendships: répondre à une demande" on public.friendships
  for update to authenticated
  using ((select auth.uid()) = friend_id and status = 'pending')
  with check ((select auth.uid()) in (user_id, friend_id));

create policy "friendships: retirer un ami" on public.friendships
  for delete to authenticated
  using ((select auth.uid()) in (user_id, friend_id));

revoke all on public.profiles from anon, public;
revoke all on public.friendships from anon, public;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.friendships to authenticated;

create or replace function public.profiles_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before insert or update on public.profiles
  for each row execute function public.profiles_touch();

create or replace function public.lookup_friend_code(p_code text)
returns table (user_id uuid, pseudo text)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  return query
    select p.user_id, p.pseudo
    from public.profiles p
    where p.friend_code = upper(trim(p_code))
      and p.user_id <> auth.uid()
    limit 1;
end;
$$;

create or replace function public.request_friendship(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  them uuid;
  their_pseudo text;
  st text;
  rev text;
begin
  if me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  select p.user_id, p.pseudo into them, their_pseudo
    from public.profiles p
    where p.friend_code = upper(trim(p_code))
    limit 1;
  if them is null then
    return jsonb_build_object('ok', false, 'error', 'unknown_code');
  end if;
  if them = me then
    return jsonb_build_object('ok', false, 'error', 'self');
  end if;
  select f.status into st from public.friendships f
    where f.user_id = me and f.friend_id = them;
  select f.status into rev from public.friendships f
    where f.user_id = them and f.friend_id = me;
  if st = 'accepted' or rev = 'accepted' then
    return jsonb_build_object('ok', true, 'already', true, 'pseudo', their_pseudo, 'user_id', them);
  end if;
  if st = 'pending' then
    return jsonb_build_object('ok', true, 'pending', true, 'pseudo', their_pseudo, 'user_id', them);
  end if;
  if rev = 'pending' then
    update public.friendships
      set status = 'accepted', updated_at = now()
      where user_id = them and friend_id = me;
    insert into public.friendships (user_id, friend_id, status)
      values (me, them, 'accepted')
      on conflict (user_id, friend_id) do update set status = 'accepted', updated_at = now();
    return jsonb_build_object('ok', true, 'accepted', true, 'pseudo', their_pseudo, 'user_id', them);
  end if;
  insert into public.friendships (user_id, friend_id, status)
    values (me, them, 'pending')
    on conflict (user_id, friend_id) do update set status = 'pending', updated_at = now();
  return jsonb_build_object('ok', true, 'pending', true, 'pseudo', their_pseudo, 'user_id', them);
end;
$$;

create or replace function public.respond_friendship(p_from uuid, p_accept boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  st text;
begin
  if me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  select f.status into st from public.friendships f
    where f.user_id = p_from and f.friend_id = me;
  if st is null or st <> 'pending' then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if p_accept then
    update public.friendships
      set status = 'accepted', updated_at = now()
      where user_id = p_from and friend_id = me;
    insert into public.friendships (user_id, friend_id, status)
      values (me, p_from, 'accepted')
      on conflict (user_id, friend_id) do update set status = 'accepted', updated_at = now();
    return jsonb_build_object('ok', true, 'accepted', true);
  end if;
  delete from public.friendships where user_id = p_from and friend_id = me;
  return jsonb_build_object('ok', true, 'rejected', true);
end;
$$;

create or replace function public.remove_friend(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  delete from public.friendships
    where (user_id = me and friend_id = p_id) or (user_id = p_id and friend_id = me);
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.lookup_friend_code(text) from public, anon;
revoke all on function public.request_friendship(text) from public, anon;
revoke all on function public.respond_friendship(uuid, boolean) from public, anon;
revoke all on function public.remove_friend(uuid) from public, anon;
grant execute on function public.lookup_friend_code(text) to authenticated;
grant execute on function public.request_friendship(text) to authenticated;
grant execute on function public.respond_friendship(uuid, boolean) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
