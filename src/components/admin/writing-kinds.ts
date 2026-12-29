import type { WritingKind } from '@/lib/content';

/**
 * Everything that differs between the article and tutorial admin screens.
 * The editor, list row and list page are shared; they read their wording,
 * URLs and related-content fields from here.
 */
export interface WritingKindConfig {
  /** Lower-case singular, e.g. "post" */
  noun: string;
  /** Lower-case plural, e.g. "posts" */
  plural: string;
  /** List page heading */
  listTitle: string;
  /** Public URL prefix, e.g. "/blog" */
  publicPath: string;
  /** Admin URL prefix, e.g. "/admin/blog" */
  adminPath: string;
  /** Which related-content pickers the editor shows (a piece never relates to its own kind here). */
  relatedInclude: { posts: boolean; tutorials: boolean; projects: boolean };
}

export const WRITING_KINDS: Record<WritingKind, WritingKindConfig> = {
  post: {
    noun: 'post',
    plural: 'posts',
    listTitle: 'Blog Posts',
    publicPath: '/blog',
    adminPath: '/admin/blog',
    relatedInclude: { posts: false, tutorials: true, projects: true },
  },
  tutorial: {
    noun: 'tutorial',
    plural: 'tutorials',
    listTitle: 'Tutorials',
    publicPath: '/tutorials',
    adminPath: '/admin/tutorials',
    relatedInclude: { posts: true, tutorials: false, projects: true },
  },
};

export function capitalise(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
