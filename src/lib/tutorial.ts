import 'server-only';

// Tutorials (portfolio_tutorials). Named entry points over the shared writing
// data layer in ./content — see that file for the queries.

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
import type { DbTutorialInsert, DbTutorialUpdate } from '@/lib/supabase/types';

export type TutorialPost = Writing;
export type TutorialPostSummary = WritingSummary;
export type TutorialPostSitemap = WritingSitemapEntry;

// Public reads (published only)
export const getTutorial = (slug: string) => getPublishedWriting('tutorial', slug);

export async function getTutorialsSummary(): Promise<TutorialPostSummary[]> {
  return (await getPublishedWritingSummaries('tutorial')).data;
}

export const getAllTutorialsForSitemap = () => getWritingForSitemap('tutorial');

// Admin reads (all rows, service role)
export const getAllTutorialsAdminSummary = () => getAdminWritingSummaries('tutorial');
export const getTutorialAdmin = (slug: string) => getAdminWriting('tutorial', slug);

// Writes (service role) — call only from guarded Server Actions
export const upsertTutorial = (tutorial: DbTutorialInsert) => upsertWriting('tutorial', tutorial);
export const updateTutorialFields = (slug: string, updates: DbTutorialUpdate) =>
  updateWritingFields('tutorial', slug, updates);
export const deleteTutorial = (slug: string) => deleteWriting('tutorial', slug);
