-- Chitrakaram database schema for Supabase.
-- Run this once: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.

-- 1. Profiles (one row per user, created automatically on signup)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), new.email);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper used by security policies. Security definer avoids recursive policy checks.
create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- 2. Saved designs
create table if not exists public.designs (
  id text not null,
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default 'Untitled poster',
  design jsonb not null,
  thumb text,
  updated_at timestamptz not null default now(),
  primary key (owner, id),
  constraint design_size check (pg_column_size(design) < 4000000),
  constraint thumb_size check (thumb is null or length(thumb) < 300000)
);
create index if not exists designs_owner_idx on public.designs (owner, updated_at desc);

-- 3. Contact messages and ratings
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 5 and 200),
  topic text not null default 'general' check (char_length(topic) <= 30),
  message text not null check (char_length(message) between 5 and 4000),
  rating smallint check (rating between 1 and 5),
  status text not null default 'new' check (status in ('new','read','done'))
);

-- 4. Row Level Security: nobody can touch anything unless a policy allows it
alter table public.profiles enable row level security;
alter table public.designs  enable row level security;
alter table public.messages enable row level security;

-- profiles: you can read your own row; admins can read all. Nobody can change is_admin from the browser.
drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own name" on public.profiles;
create policy "profiles update own name" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid() and is_admin = (select p.is_admin from public.profiles p where p.id = auth.uid()));

-- designs: users manage only their own; admins can read all (for the stats count)
drop policy if exists "designs read own or admin" on public.designs;
create policy "designs read own or admin" on public.designs for select
  using (owner = auth.uid() or public.is_admin());
drop policy if exists "designs insert own" on public.designs;
create policy "designs insert own" on public.designs for insert with check (owner = auth.uid());
drop policy if exists "designs update own" on public.designs;
create policy "designs update own" on public.designs for update using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists "designs delete own" on public.designs;
create policy "designs delete own" on public.designs for delete using (owner = auth.uid());

-- messages: anyone (even logged out) can send one; only admins can read or change them
drop policy if exists "messages anyone can send" on public.messages;
create policy "messages anyone can send" on public.messages for insert
  with check (status = 'new' and (user_id is null or user_id = auth.uid()));
drop policy if exists "messages admin read" on public.messages;
create policy "messages admin read" on public.messages for select using (public.is_admin());
drop policy if exists "messages admin update" on public.messages;
create policy "messages admin update" on public.messages for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "messages admin delete" on public.messages;
create policy "messages admin delete" on public.messages for delete using (public.is_admin());

-- 5. Make yourself the admin AFTER you sign up on the site (replace the email, then run):
--    update public.profiles set is_admin = true where email = 'you@example.com';

-- =====================================================================
-- 6. Owner tools (v2): editable site text, owner-published templates, hidden built-in templates.
--    Safe to run again if you already ran the sections above.
-- =====================================================================

-- Editable page text. One row per text; the page keeps its built-in text until a row exists.
create table if not exists public.site_content (
  key text primary key check (char_length(key) <= 80),
  value text not null check (char_length(value) <= 4000),
  updated_at timestamptz not null default now()
);

-- Templates published by the owner (they appear first in the gallery).
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  category text not null check (char_length(category) <= 40),
  lang text not null check (char_length(lang) <= 8),
  design jsonb not null,
  published boolean not null default true,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint tpl_size check (pg_column_size(design) < 4000000)
);

-- Built-in templates the owner has hidden (just their ids).
create table if not exists public.hidden_templates (
  id text primary key check (char_length(id) <= 80),
  hidden_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
alter table public.templates enable row level security;
alter table public.hidden_templates enable row level security;

drop policy if exists "content public read" on public.site_content;
create policy "content public read" on public.site_content for select using (true);
drop policy if exists "content admin write" on public.site_content;
create policy "content admin write" on public.site_content for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "templates read published or admin" on public.templates;
create policy "templates read published or admin" on public.templates for select using (published or public.is_admin());
drop policy if exists "templates admin write" on public.templates;
create policy "templates admin write" on public.templates for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "hidden public read" on public.hidden_templates;
create policy "hidden public read" on public.hidden_templates for select using (true);
drop policy if exists "hidden admin write" on public.hidden_templates;
create policy "hidden admin write" on public.hidden_templates for all using (public.is_admin()) with check (public.is_admin());

-- ===== v3: member settings, member templates, likes =====
alter table public.profiles add column if not exists settings jsonb not null default '{}'::jsonb;
alter table public.profiles drop constraint if exists profiles_settings_size;
alter table public.profiles add constraint profiles_settings_size check (pg_column_size(settings) < 20000);
alter table public.templates add column if not exists author text not null default '' check (char_length(author) <= 80);
drop policy if exists "templates read published or admin" on public.templates;
drop policy if exists "templates read published own or admin" on public.templates;
create policy "templates read published own or admin" on public.templates for select using (published or created_by = auth.uid() or public.is_admin());
drop policy if exists "templates member insert" on public.templates;
create policy "templates member insert" on public.templates for insert with check (auth.uid() is not null and created_by = auth.uid());
drop policy if exists "templates member update own" on public.templates;
create policy "templates member update own" on public.templates for update using (created_by = auth.uid()) with check (created_by = auth.uid());
drop policy if exists "templates member delete own" on public.templates;
create policy "templates member delete own" on public.templates for delete using (created_by = auth.uid());
create or replace function public.limit_member_templates() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and (select count(*) from public.templates where created_by = new.created_by) >= 40 then
    raise exception 'You can keep up to 40 templates. Delete one to add another.';
  end if;
  return new;
end $$;
drop trigger if exists templates_limit on public.templates;
create trigger templates_limit before insert on public.templates for each row execute function public.limit_member_templates();
create table if not exists public.template_likes (
  template_id text not null check (char_length(template_id) <= 80),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (template_id, user_id)
);
alter table public.template_likes enable row level security;
drop policy if exists "likes read own" on public.template_likes;
create policy "likes read own" on public.template_likes for select using (user_id = auth.uid());
drop policy if exists "likes insert own" on public.template_likes;
create policy "likes insert own" on public.template_likes for insert with check (user_id = auth.uid());
drop policy if exists "likes delete own" on public.template_likes;
create policy "likes delete own" on public.template_likes for delete using (user_id = auth.uid());
create or replace function public.template_like_counts() returns table(template_id text, n bigint) language sql stable security definer set search_path = public as $$
  select template_id, count(*) from public.template_likes group by template_id;
$$;
revoke all on function public.template_like_counts() from public;
grant execute on function public.template_like_counts() to anon, authenticated;
create or replace function public.drop_template_likes() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from public.template_likes where template_id = 'c:' || old.id::text; return old; end $$;
drop trigger if exists templates_drop_likes on public.templates;
create trigger templates_drop_likes after delete on public.templates for each row execute function public.drop_template_likes();
-- Account deletion runs in the Edge Function supabase/functions/delete-account (service key stays on the server).
revoke execute on function public.drop_template_likes() from public, anon, authenticated;
revoke execute on function public.limit_member_templates() from public, anon, authenticated;

-- 7. Shareable links (snapshot of a design, readable by anyone who has the link)
create table if not exists public.design_shares (
  token text primary key default replace(gen_random_uuid()::text,'-',''),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  design_id text,
  name text not null default 'Untitled poster',
  design jsonb not null,
  thumb text,
  created_at timestamptz not null default now(),
  constraint share_size check (pg_column_size(design) < 4000000),
  constraint share_thumb check (thumb is null or length(thumb) < 300000)
);
alter table public.design_shares enable row level security;
drop policy if exists "shares read own" on public.design_shares;
drop policy if exists "shares insert own" on public.design_shares;
drop policy if exists "shares delete own" on public.design_shares;
create policy "shares read own" on public.design_shares for select using (owner = auth.uid());
create policy "shares insert own" on public.design_shares for insert with check (owner = auth.uid());
create policy "shares delete own" on public.design_shares for delete using (owner = auth.uid());
create or replace function public.get_shared_design(t text)
returns table(name text, design jsonb, thumb text)
language sql security definer set search_path = public as
$$ select s.name, s.design, s.thumb from public.design_shares s where s.token = t $$;
revoke execute on function public.get_shared_design(text) from public;
grant execute on function public.get_shared_design(text) to anon, authenticated;

-- =====================================================================
-- 8. Audit fixes (December 2026): abuse limits, input checks, share-link cleanup.
--    Safe to run once. Also saved as migration "audit_abuse_limits_and_share_cleanup".
-- =====================================================================

-- Names: cap length (the signup trigger truncates so a long name can never break signup)
alter table public.profiles add constraint profiles_name_len check (char_length(name) <= 80);
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'name', ''), 80), new.email);
  return new;
end $$;
alter table public.designs add constraint designs_name_len check (char_length(name) <= 200);
alter table public.designs add constraint designs_id_len check (char_length(id) <= 80);
alter table public.design_shares add constraint shares_name_len check (char_length(name) <= 200);
alter table public.design_shares add constraint shares_design_id_len check (design_id is null or char_length(design_id) <= 80);

-- Contact form: email shape + rate limits (per network, per member, and a global ceiling).
-- A one-way hash of the network address is stored, never the address itself.
alter table public.messages add column if not exists ip_hash text;
alter table public.messages add constraint messages_email_format check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');
create index if not exists messages_ip_hash_idx on public.messages (ip_hash, created_at desc);
create index if not exists messages_created_idx on public.messages (created_at desc);
create or replace function public.limit_messages() returns trigger
language plpgsql security definer set search_path = public as $$
declare h json; ip text; n int;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  ip := coalesce(nullif(h->>'cf-connecting-ip',''), nullif(h->>'x-real-ip',''), nullif(split_part(coalesce(h->>'x-forwarded-for',''), ',', 1),''));
  new.ip_hash := null;
  if ip is not null then
    new.ip_hash := encode(sha256(convert_to('chitrakaram-msg-v1:' || trim(ip), 'UTF8')), 'hex');
    select count(*) into n from public.messages where ip_hash = new.ip_hash and created_at > now() - interval '1 hour';
    if n >= 5 then raise exception 'Too many messages from your network. Please try again in an hour.'; end if;
  end if;
  if new.user_id is not null then
    select count(*) into n from public.messages where user_id = new.user_id and created_at > now() - interval '1 hour';
    if n >= 10 then raise exception 'Too many messages. Please try again in an hour.'; end if;
  end if;
  select count(*) into n from public.messages where created_at > now() - interval '1 hour';
  if n >= 200 then raise exception 'Too many messages right now. Please try again later.'; end if;
  return new;
end $$;
drop trigger if exists messages_limit on public.messages;
create trigger messages_limit before insert on public.messages for each row execute function public.limit_messages();

-- Per-member quotas on saved designs (100 designs, 60 MB) and share links (50 links, 40 MB)
create or replace function public.enforce_design_quota() returns trigger
language plpgsql security definer set search_path = public as $$
declare cnt int; used bigint; sz bigint;
begin
  sz := pg_column_size(new.design) + coalesce(length(new.thumb), 0);
  select count(*), coalesce(sum(pg_column_size(design) + coalesce(length(thumb), 0)), 0) into cnt, used
    from public.designs where owner = new.owner and id <> new.id;
  if cnt >= 100 then raise exception 'Design limit reached (100). Delete an old design to save a new one.'; end if;
  if used + sz > 62914560 then raise exception 'Storage limit reached (60 MB). Delete an old design to save more.'; end if;
  return new;
end $$;
drop trigger if exists designs_quota on public.designs;
create trigger designs_quota before insert or update of design, thumb on public.designs for each row execute function public.enforce_design_quota();

create or replace function public.enforce_share_quota() returns trigger
language plpgsql security definer set search_path = public as $$
declare cnt int; used bigint; sz bigint;
begin
  sz := pg_column_size(new.design) + coalesce(length(new.thumb), 0);
  select count(*), coalesce(sum(pg_column_size(design) + coalesce(length(thumb), 0)), 0) into cnt, used
    from public.design_shares where owner = new.owner;
  if cnt >= 50 then raise exception 'Share link limit reached (50). Revoke an old link first.'; end if;
  if used + sz > 41943040 then raise exception 'Share storage limit reached (40 MB). Revoke an old link first.'; end if;
  return new;
end $$;
drop trigger if exists shares_quota on public.design_shares;
create trigger shares_quota before insert on public.design_shares for each row execute function public.enforce_share_quota();

-- Deleting a design also removes its public share links
create or replace function public.drop_design_shares() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.design_shares where owner = old.owner and design_id = old.id;
  return old;
end $$;
drop trigger if exists designs_drop_shares on public.designs;
create trigger designs_drop_shares after delete on public.designs for each row execute function public.drop_design_shares();
create index if not exists design_shares_owner_idx on public.design_shares (owner, created_at desc);

-- These helpers are for triggers only: nobody can call them through the API
revoke execute on function public.limit_messages() from public, anon, authenticated;
revoke execute on function public.enforce_design_quota() from public, anon, authenticated;
revoke execute on function public.enforce_share_quota() from public, anon, authenticated;
revoke execute on function public.drop_design_shares() from public, anon, authenticated;
