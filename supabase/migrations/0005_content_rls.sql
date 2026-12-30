-- ---------------------------------------------------------------------------
-- 0005 — RLS backfill for content tables
--
-- portfolio_posts, portfolio_projects, and portfolio_tutorials already have
-- RLS enabled and the policies below applied directly on the live database —
-- none of that was ever captured in a migration file (their CREATE TABLE
-- predates this repo's migrations directory). This backfills that state so a
-- database rebuilt from migrations alone doesn't silently end up without
-- row-level security on these tables, matching the portfolio_now pattern from
-- 0004: the public can read published rows and nothing else.
--
-- This file used to also create the live "Authenticated users can manage ..."
-- policies, which let any signed-in user edit every row. 0008 removes them;
-- they are only dropped here so a re-run can't restore them.
--
-- Idempotent: safe to re-run.
-- ---------------------------------------------------------------------------

alter table portfolio_posts enable row level security;

drop policy if exists "Public can read published posts" on portfolio_posts;
create policy "Public can read published posts" on portfolio_posts
  for select to public using (published = true);

drop policy if exists "Authenticated users can manage posts" on portfolio_posts;

alter table portfolio_projects enable row level security;

drop policy if exists "Public can read published projects" on portfolio_projects;
create policy "Public can read published projects" on portfolio_projects
  for select to public using (published = true);

drop policy if exists "Authenticated users can manage projects" on portfolio_projects;

alter table portfolio_tutorials enable row level security;

drop policy if exists "Public can read published tutorials" on portfolio_tutorials;
create policy "Public can read published tutorials" on portfolio_tutorials
  for select to public using (published = true);

drop policy if exists "Authenticated users can manage tutorials" on portfolio_tutorials;
