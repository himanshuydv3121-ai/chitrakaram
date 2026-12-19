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

-- 8. Admin dashboard support: audit log, and admin rights to remove content
create table if not exists public.admin_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  admin_id uuid,
  admin_email text,
  action text not null check (char_length(action) <= 60),
  target text check (target is null or char_length(target) <= 200),
  detail text check (detail is null or char_length(detail) <= 400)
);
alter table public.admin_audit enable row level security;
drop policy if exists "audit admin read" on public.admin_audit;
create policy "audit admin read" on public.admin_audit for select using (public.is_admin());
drop policy if exists "audit admin insert" on public.admin_audit;
create policy "audit admin insert" on public.admin_audit for insert with check (public.is_admin() and admin_id = auth.uid());
drop policy if exists "designs admin delete" on public.designs;
create policy "designs admin delete" on public.designs for delete using (public.is_admin());
drop policy if exists "shares admin read" on public.design_shares;
create policy "shares admin read" on public.design_shares for select using (public.is_admin());
drop policy if exists "shares admin delete" on public.design_shares;
create policy "shares admin delete" on public.design_shares for delete using (public.is_admin());
