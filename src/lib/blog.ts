import 'server-only';

// Articles (portfolio_posts). Named entry points over the shared writing data
// layer in ./content — see that file for the queries.

import {
  getPublishedWriting,
  getPublishedWritingSummaries,
  getWritingForSitemap,
  getAdminWritingSummaries,
  getAdminWriting,
  upsertWriting,
  updateWritingFields,
  deleteWriting,
  type Writing,
  type WritingSummary,
  type WritingSitemapEntry,
} from '@/lib/content';
import type { DbBlogPostInsert, DbBlogPostUpdate } from '@/lib/supabase/types';

export type BlogPost = Writing;
export type BlogPostSummary = WritingSummary;
export type BlogPostSitemap = WritingSitemapEntry;

// Public reads (published only)
export const getBlogPost = (slug: string) => getPublishedWriting('post', slug);

export async function getBlogPostsSummary(): Promise<BlogPostSummary[]> {
  return (await getPublishedWritingSummaries('post')).data;
}

/**
 * Same as getBlogPostsSummary, but keeps whether the fetch itself failed — the
 * home page uses it so a Supabase outage doesn't look like "nothing published".
 */
export const getBlogPostsSummaryWithStatus = () => getPublishedWritingSummaries('post');

export const getAllBlogPostsForSitemap = () => getWritingForSitemap('post');

// Admin reads (all rows, service role)
export const getAllBlogPostsAdminSummary = () => getAdminWritingSummaries('post');
export const getBlogPostAdmin = (slug: string) => getAdminWriting('post', slug);

// Writes (service role) — call only from guarded Server Actions
export const upsertBlogPost = (post: DbBlogPostInsert) => upsertWriting('post', post);
export const updateBlogPostFields = (slug: string, updates: DbBlogPostUpdate) =>
  updateWritingFields('post', slug, updates);
export const deleteBlogPost = (slug: string) => deleteWriting('post', slug);
