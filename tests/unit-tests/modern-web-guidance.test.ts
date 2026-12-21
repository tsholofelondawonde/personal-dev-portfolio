import { describe, it, expect } from 'vitest';
import {
  GUIDANCE_SKILL_URL,
  categoryUrl,
  guidanceCategories,
  guidanceDemos,
  guideUrl,
  pageWideTechniques,
  totalGuides,
} from '@/lib/modern-web-guidance';

describe('guideUrl()', () => {
  it('points at the guide file in the skill folder', () => {
    expect(guideUrl('ui-components/dialog')).toBe(
      'https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/ui-components/dialog.md'
    );
  });
});

describe('categoryUrl()', () => {
  it('points at the category folder', () => {
    expect(categoryUrl('css')).toBe(`${GUIDANCE_SKILL_URL}/guides/css`);
  });
});

describe('guidanceCategories', () => {
  it('has unique slugs and positive counts', () => {
    const slugs = guidanceCategories.map((category) => category.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const category of guidanceCategories) {
      expect(category.guides).toBeGreaterThan(0);
      expect(category.summary.length).toBeGreaterThan(0);
    }
  });

  it('is listed largest first', () => {
    const counts = guidanceCategories.map((category) => category.guides);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it('adds up to the total shown on the page', () => {
    expect(totalGuides).toBe(217);
  });
});

describe('guidanceDemos', () => {
  it('has unique ids', () => {
    const ids = guidanceDemos.map((demo) => demo.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('links every demo and page-wide technique to a known category', () => {
    const slugs = new Set(guidanceCategories.map((category) => category.slug));
    const guides = [...guidanceDemos.map((demo) => demo.guide), ...pageWideTechniques.map((t) => t.guide)];
    for (const guide of guides) {
      expect(slugs.has(guide.split('/')[0])).toBe(true);
    }
  });
});
