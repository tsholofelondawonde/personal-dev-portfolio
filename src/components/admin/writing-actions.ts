import type { WritingKind } from '@/lib/content';
import type { DbBlogPostInsert } from '@/lib/supabase/types';
import {
  savePostAction,
  togglePublishedAction,
  toggleFeaturedAction,
  deletePostAction,
} from '@/app/admin/blog/actions';
import {
  saveTutorialAction,
  toggleTutorialPublishedAction,
  toggleTutorialFeaturedAction,
  deleteTutorialAction,
} from '@/app/admin/tutorials/actions';

/** The guarded Server Actions behind each kind, for the shared client components. */
export interface WritingActions {
  save: (row: DbBlogPostInsert) => Promise<void>;
  setPublished: (slug: string, published: boolean) => Promise<void>;
  setFeatured: (slug: string, featured: boolean) => Promise<void>;
  remove: (slug: string) => Promise<void>;
}

export const WRITING_ACTIONS: Record<WritingKind, WritingActions> = {
  post: {
    save: savePostAction,
    setPublished: togglePublishedAction,
    setFeatured: toggleFeaturedAction,
    remove: deletePostAction,
  },
  tutorial: {
    save: saveTutorialAction,
    setPublished: toggleTutorialPublishedAction,
    setFeatured: toggleTutorialFeaturedAction,
    remove: deleteTutorialAction,
  },
};
