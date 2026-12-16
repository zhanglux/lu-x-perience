// The still picture for each chapter: a small drawing of the idea, built from
// the site's tokens. Each one is a single image to a screen reader, so its
// label says what the drawing shows.

import type { ReactNode } from 'react';
import { ArrowDown, ArrowRight, History, Search, Tag } from 'lucide-react';
import type { Chapter } from './content';

const panel =
  'flex w-full flex-col gap-3 rounded-card border border-line-subtle bg-surface p-5 shadow-panel';
const meta = 'font-mono text-xs text-muted-foreground';
const hint = 'text-2xs text-muted-foreground';
const footnote = 'border-t border-line-subtle pt-3 text-2xs leading-5 text-muted-foreground';

function PanelTitle({ icon, title, kind }: { icon: ReactNode; title: string; kind: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm font-semibold">{title}</span>
      </div>
      <span className={meta}>{kind}</span>
    </div>
  );
}

/** A round arrow between two panels. */
export function StepArrow() {
  return (
    <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
      <ArrowDown className="size-4" strokeWidth={2.25} aria-hidden="true" />
    </span>
  );
}

/** An article as two grey bars, with what the AI or the person decided. */
function ArticleRow({ widths, children }: { widths: [string, string]; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-t border-line-subtle py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className={`h-2.5 rounded-chip bg-muted ${widths[0]}`} />
        <div className={`h-1.5 rounded-chip bg-secondary ${widths[1]}`} />
      </div>
      {children}
    </div>
  );
}

const KEYWORDS = [
  'Acme women',
  'Acme womenswear',
  'Acme ladies',
  'kitten heel',
  'tote bag',
  'dresses',
  'midi skirt',
  'knitwear',
  'blouse',
  'handbag',
  'occasionwear',
  'Acme Womens',
];
const EXCLUSIONS = ['candles', 'food hall', 'menswear'];
const chip = 'rounded-chip px-2 py-0.5 text-2xs leading-5';

function DefineStill() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className={panel}>
        <PanelTitle
          icon={<Search className="size-4" aria-hidden="true" />}
          title="Womenswear"
          kind="Keyword search"
        />
        <span className={hint}>Any of these terms</span>
        <div className="flex flex-wrap gap-1.5">
          {KEYWORDS.map((word) => (
            <span key={word} className={`${chip} bg-secondary text-foreground`}>
              {word}
            </span>
          ))}
          <span className={`${chip} text-primary-strong`}>+26 more</span>
        </div>
        <span className={hint}>Exclude any of these</span>
        <div className="flex flex-wrap gap-1.5">
          {EXCLUSIONS.map((word) => (
            <span key={word} className={`${chip} bg-pink-soft text-primary-strong`}>
              {word}
            </span>
          ))}
          <span className={`${chip} text-primary-strong`}>+6 more</span>
        </div>
        <p className={footnote}>38 keywords and 9 exclusions, guessed and kept up by hand</p>
      </div>
      <StepArrow />
      <div className={panel}>
        {[
          ['1', 'Where to look', 'Acme Inc. · All sources'],
          ['2', 'What it means', 'One sentence in plain language'],
        ].map(([n, title, text], i) => (
          <div
            key={n}
            className={`flex items-baseline gap-3 ${i > 0 ? 'border-t border-line-subtle pt-3' : ''}`}
          >
            <span className="font-mono text-xs font-medium text-primary-strong">{n}</span>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{title}</span>
              <span className="text-sm">{text}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const tagged = 'shrink-0 rounded-full px-2.5 py-0.5 text-2xs font-medium leading-5';

function InstructStill() {
  return (
    <div className={panel}>
      <PanelTitle
        icon={<Tag className="size-4" aria-hidden="true" />}
        title="Acme womenswear"
        kind="AI tag"
      />
      <span className={hint}>Describe what you want tagged</span>
      <p className="rounded-control border border-primary px-4 py-3 text-sm">
        Coverage of Acme’s women’s clothing, shoes and accessories.
      </p>
      <div className="flex items-baseline justify-between gap-3 pt-1">
        <span className="text-xs font-semibold">Preview</span>
        <span className="text-2xs leading-5 text-muted-foreground">
          20 real articles, each with a reason
        </span>
      </div>
      <div className="flex flex-col">
        <ArticleRow widths={['w-10/12', 'w-7/12']}>
          <span className={`${tagged} bg-pink-soft text-primary-strong`}>Tagged</span>
        </ArticleRow>
        <ArticleRow widths={['w-8/12', 'w-6/12']}>
          <span className={`${tagged} bg-pink-soft text-primary-strong`}>Tagged</span>
        </ArticleRow>
        <ArticleRow widths={['w-9/12', 'w-6/12']}>
          <span className={`${tagged} bg-secondary text-muted-foreground`}>Not tagged</span>
        </ArticleRow>
      </div>
      <p className={footnote}>Nothing is saved until you choose to save.</p>
    </div>
  );
}

const answer = 'shrink-0 rounded-control border px-3 py-1 text-2xs font-medium leading-5';
const answered = `${answer} border-foreground bg-foreground text-background`;

function EvolveStill() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className={`${panel} gap-2`}>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-semibold">Borderline cases</span>
          <span className={meta}>3 questions</span>
        </div>
        <div className="flex flex-col">
          <ArticleRow widths={['w-9/12', 'w-5/12']}>
            <span className={answered}>Tag</span>
          </ArticleRow>
          <ArticleRow widths={['w-8/12', 'w-5/12']}>
            <span className={answered}>Tag</span>
          </ArticleRow>
          <ArticleRow widths={['w-9/12', 'w-5/12']}>
            <span className={`${answer} border-line-strong bg-surface text-foreground`}>
              Don’t tag
            </span>
          </ArticleRow>
        </div>
      </div>
      <div className={panel}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1">
            <span className="size-6 rounded-chip bg-primary-strong" />
            <span className="size-6 rounded-chip bg-primary-strong" />
          </div>
          <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
          <div className="flex min-w-48 flex-1 flex-wrap gap-1">
            {Array.from({ length: 39 }, (_, i) => (
              <span key={i} className="size-3 rounded-chip bg-primary opacity-55" />
            ))}
          </div>
        </div>
        <p className="text-xs">
          <strong className="font-semibold text-primary-strong">2 answers</strong> settled{' '}
          <strong className="font-semibold text-primary-strong">39 articles</strong> in one test.
        </p>
      </div>
    </div>
  );
}

const range =
  'flex min-h-11 flex-1 items-center justify-center rounded-control border text-xs font-medium';

function ProcessStill() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className={panel}>
        <PanelTitle
          icon={<History className="size-4" aria-hidden="true" />}
          title="Add past coverage"
          kind="Acme womenswear"
        />
        <span className={hint}>How far back?</span>
        <div className="flex gap-2">
          <span className={`${range} border-line-strong bg-surface`}>7 days</span>
          <span className={`${range} border-foreground bg-foreground text-background`}>30 days</span>
          <span className={`${range} border-line-strong bg-surface`}>90 days</span>
        </div>
        <div className="flex flex-col gap-2 rounded-control bg-secondary p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-xs text-muted-foreground">What this will use</span>
            <span className="text-sm font-semibold text-primary-strong">
              14% of this month’s allowance
            </span>
          </div>
          <div className="h-2 rounded-chip bg-muted">
            <div className="h-2 w-[14%] rounded-chip bg-primary-strong" />
          </div>
          <span className="text-2xs leading-5 text-muted-foreground">
            Shown before you start. Nothing is used yet.
          </span>
        </div>
        <span className="flex min-h-11 items-center self-end rounded-control bg-foreground px-5 text-xs font-medium text-background">
          Start
        </span>
      </div>
      <div className={`${panel} gap-2`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="text-xs text-muted-foreground">While it runs: articles checked</span>
          <span className="text-sm font-semibold text-primary-strong">1,240 of 1,240</span>
        </div>
        <div className="h-2 rounded-chip bg-primary-strong" />
      </div>
    </div>
  );
}

const STILLS: Record<Chapter['id'], { label: string; draw: () => ReactNode }> = {
  define: {
    label:
      'A keyword search with 38 keywords and 9 exclusions becomes two steps: where to look, and one plain sentence about what it means.',
    draw: DefineStill,
  },
  instruct: {
    label:
      'An AI tag described in one sentence, with a preview of real articles marked Tagged or Not tagged. Nothing is saved yet.',
    draw: InstructStill,
  },
  evolve: {
    label:
      'Three borderline questions answered Tag, Tag and Don’t tag. 2 answers settled 39 articles in one test.',
    draw: EvolveStill,
  },
  process: {
    label:
      'Adding 30 days of past coverage will use 14% of this month’s allowance, shown before you start. While it runs, a count shows 1,240 of 1,240 articles checked.',
    draw: ProcessStill,
  },
};

export function ChapterStill({ id }: { id: Chapter['id'] }) {
  const still = STILLS[id];
  const Draw = still.draw;
  return (
    <div role="img" aria-label={still.label} className="w-full max-w-md text-foreground">
      <Draw />
    </div>
  );
}
