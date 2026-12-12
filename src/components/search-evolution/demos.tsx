'use client';

// Illustrations for The Search Evolution. The interactive ones are simplified
// recreations of the product behaviour, built for this page and labelled as
// such; the screenshots are the real product.

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, Input, TextField, ToggleButton } from 'react-aria-components';
import {
  ChartNoAxesColumn,
  ChevronDown,
  CircleHelp,
  Heart,
  RotateCcw,
  Rows2,
  TextSearch,
  X,
} from 'lucide-react';
import { usePageActive } from './StoryBook';

// Signal AI brand colours, used inside the product recreations only.
const ACCENT = '#6446FF'; // Neptune
const CORAL = '#FFA0A0';

// ── Shared pieces ────────────────────────────────────────────────────────────

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return reduced;
}

/** Card that frames an interactive recreation. */
export function DemoFrame({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  /** A control for the header, shown in place of the hint. */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="overflow-hidden rounded-lg border bg-white" style={{ borderColor: `${ACCENT}40` }}>
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-2.5 text-xs"
        style={{ borderColor: `${ACCENT}22`, background: `${ACCENT}0A` }}
      >
        <span className="font-medium uppercase tracking-[0.12em]" style={{ color: ACCENT }}>
          {title}
        </span>
        {action ?? (hint && <span className="text-muted-foreground">{hint}</span>)}
      </div>
      <div className="p-4">{children}</div>
      <figcaption className="border-t border-line-subtle px-4 py-2 text-[11px] text-muted-foreground">
        Simplified recreation with example data
      </figcaption>
    </figure>
  );
}

function Chip({
  label,
  kind,
  ghost,
  exclude,
  onRemove,
}: {
  label: string;
  kind?: string;
  ghost?: boolean;
  /** An exclusion: the site's terracotta, with a minus sign in front. */
  exclude?: boolean;
  onRemove?: () => void;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs text-foreground"
      style={{
        borderColor: exclude ? 'var(--primary)' : ghost ? 'rgba(44,36,22,0.2)' : ACCENT,
        background: exclude ? 'color-mix(in srgb, var(--primary) 16%, transparent)' : ghost ? 'transparent' : `${ACCENT}12`,
      }}
    >
      {exclude && (
        <>
          <span className="font-bold leading-none text-primary-strong" aria-hidden="true">
            −
          </span>
          <span className="sr-only">Exclude: </span>
        </>
      )}
      {label}
      {kind && <span className="text-[11px] text-muted-foreground">· {kind}</span>}
      {onRemove && (
        <Button
          onPress={onRemove}
          aria-label={`Remove ${label}`}
          className="-mr-1 ml-0.5 text-muted-foreground data-hovered:text-foreground"
        >
          ×
        </Button>
      )}
    </span>
  );
}

function OperatorToggle({
  value,
  onChange,
  label,
}: {
  value: 'AND' | 'OR';
  onChange?: (v: 'AND' | 'OR') => void;
  label: string;
}) {
  if (!onChange) {
    return (
      <span
        className="rounded px-2 py-0.5 text-[11px] font-semibold tracking-wider"
        style={{ background: `${ACCENT}1A`, color: ACCENT }}
      >
        {value}
      </span>
    );
  }
  return (
    <Button
      onPress={() => onChange(value === 'AND' ? 'OR' : 'AND')}
      aria-label={`${label}: ${value}. Click to switch.`}
      className="cursor-pointer rounded px-2 py-1 text-[11px] font-semibold tracking-wider underline decoration-dotted underline-offset-2 transition-opacity data-hovered:opacity-75 data-focus-visible:outline data-focus-visible:outline-2 data-focus-visible:outline-solid"
      style={{ background: `${ACCENT}1A`, color: ACCENT, outlineColor: ACCENT }}
    >
      {value}
    </Button>
  );
}

/** A real product screenshot that opens larger when clicked. */
export function Shot({
  src,
  alt,
  caption,
  dark,
  crop,
}: {
  src: string;
  alt: string;
  caption: ReactNode;
  dark?: boolean;
  /** Show only the top of a tall screenshot on the page; the enlarged view is whole. */
  crop?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  // Closing hands focus back to the thumbnail that opened the image.
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <figure>
      <Button
        ref={trigger}
        onPress={() => setOpen(true)}
        aria-label={`Enlarge image: ${alt}`}
        className={`block w-full cursor-zoom-in overflow-hidden rounded-lg border border-line-subtle transition-shadow data-hovered:shadow-md ${
          dark ? 'bg-[#1b1b1b]' : 'bg-white'
        }`}
      >
        <img
          src={src}
          alt={alt}
          className={`w-full ${crop ? 'max-h-[176px] object-cover object-top' : ''}`}
          // Decode before painting, so a page never shows an empty frame mid-turn.
          decoding="sync"
          draggable={false}
        />
      </Button>
      <figcaption className="mt-2 text-[12px] leading-5 text-muted-foreground">{caption}</figcaption>
      {open &&
        // In a portal: the pages are 3D-transformed, which would otherwise trap a
        // fixed overlay inside the page instead of covering the window.
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={(e) => {
              // React events bubble through portals; keep this from turning the page.
              e.stopPropagation();
              close();
            }}
            className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-[#2C2416]/85 p-4 sm:p-10"
          >
            <img src={src} alt={alt} className="max-h-full max-w-full rounded-lg shadow-2xl" />
            {/* React Aria stops the press from reaching the overlay (and the page
                behind it), so no stopPropagation is needed here. */}
            <Button
              autoFocus
              onPress={close}
              className="absolute right-5 top-5 cursor-pointer rounded-full bg-background px-3 py-1.5 text-xs text-foreground"
            >
              Close
            </Button>
          </div>,
          document.body,
        )}
    </figure>
  );
}

// ── Chapter 1: the team and the cost ─────────────────────────────────────────

export function RoleAndCost() {
  const team = [
    { who: 'Me', what: 'Solo product designer', me: true },
    { who: '1', what: 'Product Manager' },
    { who: '3–4', what: 'Engineers' },
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          The Signal Web App team
        </p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {team.map((t) => (
            <div
              key={t.what}
              className={`rounded-lg border p-4 ${
                t.me ? 'border-primary-strong bg-primary/10' : 'border-line-subtle'
              }`}
            >
              <p className="text-2xl font-semibold leading-none text-foreground">{t.who}</p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{t.what}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-line-subtle p-6">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          What it cost the business
        </p>
        <p className="mt-3 text-5xl font-semibold leading-none tracking-tight text-primary-strong">
          7,560
        </p>
        <p className="mt-3 text-sm leading-6 text-foreground">
          hours our support and sales teams spent logged in as customers in the 12 months before launch
        </p>
        <p className="mt-2 text-xs leading-[1.7] text-muted-foreground">
          They log into customer accounts to do tasks for them, and much of that time went on building searches.
        </p>
        <p className="mt-3 border-t border-line-subtle pt-3 text-[13.5px] leading-[1.8] text-foreground/90">
          Search wasn’t only hard to use. It was costing us staff time and stopping customers from doing things for themselves.
        </p>
      </div>
    </div>
  );
}

// ── Chapter 2: recall → recognition ──────────────────────────────────────────

const VOCABULARY: Record<string, string[]> = {
  environment: ['Climate Change', 'Eco Energy', 'Sustainability'],
};

export function SuggestDemo() {
  const [text, setText] = useState('environment');
  const [picked, setPicked] = useState<string[]>([]);
  const word = text.trim().toLowerCase();
  const suggestions = (VOCABULARY[word] ?? []).filter((s) => !picked.includes(s));

  return (
    <DemoFrame title="Search" hint="Click a suggestion">
      <div
        className="flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2"
        style={{ borderColor: `${ACCENT}55` }}
      >
        {picked.map((s) => (
          <Chip
            key={s}
            label={s}
            kind="Topic"
            onRemove={() => setPicked((p) => p.filter((x) => x !== s))}
          />
        ))}
        {/* `contents` keeps the input itself as the flex item, as before. */}
        <TextField
          value={text}
          onChange={setText}
          aria-label="Type a word in your own vocabulary"
          className="contents"
        >
          <Input
            className="min-w-24 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            placeholder="Type a word…"
          />
        </TextField>
      </div>

      <div className="mt-3 min-h-[104px]">
        {suggestions.length > 0 ? (
          <>
            <p className="mb-2 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Trained topics related to “{word}”
            </p>
            <ul className="space-y-1.5">
              {suggestions.map((s) => (
                <li key={s}>
                  <Button
                    onPress={() => setPicked((p) => [...p, s])}
                    className="flex w-full items-center justify-between rounded-md border border-line-subtle px-3 py-2 text-left text-sm text-foreground transition-colors data-hovered:border-[#6446FF] data-hovered:bg-[#6446FF0D]"
                  >
                    <span>{s}</span>
                    <span className="text-xs" style={{ color: ACCENT }}>
                      + Add
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          </>
        ) : picked.length > 0 && VOCABULARY[word] ? (
          <p className="text-sm leading-6 text-foreground">
            All three added, and you never had to know what they were called.
          </p>
        ) : (
          <p className="text-sm leading-6 text-foreground">
            This recreation only knows one word. Type{' '}
            <Button
              onPress={() => setText('environment')}
              className="underline decoration-dotted underline-offset-2"
              style={{ color: ACCENT }}
            >
              environment
            </Button>{' '}
            to see the suggestions.
          </p>
        )}
      </div>
    </DemoFrame>
  );
}

// ── Chapter 3: query string → labelled rows ──────────────────────────────────

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-t border-line-subtle py-2.5 first:border-t-0">
      <span className="w-24 shrink-0 pt-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

// The terms in the search-builder screenshot on the Chapter 1 spread, as one string.
const QUERY_TERMS = [
  '"Earnings Call (Headline)"',
  '"Completes Overnight Offering (Headline)"',
  '"Earnings Call Transcript (Headline)"',
  '"Business Wire"',
  '"Business wire"',
  'https://www.businesswire.com/',
  'PRNewswire',
  '"PR Newswire"',
  '"PR Newswire (UK Disclosure)"',
  '"The Fly"',
  '"compiled by The Fly"',
  '"Zacks Consensus Estimate"',
  '"Zacks Equity Research"',
  '"Zacks Bull and Bear of the Day"',
  'Benzinga',
  'benzinga',
  'Benzinga.com',
  'Bizinga',
  'Bizinga.com',
  'InvestingPro',
  'Investing.com',
  'TipRanks',
  'Tipranks',
  'TipRanks.com',
  '"Insider Monkey"',
  '"GLOBE NEWSWIRE"',
  '"Globe Newswire"',
  '"Newswires to Exclude"',
  '"Stock tickers"',
];

export function StructureDemo() {
  const [view, setView] = useState<'string' | 'rows'>('string');
  return (
    <DemoFrame title="One search, two views" hint="Switch the view">
      <div
        className="mb-4 inline-flex rounded-full border p-0.5 text-xs"
        style={{ borderColor: `${ACCENT}40` }}
        role="group"
        aria-label="How the search is shown"
      >
        {(
          [
            ['string', 'Query string'],
            ['rows', 'Labelled rows'],
          ] as const
        ).map(([key, label]) => (
          // Standalone ToggleButtons, not a ToggleButtonGroup: this demo sits in
          // the book, and the group's arrow-key handling would stop ← → from
          // turning the page.
          <ToggleButton
            key={key}
            isSelected={view === key}
            onChange={() => setView(key)}
            className="rounded-full px-3 py-1 transition-colors"
            style={
              view === key ? { background: ACCENT, color: '#fff' } : { color: 'var(--foreground)' }
            }
          >
            {label}
          </ToggleButton>
        ))}
      </div>

      <div className="min-h-[200px]">
        {view === 'string' ? (
          <p key="s" className="book-fade break-words text-[11px] leading-5 text-muted-foreground">
            {QUERY_TERMS.map((t, i) => (
              <span key={t}>
                {i > 0 && <span className="text-foreground/70"> OR </span>}
                {t}
              </span>
            ))}
          </p>
        ) : (
          <div key="r" className="book-fade">
            <Row label="Headlines">
              <Chip label="Earnings Call" kind="Headline" />
              <Chip label="Completes Overnight Offering" kind="Headline" />
            </Row>
            <Row label="Sources">
              <Chip label="Business Wire" />
              <Chip label="PR Newswire" />
              <Chip label="Globe Newswire" />
              <Chip label="Benzinga" />
              <Chip label="TipRanks" />
              <Chip label="The Fly" />
              <Chip label="Zacks" />
            </Row>
            <Row label="Source list">
              <Chip label="Newswires to Exclude" exclude />
              <Chip label="Stock tickers" exclude />
            </Row>
          </div>
        )}
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {view === 'string'
          ? 'Could you read this back and say what it does?'
          : 'The same terms, grouped. Each row says what it contributes.'}
      </p>
    </DemoFrame>
  );
}

// ── Chapter 4: user-defined logic ────────────────────────────────────────────

export function LogicDemo() {
  const [inner, setInner] = useState<'AND' | 'OR'>('OR');
  const [between, setBetween] = useState<'AND' | 'OR'>('AND');
  const group = [
    { label: 'Mars Food', kind: 'Organisation' },
    { label: 'M&M’s Chocolate', kind: 'Product' },
    { label: 'Skittles', kind: 'Product' },
    { label: 'Galaxy', kind: 'Product' },
  ];

  return (
    <DemoFrame title="Flexible groups" hint="Click an operator">
      <div className="rounded-lg border border-dashed p-3" style={{ borderColor: `${ACCENT}66` }}>
        <p className="mb-2 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          Group 1 · mixed types
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {group.map((g, i) => (
            <Fragment key={g.label}>
              {i > 0 && (
                <OperatorToggle value={inner} onChange={setInner} label="Operator inside group 1" />
              )}
              <Chip label={g.label} kind={g.kind} />
            </Fragment>
          ))}
        </div>
      </div>
      <div className="flex justify-center py-1">
        <OperatorToggle value={between} onChange={setBetween} label="Operator between the groups" />
      </div>
      <div className="rounded-lg border border-dashed p-3" style={{ borderColor: `${ACCENT}66` }}>
        <p className="mb-2 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Group 2</p>
        <div className="flex flex-wrap items-center gap-2">
          <Chip label="Mars Inc." kind="Organisation" />
          <OperatorToggle value="AND" label="Operator" />
          <Chip label="UK media list" kind="Source" />
        </div>
      </div>
      <p
        className="mt-2.5 rounded-md bg-[#6446FF0D] px-3 py-2 text-sm leading-6 text-foreground"
        aria-live="polite"
      >
        <span className="text-xs text-muted-foreground">Reads as: </span>
        coverage mentioning {inner === 'OR' ? 'any' : 'all'} of Mars Food, M&amp;M’s Chocolate,
        Skittles {inner === 'OR' ? 'or' : 'and'} Galaxy,{' '}
        {between === 'AND' ? 'within' : 'or any coverage of'} Mars Inc. in the UK media list.
      </p>
    </DemoFrame>
  );
}

// ── Chapter 5: the arrival ───────────────────────────────────────────────────

// Widths of the keyword pills, in px. Uneven, so they read as a jumble of terms.
const KEYWORD_PILLS = [34, 58, 22, 46, 30, 64, 26, 40, 52, 20, 36];

/**
 * Marks the turn of the story. A row of keyword pills (the cover's motif)
 * gathers into a single line, then whatever is inside rises into place.
 * Plays once each time the page comes on show; with reduced motion, or
 * before it plays, everything simply sits in its final state.
 */
export function ChapterArrival({ children }: { children: ReactNode }) {
  const active = usePageActive();
  let offset = 0;
  return (
    <div className="arrive mt-8" data-play={active}>
      <div className="relative h-[6px]" aria-hidden="true">
        {KEYWORD_PILLS.map((w, i) => {
          const left = offset;
          offset += w + 8;
          return (
            <span
              key={i}
              className="arrive-pill absolute top-0 h-full rounded-full bg-primary"
              style={
                {
                  left,
                  width: w,
                  '--to': `${-left}px`,
                  '--i': KEYWORD_PILLS.length - 1 - i,
                } as CSSProperties
              }
            />
          );
        })}
        <span className="arrive-line absolute left-0 top-0 h-full w-[168px] rounded-full bg-primary" />
      </div>
      <div className="arrive-rise pt-7">{children}</div>
    </div>
  );
}

// ── Chapter 5: the question people actually have ─────────────────────────────

const QUESTION = 'How is our AI deployment workflow message landing in UK top-tier media?';

export function QuestionDemo() {
  const reduced = useReducedMotion();
  // Every page stays mounted, so wait until this one is on show before typing.
  const active = usePageActive();
  const [typed, setTyped] = useState('');
  // The old query is crossed out first; only then is the question typed.
  const [struck, setStruck] = useState(false);
  useEffect(() => {
    if (!active) {
      setTyped('');
      setStruck(false);
      return;
    }
    if (reduced) {
      setStruck(true);
      setTyped(QUESTION);
      return;
    }
    let id: ReturnType<typeof setInterval> | undefined;
    const strike = setTimeout(() => setStruck(true), 1300);
    const start = setTimeout(() => {
      let i = 0;
      id = setInterval(() => {
        i += 1;
        setTyped(QUESTION.slice(0, i));
        if (i >= QUESTION.length) clearInterval(id);
      }, 38);
    }, 2300);
    return () => {
      clearTimeout(strike);
      clearTimeout(start);
      if (id) clearInterval(id);
    };
  }, [reduced, active]);

  return (
    <div className="flex h-full flex-col justify-center gap-6">
      <div>
        <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          What the product asked for
        </p>
        <p
          className={`break-words rounded-lg border border-line-subtle p-4 text-xs leading-6 line-through transition-[color,text-decoration-color,opacity] duration-700 ${
            struck
              ? 'text-muted-foreground decoration-foreground/30'
              : 'text-foreground decoration-transparent'
          }`}
        >
          (&quot;AI deployment&quot; OR &quot;AI workflow*&quot; OR &quot;deploy* AI&quot; OR
          &quot;AI rollout&quot;) AND (&quot;Acme Corp&quot; OR Acme) AND (UK Tier 1 OR &quot;UK
          nationals&quot;) NOT (job* OR hiring OR careers)
        </p>
      </div>
      <div>
        <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          What people came to ask
        </p>
        <p
          className="min-h-[132px] text-[21px] font-medium leading-[1.4] text-foreground"
          aria-label={QUESTION}
        >
          “{typed}
          {typed.length < QUESTION.length ? (
            <span className="animate-pulse" style={{ color: ACCENT }}>
              |
            </span>
          ) : (
            '”'
          )}
        </p>
      </div>
    </div>
  );
}

// ── One-page view, shift 01: ask for similar topics, add them in one click ───

const SIMILAR_TOPICS = ['Climate Action', 'Renewable Energy', 'Sustainable Living'];
const ASK_TEXT = 'Include more topics similar to Environment';

export function AskTopicsDemo() {
  const [step, setStep] = useState<'ask' | 'suggest' | 'added' | 'declined'>('ask');
  const asked = step !== 'ask';
  const added = step === 'added';

  return (
    <DemoFrame
      title="Ask AIQ"
      hint={step === 'ask' ? 'Send the question' : step === 'suggest' ? 'Add them in one click' : undefined}
    >
      {/* The search being edited: only its terms, so the change is easy to see. */}
      <div className="rounded-lg border border-line-subtle p-3">
        <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Your search</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {['Microsoft', 'Alphabet Inc.', 'Amazon'].map((c) => (
            <Chip key={c} label={c} kind="Company" ghost />
          ))}
        </div>
        <p className="my-2 text-[11px] font-medium text-muted-foreground">AND</p>
        <div className="flex min-h-[58px] flex-wrap content-start gap-1.5" aria-live="polite">
          <Chip label="Environment" kind="Topic" />
          {added && SIMILAR_TOPICS.map((t) => <Chip key={t} label={t} kind="Topic" />)}
        </div>
      </div>

      {/* The conversation. */}
      <div className="mt-3 min-h-[168px] space-y-3" aria-live="polite">
        {!asked ? (
          <div
            className="flex items-center gap-2 rounded-full border py-1.5 pl-4 pr-1.5"
            style={{ borderColor: `${ACCENT}55` }}
          >
            <span className="flex-1 text-sm text-foreground">{ASK_TEXT}</span>
            <Button
              onPress={() => setStep('suggest')}
              className="shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium text-white"
              style={{ background: ACCENT }}
            >
              Send
            </Button>
          </div>
        ) : (
          <>
            <p
              className="ml-auto w-fit max-w-[85%] rounded-xl px-3.5 py-2 text-sm text-foreground"
              style={{ background: `${CORAL}33` }}
            >
              <span className="sr-only">You asked: </span>
              {ASK_TEXT}
            </p>
            <div className="text-sm leading-6 text-foreground">
              <p>I’ve found more topics similar to Environment:</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SIMILAR_TOPICS.map((t) => (
                  <Chip key={t} label={t} kind="Topic" ghost={step !== 'suggest'} />
                ))}
              </div>
              {step === 'suggest' && (
                <>
                  <p className="mt-3">Would you like to add these topics into your search?</p>
                  <div className="mt-2 flex gap-2">
                    <Button
                      onPress={() => setStep('added')}
                      className="cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium text-white"
                      style={{ background: ACCENT }}
                    >
                      Yes
                    </Button>
                    <Button
                      onPress={() => setStep('declined')}
                      className="cursor-pointer rounded-full border border-foreground/20 px-4 py-1.5 text-xs font-medium text-foreground"
                    >
                      No
                    </Button>
                  </div>
                </>
              )}
              {(added || step === 'declined') && (
                <p className="mt-3 text-muted-foreground">
                  {added
                    ? 'All three added, and you never had to know what they were called.'
                    : 'Nothing added. Your search is unchanged.'}{' '}
                  <Button
                    onPress={() => setStep('ask')}
                    className="cursor-pointer underline decoration-dotted underline-offset-2"
                    style={{ color: ACCENT }}
                  >
                    Start again
                  </Button>
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </DemoFrame>
  );
}

// ── Custom Logic: adoption after launch ──────────────────────────────────────

// Distinct saved searches by creation month, 2026. Source: Signal Analytics.
const CUSTOM_LOGIC_MONTHS = [
  { month: 'Jan', count: 123, share: 0.4, pre: true },
  { month: 'Feb', count: 174, share: 0.5, pre: true },
  { month: 'Mar', count: 1554, share: 4.4 },
  { month: 'Apr', count: 1944, share: 6.9 },
  { month: 'May', count: 2932, share: 9.0 },
  { month: 'Jun', count: 2562, share: 7.4 },
  { month: 'Jul', count: 2909, share: 9.2 },
  { month: 'Aug', count: 2744, share: 9.6 },
  { month: 'Sep', count: 2421, share: 11.7 },
  { month: 'Oct', count: 2800, share: 13.3 },
  { month: 'Nov', count: 5069, share: 21.6 },
];
const CHART_MAX = 5069;

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);

/**
 * Custom Logic searches created each month, with their share of all new
 * searches written under each bar. `mark` picks out one month.
 */
export function CustomLogicChart({ mark }: { mark?: 'Nov' }) {
  return (
    <figure className="rounded-lg border border-line-subtle bg-white/60 p-4 sm:p-5">
      <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        Custom Logic searches created per month, 2026
      </p>
      {/* The picture is for sighted readers; the same figures follow as a table. */}
      <div className="mt-4 flex h-[150px] items-end gap-1 sm:gap-1.5" aria-hidden="true">
        {CUSTOM_LOGIC_MONTHS.map((m) => {
          const marked = mark === m.month;
          return (
            <div key={m.month} className="relative flex h-full min-w-0 flex-1 flex-col justify-end">
              <span
                className={`mb-1 text-center text-[10px] tabular-nums leading-none sm:text-[11px] ${
                  marked ? 'font-semibold text-primary-strong' : 'text-muted-foreground'
                }`}
              >
                {compact(m.count)}
              </span>
              <span
                className={`block w-full rounded-t-[3px] ${
                  m.pre ? 'bg-foreground/15' : marked || !mark ? 'bg-primary-strong' : 'bg-primary-strong/45'
                }`}
                style={{ height: `${Math.max((m.count / CHART_MAX) * 124, 2)}px` }}
              />
            </div>
          );
        })}
      </div>
      <div
        className="mt-1.5 flex gap-1 border-t border-border pt-1.5 sm:gap-1.5"
        aria-hidden="true"
      >
        {CUSTOM_LOGIC_MONTHS.map((m) => (
          <div key={m.month} className="min-w-0 flex-1 text-center">
            <p className="text-[10px] leading-4 text-foreground sm:text-[11px]">{m.month}</p>
            <p className="text-[10px] tabular-nums leading-4 text-muted-foreground">
              {m.share < 1 ? m.share.toFixed(1) : Math.round(m.share)}%
            </p>
          </div>
        ))}
      </div>
      <div className="sr-only">
        <table>
          <caption>Custom Logic searches created per month in 2026</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Searches created</th>
              <th scope="col">Share of all new searches</th>
            </tr>
          </thead>
          <tbody>
            {CUSTOM_LOGIC_MONTHS.map((m) => (
              <tr key={m.month}>
                <th scope="row">{m.month}</th>
                <td>{m.count}</td>
                <td>{m.share}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-3 text-[12px] leading-5 text-muted-foreground">
        <span className="mr-1 inline-block size-2 rounded-[2px] bg-foreground/15" aria-hidden="true" />{' '}
        Grey: before the launch on 11 March, an older grouped search type that a few accounts
        already used. The percentage under each month is that type’s share of all new searches. Counts include internal and test accounts.
      </figcaption>
    </figure>
  );
}

/** The book's impact page for Custom Logic: headline figures, chart and a customer's words. */
export function CustomLogicImpact() {
  return (
    <div className="flex h-full flex-col justify-center gap-4">
      <div className="grid grid-cols-2 gap-3">
        {[
          ['24.8k', 'Custom Logic searches created from launch to the end of November'],
          ['21.6%', 'of all new searches in November, eight months after launch'],
        ].map(([value, label]) => (
          <div key={value} className="rounded-lg border border-line-subtle p-4">
            <p className="text-4xl font-semibold leading-none tracking-tight text-primary-strong">
              {value}
            </p>
            <p className="mt-2 text-xs leading-5 text-foreground">{label}</p>
          </div>
        ))}
      </div>
      <CustomLogicChart />
      <CustomerQuote />
    </div>
  );
}

export function CustomerQuote() {
  return (
    <figure className="border-l-2 border-primary-strong pl-4">
      <blockquote className="text-sm leading-6 text-foreground">
        “We’re loving the new search building interface! We’ve been building a lot of searches this
        week for some upcoming events and already enjoying the new capabilities.”
      </blockquote>
      <figcaption className="mt-1.5 text-xs text-muted-foreground">
        A customer’s comms team, April 2026
      </figcaption>
    </figure>
  );
}

// ── An agent builds the search ───────────────────────────────────────────────

const BUILD_STEPS = [
  { who: 'Person', what: 'Shares the client’s brief' },
  { who: 'Claude', what: 'Proposes a plan and asks questions' },
  { who: 'Claude', what: 'Checks volumes and suggests exclusions' },
  { who: 'Claude', what: 'Builds the searches', pick: true },
  { who: 'Person', what: 'Checks them in the web app' },
];

/**
 * How the internal Workspace Build Skill works, and the choice it makes at the
 * build step. An illustration of the process, not a product screen.
 */
export function AgentBuildFigure() {
  return (
    <figure className="rounded-lg border border-line-subtle bg-white/60 p-4 sm:p-5">
      <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        How the AI agent sets up a client’s searches
      </p>
      <ol className="mt-3">
        {BUILD_STEPS.map((s, i) => (
          <li key={s.what} className="flex gap-3">
            <span className="flex flex-col items-center" aria-hidden="true">
              <span
                className={`mt-1 size-2.5 shrink-0 rounded-full border-2 ${
                  s.pick ? 'border-primary-strong bg-primary-strong' : 'border-foreground/30'
                }`}
              />
              {i < BUILD_STEPS.length - 1 && <span className="w-px flex-1 bg-foreground/15" />}
            </span>
            <div className="min-w-0 flex-1 pb-3">
              <p className="text-sm leading-5 text-foreground">
                <span
                  className="mr-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={
                    s.who === 'Claude'
                      ? { background: `${ACCENT}1A`, color: ACCENT }
                      : { background: 'rgba(44,36,22,0.07)' }
                  }
                >
                  {s.who}
                </span>
                {s.what}
              </p>
              {s.pick && (
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  <div /* the dashed border marks the old way; the text stays at full contrast */ className="rounded-lg border border-dashed border-foreground/20 p-3">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      Before · 3 searches
                    </p>
                    <div className="mt-2 space-y-1">
                      {['Search A: the brands', 'Search B: the products', 'Search C: (A + B) within the sources'].map(
                        (t) => (
                          <p
                            key={t}
                            className="rounded border border-border px-2 py-1 text-[11px] leading-4 text-muted-foreground"
                          >
                            {t}
                          </p>
                        ),
                      )}
                    </div>
                    <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                      Three linked searches. The logic lives between them.
                    </p>
                  </div>
                  <div
                    className="rounded-lg border-2 p-3"
                    style={{ borderColor: ACCENT, background: `${ACCENT}0A` }}
                  >
                    <p
                      className="text-[11px] font-medium uppercase tracking-[0.12em]"
                      style={{ color: ACCENT }}
                    >
                      Now · Custom Logic
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Chip label="Group 1: (brands + products)" />
                      <span
                        className="rounded px-2 py-0.5 text-[11px] font-semibold tracking-wider"
                        style={{ background: `${ACCENT}1A`, color: ACCENT }}
                      >
                        within
                      </span>
                      <Chip label="Group 2: sources" />
                    </div>
                    <p className="mt-2 text-[11px] leading-4 text-foreground/80">
                      One search. The logic is written down, so a person can read it back.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line-subtle pt-3">
        <p className="text-sm text-muted-foreground">
          <span className="sr-only">October: </span>2,800 <span aria-hidden="true">in Oct</span>
        </p>
        <span className="text-primary-strong" aria-hidden="true">
          →
        </span>
        <p className="text-2xl font-semibold leading-none tracking-tight text-primary-strong">
          <span className="sr-only">November: </span>5,069
        </p>
        <p className="text-xs leading-5 text-foreground/80">
          Custom Logic searches created in November, as the agent began choosing it over linked searches.
        </p>
      </div>
      <figcaption className="mt-3 text-[12px] leading-5 text-muted-foreground">
        Illustration. Colleagues built the agent tool; I designed the search it chooses.
      </figcaption>
    </figure>
  );
}

// ── Ask AIQ: pick an insight or ask a question, get a researched report ──────

// Ask AIQ's own ink and accent colours, as they appear in the product.
const AIQ_INK = '#1F1D36';
const AIQ_MUTED = '#6B6A85';
const AIQ_LINE = '#C9CCE8';

const AIQ_INSIGHTS = [
  { icon: 'heart', label: 'Sentiment trends and drivers for…' },
  { icon: 'heart', label: 'Compare sentiment for…' },
  { icon: 'bars', label: 'Volume trends and drivers for…' },
  { icon: 'bars', label: 'Compare volume for…' },
  { icon: 'stories', label: 'Key stories on…' },
] as const;

const AIQ_QUESTION = 'Key reputation risks of the streaming industry';
const AIQ_TAKEAWAYS = [
  'Content moderation failures represent the greatest reputational threat to streaming companies, particularly regarding harmful content reaching vulnerable audiences.',
  'Environmental sustainability concerns are growing as energy-intensive data centers face increased scrutiny from regulators and climate-conscious consumers.',
];

/** The Ask AIQ mark: a tilted gradient triangle carrying “IQ”. */
function AiqMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="aiq-mark" x1="0.75" y1="0.15" x2="0.1" y2="0.95">
          <stop offset="0" stopColor="#FF5A5F" />
          <stop offset="0.55" stopColor="#C9409A" />
          <stop offset="1" stopColor="#6446FF" />
        </linearGradient>
      </defs>
      <path
        d="M18.2 2.6c.8-1.9 3-2.4 4.4-1l23 23.6c1.3 1.4.9 3.6-.9 4.3L4.3 46.8c-2 .8-4-1.1-3.2-3.1Z"
        fill="url(#aiq-mark)"
      />
      <text
        x="23.5"
        y="29.5"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="800"
        fill="#fff"
        fontFamily="system-ui, sans-serif"
      >
        IQ
      </text>
    </svg>
  );
}

function AiqInsightIcon({ kind }: { kind: 'heart' | 'bars' | 'stories' }) {
  if (kind === 'heart') {
    return <Heart className="size-3.5 shrink-0" style={{ color: '#3B1FB5' }} fill="#3B1FB5" aria-hidden="true" />;
  }
  if (kind === 'bars') {
    return <ChartNoAxesColumn className="size-3.5 shrink-0" style={{ color: '#A32D2D' }} strokeWidth={3} aria-hidden="true" />;
  }
  return <Rows2 className="size-3.5 shrink-0" style={{ color: '#8A5A14' }} strokeWidth={2.5} aria-hidden="true" />;
}

/** The send arrow: a soft coral-to-violet triangle. */
function AiqSend() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <defs>
        <linearGradient id="aiq-send" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFA0A0" />
          <stop offset="1" stopColor="#8A6BFF" />
        </linearGradient>
      </defs>
      <path d="M2.5 2.2 18 10 2.5 17.8 5.8 10Z" fill="url(#aiq-send)" />
    </svg>
  );
}

/** The prompt box, as on the Ask AIQ page. `small` is the docked version under a thread. */
function AiqComposer({
  onSend,
  small,
  text,
  typing,
  pressed,
}: {
  onSend?: () => void;
  small?: boolean;
  /** What has been typed so far; the placeholder shows when empty. */
  text?: string;
  typing?: boolean;
  /** The send arrow, mid-press. */
  pressed?: boolean;
}) {
  return (
    <div
      className={`border bg-white ${small ? 'rounded-xl px-3 py-2' : 'rounded-2xl px-3.5 py-3'}`}
      style={{ borderColor: AIQ_LINE }}
    >
      <p className={small ? 'text-xs' : 'text-sm'} style={{ color: text ? AIQ_INK : AIQ_MUTED }}>
        {text || (typing ? '' : 'Pick an insight, or ask your own question')}
        {typing && (
          <span className="animate-pulse" style={{ color: ACCENT }} aria-hidden="true">
            |
          </span>
        )}
      </p>
      <div className={`flex items-center ${small ? 'mt-1.5 gap-2' : 'mt-3 gap-3'}`}>
        <span
          className={`shrink-0 whitespace-nowrap rounded-lg border ${small ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'}`}
          style={{ borderColor: '#E3E4F2', color: small ? AIQ_MUTED : AIQ_INK, background: small ? '#F5F5FB' : '#fff' }}
        >
          Flexible research
        </span>
        <span
          className={`inline-flex min-w-0 items-center gap-1 whitespace-nowrap ${small ? 'text-[10px]' : 'text-xs'}`}
          style={{ color: AIQ_MUTED }}
        >
          <TextSearch className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Default content set</span>
          <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
        </span>
        {onSend ? (
          <Button
            onPress={onSend}
            aria-label="Send the question"
            className={`ml-auto cursor-pointer rounded-full p-1 transition-transform duration-200 data-hovered:translate-x-0.5 data-focus-visible:outline data-focus-visible:outline-2 data-focus-visible:outline-solid ${
              pressed ? 'translate-x-1 scale-125' : ''
            }`}
            style={{ outlineColor: ACCENT }}
          >
            <AiqSend />
          </Button>
        ) : (
          <span className="ml-auto p-1">
            <AiqSend />
          </span>
        )}
      </div>
    </div>
  );
}

// The demo plays itself: the question is typed, sent, and the answer builds up
// piece by piece. Each number is a step; the times are when it starts, in ms
// after the question has been sent.
const AIQ_TYPE_START = 1000;
const AIQ_TYPE_MS = 30;
const AIQ_STEPS = [
  0, // 1 · the send arrow is pressed
  350, // 2 · the thread opens
  650, // 3 · the question
  1400, // 4 · the reply
  2200, // 5 · the research card
  3000, // 6 · the report's skeleton gives way to its title
  3700, // 7 · executive summary
  4300, // 8 · first takeaway
  4900, // 9 · second takeaway
  5500, // 10 · risk topics: done
];
const AIQ_DONE = AIQ_STEPS.length;

/** Grey bars standing in for the report while it is being written. */
function AiqSkeleton() {
  const bar = 'animate-pulse rounded-full bg-[#E9E9F3]';
  return (
    <div className="space-y-2">
      <div className={`${bar} h-3.5 w-11/12`} />
      <div className={`${bar} h-3.5 w-3/5`} />
      <div className={`${bar} mt-4 h-2.5 w-2/5`} />
      <div className={`${bar} h-2 w-1/4`} />
      {['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-10/12', 'w-2/3'].map((w, i) => (
        <div key={i} className={`${bar} h-2 ${w}`} style={{ animationDelay: `${i * 120}ms` }} />
      ))}
      <div className={`${bar} mt-3 h-2.5 w-1/3`} />
      <div className={`${bar} h-2 w-3/5`} />
    </div>
  );
}

/** Fades a piece in and lifts it into place once its step has been reached. */
function Reveal({
  on,
  className = '',
  children,
}: {
  on: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${
        on ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function AskAiqDemo() {
  const reduced = useReducedMotion();
  // In the book every page stays mounted, so wait until this one is on show.
  const active = usePageActive();
  const frame = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [typed, setTyped] = useState('');
  const [step, setStep] = useState(0);
  // Bumped to play again from the top.
  const [run, setRun] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), {
      threshold: 0.5,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  /** Runs the answer from the moment the question is sent. */
  const send = (after = 0) => {
    AIQ_STEPS.forEach((at, i) => {
      timers.current.push(setTimeout(() => setStep(i + 1), after + at));
    });
  };

  const playing = active && inView;
  useEffect(() => {
    clear();
    setTyped('');
    setStep(0);
    if (!playing) return;
    if (reduced) {
      setTyped(AIQ_QUESTION);
      setStep(AIQ_DONE);
      return;
    }
    for (let i = 1; i <= AIQ_QUESTION.length; i += 1) {
      timers.current.push(
        setTimeout(() => setTyped(AIQ_QUESTION.slice(0, i)), AIQ_TYPE_START + i * AIQ_TYPE_MS),
      );
    }
    send(AIQ_TYPE_START + AIQ_QUESTION.length * AIQ_TYPE_MS + 500);
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, reduced, run]);

  /** The reader sent it themselves: skip the typing. */
  const sendNow = () => {
    clear();
    setTyped(AIQ_QUESTION);
    send();
  };

  const done = step >= AIQ_DONE;
  const typing = playing && step === 0 && typed.length < AIQ_QUESTION.length;

  return (
    <div ref={frame}>
      <DemoFrame
        title="Ask AIQ"
        action={
          <Button
            onPress={() => setRun((r) => r + 1)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-body text-xs font-medium transition-opacity duration-500 data-hovered:bg-white data-focus-visible:outline data-focus-visible:outline-2 data-focus-visible:outline-solid ${
              done ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
            style={{ borderColor: `${ACCENT}66`, color: ACCENT, outlineColor: ACCENT }}
            isDisabled={!done}
          >
            <RotateCcw className="size-3" strokeWidth={2.5} aria-hidden="true" />
            Replay
          </Button>
        }
      >
        <div className="min-h-[318px]" style={{ color: AIQ_INK }}>
          {step < 2 ? (
            <div
              key="ask"
              className="transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"
            >
              <div className="flex justify-center pb-3 pt-1">
                <AiqMark size={40} />
              </div>
              <AiqComposer onSend={sendNow} text={typed} typing={typing} pressed={step === 1} />
              <p className="mt-3.5 text-xs font-semibold" style={{ color: AIQ_MUTED }}>
                What insights would you like?
              </p>
              <ul className="mt-1.5">
                {AIQ_INSIGHTS.map((i) => (
                  <li key={i.label}>
                    <Button
                      onPress={sendNow}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-left font-body text-xs transition-colors data-hovered:bg-[#6446FF0F] data-focus-visible:outline data-focus-visible:outline-2 data-focus-visible:outline-solid"
                      style={{ outlineColor: ACCENT }}
                    >
                      <AiqInsightIcon kind={i.icon} />
                      {i.label}
                    </Button>
                  </li>
                ))}
                <li className="flex items-center gap-2 px-1.5 py-1 text-xs">
                  <CircleHelp className="size-3.5 shrink-0" aria-hidden="true" />
                  Not sure what to ask? See what Ask AIQ can do for you.
                </li>
              </ul>
            </div>
          ) : (
            <div
              key="thread"
              className="transition-opacity duration-500 starting:opacity-0 motion-reduce:transition-none"
            >
              <div className="flex items-center gap-4 text-xs" style={{ color: AIQ_MUTED }}>
                <span className="font-semibold" style={{ color: '#3B1FB5' }}>
                  + New
                </span>
                <span>Threads</span>
                <span>Scheduled</span>
              </div>

              <div className="@container mt-3">
                <div className="grid gap-3 @md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                  {/* The thread. */}
                  <div className="flex flex-col gap-2.5">
                    <Reveal on={step >= 3} className="ml-auto w-fit">
                      <p
                        className="rounded-full px-3 py-1.5 text-[11px] leading-4 text-white"
                        style={{ background: 'linear-gradient(90deg, #6A1B7A, #3B1FB5)' }}
                      >
                        <span className="sr-only">You asked: </span>
                        {AIQ_QUESTION}
                      </p>
                    </Reveal>
                    <Reveal on={step >= 4}>
                      <div
                        className="rounded-lg p-2.5 text-[11px] leading-4"
                        style={{ background: '#FAFAFC' }}
                      >
                        <p>
                          Let me structure a comprehensive research on the key reputation risks of
                          the streaming industry for you.
                        </p>
                        <Reveal on={step >= 5}>
                          <p
                            className="mt-2 flex items-center gap-2 rounded-md border bg-white px-2.5 py-1.5 font-medium"
                            style={{ borderColor: AIQ_INK }}
                          >
                            <ChartNoAxesColumn className="size-3.5 shrink-0" aria-hidden="true" />
                            Deep research: reputation risks of the streaming industry
                          </p>
                        </Reveal>
                      </div>
                    </Reveal>
                    <div className="mt-auto">
                      <AiqComposer small />
                    </div>
                  </div>

                  {/* The report it opens: a skeleton while the thread loads, then the content. */}
                  <Reveal on={step >= 2}>
                    <div
                      className="relative h-full overflow-hidden rounded-lg border bg-white"
                      style={{ borderColor: '#ECECF4', boxShadow: '0 2px 10px rgba(31,29,54,0.08)' }}
                    >
                      <div
                        className="flex items-center gap-2 px-3 pt-2.5 text-[10px]"
                        style={{ color: AIQ_MUTED }}
                      >
                        <span className="font-medium">Deep research</span>
                        <span className="ml-auto">Schedule</span>
                        <span
                          className="rounded-full px-2 py-0.5 font-medium text-white"
                          style={{ background: '#4B2FD6' }}
                        >
                          Share
                        </span>
                        <X className="size-3" aria-hidden="true" />
                      </div>
                      <div
                        className={`absolute inset-x-0 top-9 px-4 pt-3 transition-opacity duration-500 motion-reduce:transition-none ${
                          step >= 6 ? 'opacity-0' : 'opacity-100'
                        }`}
                        aria-hidden="true"
                      >
                        <AiqSkeleton />
                      </div>
                      <div className="max-h-[232px] px-4 pb-3 pt-3">
                        <Reveal on={step >= 6}>
                          <p className="text-sm font-bold leading-snug">{AIQ_QUESTION}</p>
                        </Reveal>
                        <Reveal on={step >= 7}>
                          <p
                            className="mt-2.5 border-t pt-2.5 text-xs font-bold"
                            style={{ borderColor: '#ECECF4' }}
                          >
                            Executive Summary
                          </p>
                          <p className="mt-1.5 text-[11px] font-bold">Key Takeaways</p>
                        </Reveal>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] leading-4">
                          {AIQ_TAKEAWAYS.map((t, i) => (
                            <li
                              key={t}
                              className={`transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${
                                step >= 8 + i ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                              }`}
                            >
                              {t}
                            </li>
                          ))}
                        </ul>
                        <Reveal on={step >= 10}>
                          <p className="mt-2 text-[11px] font-bold">Key Risk Topics</p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                            Content Moderation
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                              style={{ background: '#F6B5A8', color: '#A01414' }}
                            >
                              Very high risk – 20/25
                            </span>
                          </p>
                        </Reveal>
                      </div>
                      <span
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent"
                        aria-hidden="true"
                      />
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          )}
        </div>
      </DemoFrame>
    </div>
  );
}

// ── Ask AIQ: who uses it, and where it falls short ───────────────────────────

export const AIQ_USAGE = [
  { value: '23%', label: 'of active organisations asked a question in November 2026, up from 15% in January' },
  { value: '3,286', label: 'conversations in November 2026, after growing about four times over in spring 2025' },
  { value: '42%', label: 'of messages now come from scheduled questions: the same question, asked on repeat' },
];

export function AskAiqUsage() {
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {AIQ_USAGE.map((u) => (
        <div key={u.value} className="flex flex-col-reverse justify-end rounded-lg border border-line-subtle bg-white/60 p-4">
          <dt className="mt-2 text-xs leading-5 text-foreground/80">{u.label}</dt>
          <dd className="text-3xl font-semibold leading-none tracking-tight text-primary-strong">
            {u.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const AIQ_COMPLAINTS = [
  { pct: 39, what: 'Nothing, or too little, returned', said: '“You said no articles were found but I know there were some”', top: true },
  { pct: 33, what: 'Question misread, or a constraint ignored', said: 'Wrong time frame, wrong company, one part of a two-part question' },
  { pct: 16, what: 'Wrong counts or shallow analysis', said: '“The number is not correct”' },
  { pct: 11, what: 'Asked for something it can’t do', said: 'Social media, dashboards, predictions' },
  { pct: 2, what: 'An error or a hang', said: 'Two ratings' },
];

/** Why answers were rated “not good”: my coding of the written comments. */
export function AskAiqComplaints() {
  return (
    <figure className="rounded-lg border border-line-subtle bg-white/60 p-4 sm:p-5">
      <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        Why answers were rated “not good”
      </p>
      <ul className="mt-3 space-y-3">
        {AIQ_COMPLAINTS.map((c) => (
          <li key={c.what}>
            <p className="flex items-baseline justify-between gap-3 text-sm leading-5 text-foreground">
              <span className={c.top ? 'font-semibold' : ''}>{c.what}</span>
              <span
                className={`tabular-nums ${c.top ? 'font-semibold text-primary-strong' : 'text-muted-foreground'}`}
              >
                about {c.pct}%
              </span>
            </p>
            <span
              className={`mt-1.5 block h-2 rounded-full ${c.top ? 'bg-primary-strong' : 'bg-foreground/20'}`}
              style={{ width: `${(c.pct / 39) * 100}%` }}
              aria-hidden="true"
            />
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{c.said}</p>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 border-t border-line-subtle pt-3 text-[12px] leading-5 text-muted-foreground">
        My own reading of about 95 written comments on “not good” ratings, November 2024 to November
        2026. A small, self-selected sample: about 450 ratings in more than 110,000 messages, 53% of
        them “good”.
      </figcaption>
    </figure>
  );
}
