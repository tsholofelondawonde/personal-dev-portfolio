-- ---------------------------------------------------------------------------
-- 0008 — Content writes go through the server only
--
-- 0004 and 0005 originally let ANY signed-in Supabase user insert, update and
-- delete every content row ("Authenticated users can manage ..."). They no
-- longer create those policies, but any database they already ran on still has
-- them. The app never uses them: the admin dashboard writes with the
-- service-role key from Server Actions that first check the request comes from
-- ADMIN_USER_ID (src/lib/supabase/require-auth.ts). So they only matter to someone
-- who signs up to the project and calls the REST API directly with the public
-- anon key — which is exactly the case they should not allow.
--
-- Dropping them leaves public read access to published rows unchanged and
-- keeps every write behind the owner check in the app. The service role
-- bypasses RLS, so the dashboard keeps working.
--
-- NOT YET APPLIED to the live project. Review, then run it in the Supabase SQL
-- editor (or `supabase db push`).
--
-- Idempotent: safe to re-run.
-- ---------------------------------------------------------------------------

drop policy if exists "Authenticated users can manage posts"     on public.portfolio_posts;
drop policy if exists "Authenticated users can manage tutorials" on public.portfolio_tutorials;
drop policy if exists "Authenticated users can manage projects"  on public.portfolio_projects;
drop policy if exists "Authenticated users can manage now"       on public.portfolio_now;
