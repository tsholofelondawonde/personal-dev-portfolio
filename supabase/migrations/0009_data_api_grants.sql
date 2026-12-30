-- ---------------------------------------------------------------------------
-- 0009 — Explicit Data API grants
--
-- Supabase used to grant every new table in `public` to anon, authenticated
-- and service_role automatically. Projects created since 30 May 2026 don't:
-- without an explicit grant every supabase-js query fails with "permission
-- denied for table ...", including those using the service-role key, because
-- bypassing RLS does not replace table privileges.
-- https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
--
-- Visitors (anon) and signed-in users (authenticated) may only read, and RLS
-- still limits them to published rows. Every write goes through the server
-- with the service role. On older projects the automatic grants also included
-- writes, so those are revoked first: a second barrier behind 0008.
--
-- NOT YET APPLIED to the live project, where the reads and service-role access
-- already exist and only the revoke changes anything. Run it after 0008.
--
-- Idempotent: safe to re-run.
-- ---------------------------------------------------------------------------

revoke all on table
  public.portfolio_posts,
  public.portfolio_tutorials,
  public.portfolio_projects,
  public.portfolio_now
from anon, authenticated;

grant select on table
  public.portfolio_posts,
  public.portfolio_tutorials,
  public.portfolio_projects,
  public.portfolio_now
to anon, authenticated;

grant select, insert, update, delete on table
  public.portfolio_posts,
  public.portfolio_tutorials,
  public.portfolio_projects,
  public.portfolio_now
to service_role;
