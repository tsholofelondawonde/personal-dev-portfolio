-- ---------------------------------------------------------------------------
-- 0000 — Base content tables
--
-- portfolio_posts, portfolio_tutorials and portfolio_projects were created by
-- hand in the Supabase dashboard before this migrations folder existed, so a
-- fresh project built from 0001 onwards had nothing for those migrations to
-- alter. This file recreates the three tables as they stood before 0001, plus
-- their updated_at triggers. Running 0000 → latest in order on an empty
-- project now produces the live schema.
--
-- Read from the live database (information_schema, pg_constraint, pg_indexes,
-- pg_trigger) on 2026-12-29. Columns added later (topics, evergreen, slug on
-- projects, related_* slugs, is_experiment) are left to the migrations that
-- add them. The small differences between the tables — tutorials allow NULL
-- in tags/published/featured and the timestamps, and have no defaults on
-- date/author/read_time/content — are real and kept as they are live.
--
-- Idempotent: safe to re-run, and a no-op on the live project.
-- ---------------------------------------------------------------------------

-- gen_random_uuid() is built in from Postgres 13; Supabase also ships pgcrypto.

-- updated_at trigger functions -----------------------------------------------
-- Three functions with the same body exist live, one per table. Kept as three
-- so 0006 (which pins their search_path by name) still finds each of them.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.update_portfolio_tutorials_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- portfolio_posts (articles, served at /blog) --------------------------------

create table if not exists public.portfolio_posts (
  id          uuid        primary key default gen_random_uuid(),
  slug        text        not null unique,
  title       text        not null,
  description text        not null default '',
  date        date        not null default current_date,
  author      text        not null default '',
  tags        text[]      not null default '{}',
  read_time   text        not null default '',
  published   boolean     not null default false,
  featured    boolean     not null default false,
  image       text        not null default '',
  image_hint  text        not null default '',
  content     text        not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists portfolio_posts_updated_at on public.portfolio_posts;
create trigger portfolio_posts_updated_at
  before update on public.portfolio_posts
  for each row execute function public.set_updated_at();

-- portfolio_tutorials (served at /tutorials) ---------------------------------

create table if not exists public.portfolio_tutorials (
  id          uuid        primary key default gen_random_uuid(),
  slug        text        not null unique,
  title       text        not null,
  description text        not null,
  date        date        not null,
  author      text        not null,
  tags        text[]      default '{}',
  read_time   text        not null,
  published   boolean     default false,
  featured    boolean     default false,
  image       text        not null default '',
  image_hint  text        not null default '',
  content     text        not null,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

drop trigger if exists set_portfolio_tutorials_updated_at on public.portfolio_tutorials;
create trigger set_portfolio_tutorials_updated_at
  before update on public.portfolio_tutorials
  for each row execute function public.update_portfolio_tutorials_updated_at();

-- portfolio_projects (served at /projects) -----------------------------------

create table if not exists public.portfolio_projects (
  id          uuid        primary key default gen_random_uuid(),
  title       text        not null,
  description text        not null,
  image       text        not null default '',
  image_hint  text        not null default '',
  tags        text[]      not null default '{}',
  live_url    text        not null default '',
  github_url  text        not null default '',
  featured    boolean     not null default false,
  published   boolean     not null default false,
  category    text        not null default 'professional'
                          check (category in ('professional', 'personal')),
  sort_order  integer     not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists projects_updated_at on public.portfolio_projects;
create trigger projects_updated_at
  before update on public.portfolio_projects
  for each row execute function public.update_updated_at_column();
