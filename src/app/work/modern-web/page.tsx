import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BreadcrumbWithSchema } from '@/components/ui/breadcrumb';
import { ModernWebDemos, ScrollProgress } from '@/components/modern-web/modern-web-demos';
import { generateBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { generateSEOMetadata, getCanonicalUrl } from '@/lib/seo/metadata';
import {
  GUIDANCE_DOCS_URL,
  GUIDANCE_INSTALL_COMMAND,
  GUIDANCE_LICENSE_URL,
  GUIDANCE_REPO_URL,
  GUIDANCE_SKILL_URL,
  GUIDANCE_SNAPSHOT_DATE,
  categoryUrl,
  guidanceCategories,
  guideUrl,
  pageWideTechniques,
  totalGuides,
} from '@/lib/modern-web-guidance';

const description =
  'A working lab for Modern Web Guidance, the open-source Agent Skill from the Chrome, Edge, Firefox and MDN teams: live demos built on native browser features instead of libraries.';

export const metadata = generateSEOMetadata({
  title: 'Modern Web Lab',
  description,
  canonicalUrl: getCanonicalUrl('/work/modern-web'),
});

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mono-label inline-flex items-center gap-1 border-b border-primary pb-1 text-primary transition-colors hover:text-primary/80"
    >
      {children}
      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function SectionHeading({ id, title, blurb }: { id: string; title: string; blurb: string }) {
  return (
    <div className="mb-10 border-b border-border pb-4">
      <h2 id={id} className="mono-label mb-3 text-foreground">
        {title}
      </h2>
      <p className="max-w-2xl text-pretty text-muted-foreground">{blurb}</p>
    </div>
  );
}

export default function ModernWebLabPage() {
  const breadcrumbs = generateBreadcrumbs('/work/modern-web', { 'modern-web': 'Modern Web Lab' });

  return (
    <div className="min-h-screen bg-background">
      <ScrollProgress />

      <section className="px-4 py-28 sm:px-6 lg:px-8 lg:py-36">
        <div className="mx-auto max-w-6xl">
          <header className="mb-20 max-w-3xl">
            <p className="mono-label mb-4">Experiment · Web platform</p>
            <h1 className="mb-4 text-balance font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Modern Web Lab
            </h1>

            <BreadcrumbWithSchema items={breadcrumbs} className="mb-6" />

            <div className="space-y-4 text-lg text-muted-foreground">
              <p className="text-pretty">
                Coding agents learn from years of older web code, so they often reach for a library
                when the browser already has the feature built in.{' '}
                <a
                  href={GUIDANCE_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline decoration-primary underline-offset-4"
                >
                  Modern Web Guidance
                </a>{' '}
                is an open-source Agent Skill, stewarded by the Google Chrome, Microsoft Edge, Mozilla
                Firefox and MDN teams, that hands agents current, tested guidance instead.
              </p>
              <p className="text-pretty">
                This page is my lab for it. Every demo below follows one of the skill&apos;s guides and
                runs on the native platform feature, with no extra libraries. Each card says whether
                your browser runs it natively or falls back, and links to the guide it follows.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-6">
              <ExternalLink href={GUIDANCE_SKILL_URL}>The skill on GitHub</ExternalLink>
              <ExternalLink href={GUIDANCE_DOCS_URL}>Chrome&apos;s documentation</ExternalLink>
            </div>
          </header>

          <section aria-labelledby="demos" className="pb-24 lg:pb-32">
            <SectionHeading
              id="demos"
              title="Live demos"
              blurb="Six patterns that used to need a library or a pile of JavaScript, rebuilt the way the guides recommend."
            />
            <ModernWebDemos />
          </section>

          <section aria-labelledby="coverage" className="pb-24 lg:pb-32">
            <SectionHeading
              id="coverage"
              title="What the skill covers"
              blurb={`${totalGuides} guides across ${guidanceCategories.length} areas, counted in ${GUIDANCE_SNAPSHOT_DATE}. The agent searches them by task, so it only loads what the job needs.`}
            />
            <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {guidanceCategories.map((category) => (
                <li key={category.slug} className="bg-card">
                  <a
                    href={categoryUrl(category.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col p-5 transition-colors hover:bg-muted"
                  >
                    <span className="mb-2 flex items-baseline justify-between gap-4">
                      <span className="font-display font-bold text-foreground group-hover:text-primary">
                        {category.name}
                      </span>
                      <span className="mono-label whitespace-nowrap">
                        {category.guides} {category.guides === 1 ? 'guide' : 'guides'}
                      </span>
                    </span>
                    <span className="text-sm text-muted-foreground">{category.summary}</span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="try-it" className="pb-24 lg:pb-32">
            <SectionHeading
              id="try-it"
              title="Add it to your agent"
              blurb="The installer asks which coding agent you use and sets the skill up for it. It needs Node.js 22 or later."
            />
            <pre className="max-w-2xl border border-border bg-card p-5 font-mono text-sm text-foreground">
              <code>{GUIDANCE_INSTALL_COMMAND}</code>
            </pre>
          </section>

          <section aria-labelledby="page-wide" className="pb-24 lg:pb-32">
            <SectionHeading
              id="page-wide"
              title="Also on this page"
              blurb="Two smaller touches that follow the guidance too."
            />
            <ul className="grid gap-6 sm:grid-cols-2">
              {pageWideTechniques.map((technique) => (
                <li key={technique.name} className="border border-border bg-card p-6">
                  <p className="mb-2 font-display font-bold text-foreground">{technique.name}</p>
                  <p className="mb-4 text-sm text-muted-foreground">{technique.note}</p>
                  <ExternalLink href={guideUrl(technique.guide)}>Read the guide</ExternalLink>
                </li>
              ))}
            </ul>
          </section>

          <footer className="max-w-3xl border-t border-border pt-6 text-sm text-muted-foreground">
            <p className="text-pretty">
              Modern Web Guidance is published by Google Chrome and its contributors under the{' '}
              <a
                href={GUIDANCE_LICENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-foreground"
              >
                Apache License 2.0
              </a>
              . The demos on this page are my own implementations of its guides, and the summaries
              are in my own words. This page is not affiliated with or endorsed by Google, Microsoft,
              Mozilla or MDN.
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
