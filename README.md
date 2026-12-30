# tsholofelondawonde.co.za

The source for my personal site: a portfolio, a writing hub for articles and tutorials, and the small content management system behind them. I'm a software engineer working mostly in C#, .NET and Azure; this project is where I build in TypeScript and Next.js and write about what I learn.

**Live site:** [tsholofelondawonde.co.za](https://tsholofelondawonde.co.za)

## What it does

- **Work and projects.** Professional and personal projects, filterable by category, each with its own page and links to related writing.
- **Writing hub.** Articles (`/blog`) and tutorials (`/tutorials`) in one stream at `/writing`, with curated topic pages, featured and evergreen pieces, and cross-links between projects, articles and tutorials.
- **Now page.** A short, regularly updated note on what I'm focused on.
- **Desktop mode.** An optional windowed "desktop" view of the same content.
- **Admin dashboard.** A private `/admin` area for writing in Markdown with a live preview, publishing, featuring and linking content. Only the site owner's account can sign in.
- **SEO.** Generated sitemap and robots.txt, per-page metadata, Open Graph images and JSON-LD structured data.

## Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Components, Server Actions), React 18 |
| Language | TypeScript (strict) |
| Data and auth | Supabase (Postgres with row-level security, Supabase Auth) |
| UI | Tailwind CSS, Radix UI primitives, GSAP for motion |
| Content | Markdown rendered with remark and rehype, with syntax highlighting |
| Forms | React Hook Form with Zod schemas |
| Analytics | PostHog, behind a cookie consent banner |
| Testing | Vitest (unit and integration), Playwright (end to end) |
| CI | GitHub Actions: lint, type check and tests with coverage thresholds on every pull request to `pre-release` or `master` |

## How it's put together

```
src/
├── app/                     Routes: public pages, /admin, and the desktop view
│   └── admin/*/actions.ts   Server Actions for the dashboard, each guarded by requireAuth()
├── components/              UI, grouped by feature (admin, desktop, home, writing, ui)
├── lib/
│   ├── content.ts           One data layer for articles and tutorials (same shape, two tables)
│   ├── blog.ts, tutorial.ts Named entry points over content.ts
│   ├── projects.ts, now.ts  Data layers for projects and the now page
│   ├── supabase/            Clients, the admin check and the auth guard
│   └── seo/                 Metadata, structured data and breadcrumbs
└── middleware.ts            Session refresh and the /admin gate
supabase/migrations/         The full database schema, rebuildable from 0000 upwards
tests/                       Vitest unit and integration tests, Playwright end-to-end tests
```

A few decisions worth knowing about:

- **Data access is `server-only`.** Modules that use the Supabase service-role key import `server-only`, so they can never be bundled for the browser or exposed as Server Actions. Client components that need data (the desktop panels) call small, read-only Server Actions that validate their arguments and read only published rows.
- **One owner, checked twice.** The dashboard accepts a single account, set by `ADMIN_USER_ID`. Middleware treats any other signed-in user as a visitor, and every admin Server Action re-checks the session and rate-limits calls, because Server Actions can be called directly without going through the page.
- **Public reads go through RLS.** Public pages use the anon key, so Postgres policies decide what is visible: published rows only.
- **One editor for two content types.** Articles and tutorials share the editor, the list and the data layer; only their wording, URLs and tables differ.
- **The schema lives in the repo.** `supabase/migrations/` recreates every table, index, trigger, policy and grant on an empty project. Each file is idempotent and explains why the change was made.

## Running it locally

You need Node.js 20 or later and a Supabase project.

```bash
git clone https://github.com/tsholofelondawonde/personal-dev-portfolio.git
cd personal-dev-portfolio
npm ci
cp .env.example .env.local   # then fill in the values
```

Set up the database by running the files in `supabase/migrations/` in order, either in the Supabase SQL editor or with `supabase db push`. Then create your user under Authentication → Users, copy its UID into `ADMIN_USER_ID`, and turn off public sign-ups (Authentication → Sign In / Providers).

```bash
npm run dev        # http://localhost:9003
```

Optionally, `npm run seed` loads the sample posts in `src/content/blog/`.

## Scripts

```bash
npm run dev          # Dev server with Turbopack on port 9003
npm run build        # Production build
npm start            # Serve the production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm test             # Vitest in watch mode (CI runs `npx vitest run --coverage`)
npm run test:e2e     # Playwright; admin tests need PLAYWRIGHT_ADMIN_EMAIL and PLAYWRIGHT_ADMIN_PASSWORD
```

## Environment variables

Every name is listed in [`.env.example`](.env.example). The app needs `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to run, and `ADMIN_USER_ID` for anyone to use the dashboard.

## Contact

- GitHub: [@tsholofelondawonde](https://github.com/tsholofelondawonde)
- LinkedIn: [Tsholofelo Ndawonde](https://www.linkedin.com/in/ndawonde/)
- X: [@tsholo_dev](https://x.com/tsholo_dev)

The code is shared for reading. All rights reserved.
