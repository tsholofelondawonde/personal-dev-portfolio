'use server';

// Read-only Server Actions for the desktop-mode panels, which are client
// components and so cannot import the server-only data layer directly.
//
// Every action here reads published content through the anon client (RLS
// applies) and validates its arguments, because any Server Action can be
// called from the browser with whatever arguments the caller likes. Nothing
// here writes.

import { getProjects } from '@/lib/projects';
import { getPublishedWriting, getPublishedWritingSummaries, type WritingKind } from '@/lib/content';

const SLUG_PATTERN = /^[a-z0-9-]{1,200}$/;

function assertKind(kind: unknown): asserts kind is WritingKind {
  if (kind !== 'post' && kind !== 'tutorial') throw new Error('Unknown content kind.');
}

export async function listPublishedProjectsAction() {
  return getProjects();
}

export async function listPublishedWritingAction(kind: WritingKind) {
  assertKind(kind);
  return (await getPublishedWritingSummaries(kind)).data;
}

export async function getPublishedWritingAction(kind: WritingKind, slug: string) {
  assertKind(kind);
  if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) return null;
  return getPublishedWriting(kind, slug);
}
