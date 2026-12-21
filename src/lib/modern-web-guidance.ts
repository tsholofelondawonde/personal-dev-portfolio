/**
 * Content for the Modern Web Lab page (/work/modern-web).
 *
 * The page showcases Modern Web Guidance, an open-source Agent Skill
 * stewarded by the Google Chrome, Microsoft Edge, Mozilla Firefox and MDN
 * teams (Apache License 2.0). Nothing here copies the guides' text: the
 * category blurbs and demo notes are my own summaries, and every demo links
 * to the guide it follows so readers can read the original.
 *
 * Guide counts are a snapshot of the skill folder, not live data. Update
 * `GUIDANCE_SNAPSHOT_DATE` and the counts together when refreshing them.
 */

export const GUIDANCE_REPO_URL = 'https://github.com/GoogleChrome/modern-web-guidance';
export const GUIDANCE_SKILL_URL = `${GUIDANCE_REPO_URL}/tree/main/skills/modern-web-guidance`;
export const GUIDANCE_DOCS_URL = 'https://developer.chrome.com/docs/modern-web-guidance';
export const GUIDANCE_LICENSE_URL = `${GUIDANCE_REPO_URL}/blob/main/LICENSE`;
export const GUIDANCE_SNAPSHOT_DATE = 'December 2026';

export const GUIDANCE_INSTALL_COMMAND = 'npx modern-web-guidance@latest install';

/** Link to a guide's source file in the skill folder. */
export function guideUrl(path: string): string {
  return `${GUIDANCE_SKILL_URL.replace('/tree/', '/blob/')}/guides/${path}.md`;
}

/** Link to a category folder in the skill. */
export function categoryUrl(slug: string): string {
  return `${GUIDANCE_SKILL_URL}/guides/${slug}`;
}

export interface GuidanceCategory {
  slug: string;
  name: string;
  /** Number of guides in the folder at the snapshot date. */
  guides: number;
  /** My own one-line summary of what the folder covers. */
  summary: string;
}

/** The skill's guide folders, largest first. */
export const guidanceCategories: GuidanceCategory[] = [
  {
    slug: 'ui-behaviors',
    name: 'UI behaviours',
    guides: 39,
    summary: 'Scroll effects, view transitions, drag and drop, sorting and other interactions done natively.',
  },
  {
    slug: 'performance',
    name: 'Performance',
    guides: 29,
    summary: 'Core Web Vitals work: LCP, INP and CLS, preloading, fetch priority and keeping the main thread free.',
  },
  {
    slug: 'ui-components',
    name: 'UI components',
    guides: 25,
    summary: 'Dialogs, accordions, tabs, menus, tooltips and toasts built on the elements the browser already ships.',
  },
  {
    slug: 'visual-design',
    name: 'Visual design',
    guides: 23,
    summary: 'Colour, dark mode, typography, text layout and shapes, without image hacks or extra libraries.',
  },
  {
    slug: 'forms',
    name: 'Forms',
    guides: 20,
    summary: 'Validation, autofill, auto-sizing fields and accessible error handling.',
  },
  {
    slug: 'css',
    name: 'CSS',
    guides: 18,
    summary: 'Container queries, :has(), fluid scaling and other layout features that replace JavaScript measuring.',
  },
  {
    slug: 'security',
    name: 'Security',
    guides: 17,
    summary: 'Passkeys, HTML sanitising, content security policy and safer defaults for client-side code.',
  },
  {
    slug: 'ui-atoms',
    name: 'UI atoms',
    guides: 13,
    summary: 'Small pieces such as scroll progress bars, sticky headers, responsive tables and anchored dropdowns.',
  },
  {
    slug: 'html',
    name: 'HTML',
    guides: 8,
    summary: 'Semantic markup and web components, including shadow DOM and form-associated custom elements.',
  },
  {
    slug: 'js',
    name: 'JavaScript',
    guides: 6,
    summary: 'Modern DOM and language APIs, including dates and time zones.',
  },
  {
    slug: 'built-in-ai',
    name: 'Built-in AI',
    guides: 5,
    summary: 'On-device translation, summarising and language detection through browser APIs.',
  },
  {
    slug: 'accessibility',
    name: 'Accessibility',
    guides: 4,
    summary: 'Screen reader announcements, keyboard use and respecting the user’s text size.',
  },
  {
    slug: 'user-experience',
    name: 'User experience',
    guides: 3,
    summary: 'Broader experience patterns that sit above any single component.',
  },
  {
    slug: 'webmcp',
    name: 'WebMCP',
    guides: 3,
    summary: 'Exposing a page’s forms and actions as tools that AI agents can call.',
  },
  {
    slug: 'pwa',
    name: 'PWA',
    guides: 2,
    summary: 'Installable web apps and moving an app to a new origin.',
  },
  {
    slug: 'privacy',
    name: 'Privacy',
    guides: 1,
    summary: 'Privacy-preserving defaults for client-side features.',
  },
  {
    slug: 'wasm',
    name: 'WebAssembly',
    guides: 1,
    summary: 'Bringing C++ code to the web with WebAssembly.',
  },
];

export const totalGuides = guidanceCategories.reduce((sum, category) => sum + category.guides, 0);

export type DemoId =
  | 'dialog'
  | 'popover'
  | 'accordion'
  | 'view-transition'
  | 'container-query'
  | 'has-selector';

export interface GuidanceDemo {
  id: DemoId;
  title: string;
  /** The platform feature the demo is built on. */
  feature: string;
  /** What this used to take before the platform caught up. */
  replaces: string;
  /** Guide path relative to the skill's guides folder, without `.md`. */
  guide: string;
  /** Baseline status as given in the guide at the snapshot date. */
  baseline: string;
}

/** The live demos, in page order. */
export const guidanceDemos: GuidanceDemo[] = [
  {
    id: 'dialog',
    title: 'Modal dialog',
    feature: '<dialog>, showModal(), closedby and @starting-style',
    replaces: 'A focus-trap library, a hand-rolled backdrop and an Escape key handler.',
    guide: 'ui-components/dialog',
    baseline: 'Dialog is widely available. @starting-style is Baseline since August 2024.',
  },
  {
    id: 'popover',
    title: 'Anchored popover',
    feature: 'Popover API with CSS anchor positioning',
    replaces: 'A positioning library such as Popper or Floating UI, plus click-outside code.',
    guide: 'ui-atoms/viewport-aware-dropdowns',
    baseline: 'Popover is Baseline since January 2025. Anchor positioning falls back to a centred popover.',
  },
  {
    id: 'accordion',
    title: 'Animated accordion',
    feature: '<details>, ::details-content and interpolate-size',
    replaces: 'JavaScript that measures content height so it can animate to it.',
    guide: 'ui-components/accordion',
    baseline: '<details> is widely available. The slide animation is a progressive enhancement.',
  },
  {
    id: 'view-transition',
    title: 'Reorder with view transitions',
    feature: 'document.startViewTransition()',
    replaces: 'An animation library that records positions and tweens between them.',
    guide: 'ui-behaviors/same-document-transitions',
    baseline: 'Baseline since October 2025. Older browsers reorder instantly.',
  },
  {
    id: 'container-query',
    title: 'Size-aware card',
    feature: 'Container queries',
    replaces: 'A ResizeObserver that toggles layout classes.',
    guide: 'css/size-aware-styling',
    baseline: 'Widely available since February 2023.',
  },
  {
    id: 'has-selector',
    title: 'Parent styled by its children',
    feature: 'The :has() selector',
    replaces: 'State flags in JavaScript just to add a class on the parent.',
    guide: 'css/child-state-based-styling',
    baseline: 'Widely available since December 2023.',
  },
];

/** Page-wide touches that also follow the guidance. */
export const pageWideTechniques: { name: string; guide: string; note: string }[] = [
  {
    name: 'Scroll progress bar',
    guide: 'ui-atoms/scroll-progress-indicator',
    note: 'The red line at the top of this page runs on a CSS scroll timeline, with no scroll listener.',
  },
  {
    name: 'Balanced headings',
    guide: 'visual-design/improve-text-layout-and-legibility',
    note: 'Headings use text-wrap: balance so no line ends with a single orphaned word.',
  },
];
