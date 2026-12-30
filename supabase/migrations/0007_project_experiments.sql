-- ---------------------------------------------------------------------------
-- 0007 — portfolio_projects.is_experiment
--
-- This column exists on the live database but was added by hand and never
-- captured in a migration. Backfilled here so a rebuilt database matches.
--
-- Idempotent: safe to re-run, and a no-op on the live project.
-- ---------------------------------------------------------------------------

alter table public.portfolio_projects
  add column if not exists is_experiment boolean not null default false;
