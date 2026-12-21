'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { ArrowUpRight } from 'lucide-react';
import { guidanceDemos, guideUrl, type DemoId, type GuidanceDemo } from '@/lib/modern-web-guidance';
import styles from './modern-web-lab.module.css';

/**
 * Live demos for the Modern Web Lab page. Each one follows a Modern Web
 * Guidance guide (linked from its card) and leans on the native platform
 * feature rather than a library.
 *
 * React 18 does not know `popover`, `popovertarget` or `closedby` yet, so they
 * are passed through as plain lowercase HTML attributes, which React renders
 * as-is on the server and the client.
 */
function htmlAttrs(attrs: Record<string, string>): HTMLAttributes<HTMLElement> {
  return attrs as unknown as HTMLAttributes<HTMLElement>;
}

type Support = 'checking' | 'native' | 'fallback';

/** Runs a feature check after mount, so server and client markup match. */
function useSupport(check: () => boolean): Support {
  const [support, setSupport] = useState<Support>('checking');
  const checkRef = useRef(check);

  useEffect(() => {
    let native = false;
    try {
      native = checkRef.current();
    } catch {
      native = false;
    }
    setSupport(native ? 'native' : 'fallback');
  }, []);

  return support;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const supportChecks: Record<DemoId, () => boolean> = {
  dialog: () =>
    typeof HTMLDialogElement === 'function' && 'showModal' in HTMLDialogElement.prototype,
  popover: () => Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover'),
  accordion: () => CSS.supports('selector(::details-content)'),
  'view-transition': () => 'startViewTransition' in document,
  'container-query': () => CSS.supports('container-type: inline-size'),
  'has-selector': () => CSS.supports('selector(:has(*))'),
};

function SupportChip({ id }: { id: DemoId }) {
  const support = useSupport(supportChecks[id]);

  if (support === 'checking') {
    return <span className="mono-label">Checking your browser…</span>;
  }

  return (
    <span className={support === 'native' ? 'mono-label text-primary' : 'mono-label'}>
      {support === 'native' ? '● Native in your browser' : '○ Fallback in your browser'}
    </span>
  );
}

function DemoCard({ demo, children }: { demo: GuidanceDemo; children: ReactNode }) {
  return (
    <article
      aria-labelledby={`demo-${demo.id}`}
      className="flex flex-col border border-border bg-card p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="mono-label">{demo.feature}</p>
        <SupportChip id={demo.id} />
      </div>

      <h3
        id={`demo-${demo.id}`}
        className="mb-4 text-balance text-xl font-display font-bold text-foreground"
      >
        {demo.title}
      </h3>

      <div className={styles.stage}>{children}</div>

      <dl className="mt-5 space-y-2 text-sm text-muted-foreground">
        <div>
          <dt className="inline font-semibold text-foreground">Replaces: </dt>
          <dd className="inline">{demo.replaces}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-foreground">Support: </dt>
          <dd className="inline">{demo.baseline}</dd>
        </div>
      </dl>

      <a
        href={guideUrl(demo.guide)}
        target="_blank"
        rel="noopener noreferrer"
        className="mono-label mt-5 inline-flex items-center gap-1 self-start border-b border-primary pb-1 text-primary transition-colors hover:text-primary/80"
      >
        Read the guide
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </article>
  );
}

/* ---------- Modal dialog ---------- */

function DialogDemo() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [result, setResult] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      setResult(dialog.returnValue ? `You chose “${dialog.returnValue}”.` : 'Dismissed without choosing.');
      dialog.returnValue = '';
    };
    dialog.addEventListener('close', onClose);

    // Light dismiss where `closedby` is not supported yet (Safari), as the
    // dialog guide recommends: test the pointer position, not event.target.
    let cleanupFallback = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (event: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onDown = (event: PointerEvent) => {
        pressedOutside = outside(event);
      };
      const onUp = (event: PointerEvent) => {
        if (pressedOutside && outside(event)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', onClose);
      cleanupFallback();
    };
  }, []);

  return (
    <div>
      <button
        type="button"
        className={`${styles.button} ${styles.buttonPrimary}`}
        onClick={() => dialogRef.current?.showModal()}
      >
        Open dialog
      </button>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {result || 'Try Esc, a click on the backdrop, or one of the buttons.'}
      </p>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        {...htmlAttrs({ closedby: 'any' })}
      >
        {/* The guide asks for a level-1 heading: it is the first heading in a modal's scope. */}
        <h1 id={titleId} className="mb-3 text-balance text-2xl font-display font-bold">
          No focus-trap library here
        </h1>
        <p className="mb-6 text-muted-foreground">
          The browser makes the page inert, keeps focus inside, closes on Esc and returns
          focus to the button that opened me.
        </p>
        <form method="dialog" className="flex flex-wrap justify-end gap-2">
          <button type="submit" value="Keep exploring" className={styles.button} autoFocus>
            Keep exploring
          </button>
          <button type="submit" value="Got it" className={`${styles.button} ${styles.buttonPrimary}`}>
            Got it
          </button>
        </form>
      </dialog>
    </div>
  );
}

/* ---------- Anchored popover ---------- */

const popoverActions = ['Copy link', 'Share', 'Bookmark'];

function PopoverDemo() {
  const popoverId = useId();
  const support = useSupport(supportChecks.popover);
  const fallback = support === 'fallback';
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const [picked, setPicked] = useState('');

  const pick = (action: string) => {
    setPicked(`You picked “${action}”.`);
    if (fallback) setFallbackOpen(false);
  };

  return (
    <div>
      <button
        type="button"
        className={styles.button}
        aria-expanded={fallback ? fallbackOpen : undefined}
        onClick={fallback ? () => setFallbackOpen((open) => !open) : undefined}
        {...htmlAttrs({ popovertarget: popoverId })}
      >
        Actions
      </button>

      <div
        id={popoverId}
        className={`${styles.popover} ${fallbackOpen ? styles.popoverFallbackOpen : ''}`}
        {...htmlAttrs({ popover: 'auto' })}
      >
        <div className={styles.popoverList}>
          {popoverActions.map((action) => (
            <button
              key={action}
              type="button"
              className={styles.popoverItem}
              onClick={() => pick(action)}
              {...htmlAttrs({ popovertarget: popoverId, popovertargetaction: 'hide' })}
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {picked || 'It stays tied to the button and flips when it runs out of room. Click outside to close it.'}
      </p>
    </div>
  );
}

/* ---------- Animated accordion ---------- */

const accordionItems = [
  {
    question: 'What is an Agent Skill?',
    answer:
      'A folder of instructions a coding agent loads when a task needs it. This one tells the agent to look up current web guidance before it writes HTML, CSS or browser JavaScript.',
  },
  {
    question: 'How does the agent use it?',
    answer:
      'It searches the guides with a short query, pulls the ones that match, and builds from them, including the fallbacks each guide asks for.',
  },
  {
    question: 'Why not trust the model on its own?',
    answer:
      'Models learn from years of older code, so they often reach for a library when the browser already has the feature. The guides close that gap.',
  },
];

function AccordionDemo() {
  return (
    // A group, not a landmark: the guide warns against wrapping small accordions in regions.
    <div role="group" aria-label="About the skill" className={styles.accordion}>
      {accordionItems.map((item) => (
        <details key={item.question} className={styles.accordionItem}>
          <summary className={styles.accordionSummary}>{item.question}</summary>
          <p className={styles.accordionBody}>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

/* ---------- Reorder with view transitions ---------- */

const tileLabels = ['dialog', 'popover', ':has()', '@container', 'details', 'anchor'];

function shuffled(list: string[]): string[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  // Make sure the order visibly changes.
  return next.every((label, index) => label === list[index]) ? [...next.slice(1), next[0]] : next;
}

function tileName(label: string): string {
  return `mwl-tile-${label.replace(/[^a-z]/gi, '')}`;
}

/** Typed loosely so the support check compiles whatever DOM lib version is in use. */
type ViewTransitionDocument = {
  startViewTransition?: (update: () => void) => unknown;
};

function ViewTransitionDemo() {
  const [tiles, setTiles] = useState(tileLabels);
  const [status, setStatus] = useState('');

  const update = (next: string[], message: string) => {
    const doc = document as unknown as ViewTransitionDocument;
    const apply = () => {
      setTiles(next);
      setStatus(message);
    };

    if (!doc.startViewTransition || prefersReducedMotion()) {
      apply();
      return;
    }

    // The DOM must change inside the callback, so flush React's update there.
    doc.startViewTransition(() => {
      flushSync(apply);
    });
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`${styles.button} ${styles.buttonPrimary}`}
          onClick={() => update(shuffled(tiles), 'Tiles shuffled.')}
        >
          Shuffle
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => update([...tileLabels].sort((a, b) => a.localeCompare(b)), 'Tiles sorted A to Z.')}
        >
          Sort A–Z
        </button>
      </div>

      <ul className={styles.tiles} aria-label="Feature tiles">
        {tiles.map((label, index) => (
          <li
            key={label}
            className={`${styles.tile} ${index === 0 ? styles.tileFirst : ''}`}
            style={{ viewTransitionName: tileName(label) } as unknown as CSSProperties}
          >
            {label}
          </li>
        ))}
      </ul>

      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </div>
  );
}

/* ---------- Size-aware card ---------- */

function ContainerQueryDemo() {
  const sliderId = useId();
  const [width, setWidth] = useState(100);

  return (
    <div>
      <label htmlFor={sliderId} className="mono-label mb-2 block">
        Container width: {width}%
      </label>
      <input
        id={sliderId}
        type="range"
        min={35}
        max={100}
        step={5}
        value={width}
        onChange={(event) => setWidth(Number(event.target.value))}
        className="mb-4 w-full accent-[hsl(var(--primary))]"
      />

      <div className={styles.resizer} style={{ inlineSize: `${width}%` }}>
        <div className={styles.cqCard}>
          <div className={styles.cqMedia} aria-hidden="true" />
          <div>
            <p className="font-semibold text-foreground">Same card, any column</p>
            <p className="text-sm text-muted-foreground">
              It reads the width of its container, not the screen.
            </p>
            <p className={`${styles.cqExtra} mt-2 text-sm text-muted-foreground`}>
              With room to spare it sits side by side and shows this extra line.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Parent styled by its children ---------- */

const hasChoices = ['A native dialog', 'A popover', 'A container query'];

function HasSelectorDemo() {
  return (
    <fieldset className={styles.choices}>
      <legend className="mono-label px-1">Which have you shipped?</legend>
      {hasChoices.map((choice) => (
        <label key={choice} className={styles.choice}>
          <input type="checkbox" name="shipped" value={choice} />
          <span>{choice}</span>
        </label>
      ))}
      <p className={styles.choicesHint}>
        <span className={styles.choicesHintOff}>Tick one and watch the box react, with no JavaScript.</span>
        <span className={styles.choicesHintOn}>The box lit up through :has(input:checked).</span>
      </p>
    </fieldset>
  );
}

const demoBodies: Record<DemoId, ComponentType> = {
  dialog: DialogDemo,
  popover: PopoverDemo,
  accordion: AccordionDemo,
  'view-transition': ViewTransitionDemo,
  'container-query': ContainerQueryDemo,
  'has-selector': HasSelectorDemo,
};

export function ModernWebDemos() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {guidanceDemos.map((demo) => {
        const Body = demoBodies[demo.id];
        return (
          <DemoCard key={demo.id} demo={demo}>
            <Body />
          </DemoCard>
        );
      })}
    </div>
  );
}

/** Decorative reading-progress line driven by a CSS scroll timeline. */
export function ScrollProgress() {
  return <div className={styles.progress} aria-hidden="true" />;
}
