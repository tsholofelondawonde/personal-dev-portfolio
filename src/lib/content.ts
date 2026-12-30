import 'server-only';

// ---------------------------------------------------------------------------
// Data layer for written content: articles (portfolio_posts) and tutorials
// (portfolio_tutorials).
//
// The two tables have identical shapes, so every read and write lives here
// once and takes a `kind`. src/lib/blog.ts and src/lib/tutorial.ts are thin,
// named entry points over this module.
//
// `server-only` (not 'use server'): these functions use the service-role key,
// so they must never become Server Actions that a browser can call directly.
// Admin writes go through the guarded actions in src/app/admin/*/actions.ts.
// ---------------------------------------------------------------------------

import { createServiceClient, createAnonClient } from '@/lib/supabase/server';
import type { DbBlogPostInsert, DbBlogPostUpdate } from '@/lib/supabase/types';
import { withSummaryColumns, type WritingSummaryRow } from '@/lib/supabase/columns';

export type WritingKind = 'post' | 'tutorial';

const TABLES = {
  post: 'portfolio_posts',
  tutorial: 'portfolio_tutorials',
} as const satisfies Record<WritingKind, string>;

const LABELS: Record<WritingKind, string> = {
  post: 'blog post',
  tutorial: 'tutorial',
};

export interface WritingSummary {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  tags: string[];
  /** Curated subset of tags mapping onto src/lib/taxonomy.ts */
  topics: string[];
  evergreen: boolean;
  readTime: string;
  published: boolean;
  featured: boolean;
  image: string;
  imageHint: string;
  relatedPostSlugs: string[];
  relatedTutorialSlugs: string[];
  relatedProjectSlugs: string[];
}

export interface Writing extends WritingSummary {
  /** Rendered HTML on public reads, raw markdown on admin reads. */
  content: string;
}

export type WritingSitemapEntry = Pick<WritingSummary, 'slug' | 'date'>;

/** Insert/update payloads — the two tables accept the same columns. */
export type WritingInsert = DbBlogPostInsert;
export type WritingUpdate = DbBlogPostUpdate;

type WriteResult = { success: boolean; error?: string };

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

type WritingRow = WritingSummaryRow & { content?: string | null };

function mapSummary(row: WritingSummaryRow): WritingSummary {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    date: row.date,
    author: row.author,
    tags: row.tags ?? [],
    topics: row.topics ?? [],
    evergreen: row.evergreen ?? false,
    readTime: row.read_time,
    published: row.published,
    featured: row.featured,
    image: row.image,
    imageHint: row.image_hint,
    relatedPostSlugs: row.related_post_slugs ?? [],
    relatedTutorialSlugs: row.related_tutorial_slugs ?? [],
    relatedProjectSlugs: row.related_project_slugs ?? [],
  };
}

function mapWriting(row: WritingRow, content: string): Writing {
  return { ...mapSummary(row), content };
}

type MarkdownToHtml = (markdown: string) => Promise<string>;

let markdownToHtmlFn: MarkdownToHtml | null = null;

async function renderMarkdown(markdown: string): Promise<string> {
  if (!markdownToHtmlFn) {
    const markdownModule = await import('@/lib/markdown');
    markdownToHtmlFn = markdownModule.markdownToHtml;
  }
  return markdownToHtmlFn(markdown);
}

// ---------------------------------------------------------------------------
// Public reads — anon client, published rows only
// ---------------------------------------------------------------------------

/** One published piece, with its markdown rendered to HTML. */
export async function getPublishedWriting(kind: WritingKind, slug: string): Promise<Writing | null> {
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from(TABLES[kind])
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single();

    if (error || !data) return null;

    return mapWriting(data, await renderMarkdown(data.content));
  } catch (error) {
    console.error(`Error fetching ${LABELS[kind]} ${slug}:`, error);
    return null;
  }
}

/**
 * Every published piece, newest first. `error: true` means the fetch itself
 * failed, so the home page can tell an outage apart from "nothing published".
 */
export async function getPublishedWritingSummaries(
  kind: WritingKind
): Promise<{ data: WritingSummary[]; error: boolean }> {
  try {
    const supabase = createAnonClient();
    const { data, error } = await withSummaryColumns((columns) =>
      supabase
        .from(TABLES[kind])
        .select(columns)
        .eq('published', true)
        .order('date', { ascending: false })
    );

    if (error) {
      console.error(`Error fetching ${LABELS[kind]} summaries:`, error.message);
      return { data: [], error: true };
    }

    return { data: (data ?? []).map(mapSummary), error: false };
  } catch (error) {
    console.error(`Error fetching ${LABELS[kind]} summaries:`, error);
    return { data: [], error: true };
  }
}

export async function getWritingForSitemap(kind: WritingKind): Promise<WritingSitemapEntry[]> {
  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from(TABLES[kind])
      .select('slug, date')
      .eq('published', true)
      .order('date', { ascending: false });

    if (error || !data) return [];

    return data.map((row: WritingSitemapEntry) => ({ slug: row.slug, date: row.date }));
  } catch (error) {
    console.error(`Error fetching ${LABELS[kind]} entries for sitemap:`, error);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Admin reads — service role, every row including drafts
// ---------------------------------------------------------------------------

export async function getAdminWritingSummaries(kind: WritingKind): Promise<WritingSummary[]> {
  try {
    const supabase = createServiceClient();
    const { data, error } = await withSummaryColumns((columns) =>
      supabase
        .from(TABLES[kind])
        .select(columns)
        .order('date', { ascending: false })
    );

    if (error || !data) return [];

    return data.map(mapSummary);
  } catch (error) {
    console.error(`Error fetching admin ${LABELS[kind]} summaries:`, error);
    return [];
  }
}

/** One piece for the editor — raw markdown, published or not. */
export async function getAdminWriting(kind: WritingKind, slug: string): Promise<Writing | null> {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from(TABLES[kind])
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) return null;

    return mapWriting(data, data.content);
  } catch (error) {
    console.error(`Error fetching admin ${LABELS[kind]} ${slug}:`, error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Writes — service role. Only call these from Server Actions that have
// already run requireAuth().
// ---------------------------------------------------------------------------

export async function upsertWriting(kind: WritingKind, row: WritingInsert): Promise<WriteResult> {
  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from(TABLES[kind]).upsert(row, { onConflict: 'slug' });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

export async function updateWritingFields(
  kind: WritingKind,
  slug: string,
  updates: WritingUpdate
): Promise<WriteResult> {
  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from(TABLES[kind]).update(updates).eq('slug', slug);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

export async function deleteWriting(kind: WritingKind, slug: string): Promise<WriteResult> {
  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from(TABLES[kind]).delete().eq('slug', slug);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}
