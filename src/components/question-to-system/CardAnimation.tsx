'use client';

// The homepage card for "From a customer’s question to the coverage that matters, cheaply and at scale": the idea in
// about ten seconds. A user describes an AI tag in one sentence, previews it,
// answers three questions with Tag or Don't tag, and ends on the decisions that
// now refine the tag. No prompt is written. Simplified from the prompt-iteration
// prototype. It draws in one of two palettes: the product's own (on the case
// study, which is why this file is on the showcase list in
// scripts/check-tokens.mjs) or the site's tokens (on the homepage card).
//
// It plays once when the card comes into view and rests on the decisions;
// hovering the card plays it again. Under reduced motion it shows the last frame.

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Ban, Check, Loader2, Sparkles, Tag } from 'lucide-react';
import { C, Cursor, FONT, useReducedMotion } from './CostDemo';

const W = 520;
const H = 360;

/** Colours the animation draws with. */
interface Palette {
  ink: string;
  muted: string;
  subtle: string;
  line: string;
  lineSoft: string;
  surface: string;
  /** The panel itself. */
  paper: string;
  /** The panel's edge. */
  edge: string;
  /** Icon tile in the header and the Tag / Don't tag track. */
  tile: string;
  /** Highlighted areas: the loading note and the questions box. */
  tint: string;
  tintLine: string;
  /** Empty part of the progress bar. */
  track: string;
  /** Buttons, chosen answers, question numbers and progress. */
  cta: string;
  ctaHover: string;
  ctaSoft: string;
  /** Text on cta. */
  onCta: string;
  /** Ticks and "Tag" decisions. */
  ok: string;
  font: string;
}

/** Signal AI's product palette, as in the prototype. */
const PRODUCT: Palette = {
  ...C,
  paper: '#ffffff',
  edge: 'rgba(125,145,205,0.25)',
  tint: '#f7f5ff',
  tintLine: '#cfc4ff',
  track: 'rgba(125,145,205,0.22)',
  cta: C.primary,
  ctaHover: C.primaryHover,
  ctaSoft: C.primarySoft,
  onCta: '#ffffff',
  ok: C.okStrong,
  font: FONT,
};

const mix = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;

/** The site's tokens: primary for lines, primary-strong for actions, card pink for highlights. */
const SITE: Palette = {
  ink: 'var(--foreground)',
  muted: 'var(--muted-foreground)',
  subtle: 'var(--muted-foreground)',
  line: mix('--primary', 45),
  lineSoft: mix('--primary', 22),
  surface: 'var(--card)',
  paper: 'var(--surface)',
  edge: mix('--primary', 45),
  tile: 'var(--card-hover)',
  tint: 'var(--card-hover)',
  tintLine: mix('--primary', 30),
  track: mix('--primary', 18),
  cta: 'var(--primary-strong)',
  ctaHover: 'color-mix(in srgb, var(--primary-strong) 82%, var(--foreground))',
  ctaSoft: 'var(--card-hover)',
  onCta: 'var(--primary-foreground)',
  ok: 'var(--primary-strong)',
  font: 'var(--font-body)',
};

const PaletteContext = createContext<Palette>(PRODUCT);

const QUESTIONS = [
  { q: 'Should we tag reviews of a single womenswear item?', a: 'tag', short: 'Reviews of a single item' },
  { q: 'Should we tag Acme jewellery?', a: 'tag', short: 'Acme jewellery' },
  { q: 'Should we tag Acme mentioned only as a cheaper alternative?', a: 'skip', short: 'Only a cheaper alternative' },
] as const;

const LOADING = ['Finding articles from the last 12 months', 'Checking them against your description', 'Turning borderline ones into questions'];

type Phase = 'define' | 'loading' | 'questions' | 'decisions';
type Answer = 'tag' | 'skip' | null;

interface Frame {
  phase: Phase;
  cursor: string;
  hover: string | null;
  pressed: string | null;
  a0: Answer;
  a1: Answer;
  a2: Answer;
}

const INITIAL: Frame = { phase: 'define', cursor: 'rest', hover: null, pressed: null, a0: null, a1: null, a2: null };

const answer = (n: 0 | 1 | 2) => {
  const a = QUESTIONS[n].a;
  const name = `q${n}-${a}`;
  return [
    { wait: n === 0 ? 800 : 600, set: { cursor: name, hover: name } },
    { wait: 850, set: { pressed: name, [`a${n}`]: a } as Partial<Frame> },
    { wait: 250, set: { pressed: null, hover: null } },
  ];
};

const STEPS: { wait: number; set: Partial<Frame> }[] = [
  { wait: 0, set: {} },
  { wait: 900, set: { cursor: 'preview', hover: 'preview' } },
  { wait: 900, set: { pressed: 'preview' } },
  { wait: 200, set: { phase: 'loading', pressed: null, hover: null, cursor: 'rest-low' } },
  { wait: 1900, set: { phase: 'questions' } },
  ...answer(0),
  ...answer(1),
  ...answer(2),
  { wait: 700, set: { phase: 'decisions', cursor: 'rest' } },
];
const LAST = STEPS.length - 1;

const frameAt = (i: number) => STEPS.slice(0, i + 1).reduce<Frame>((f, s) => ({ ...f, ...s.set }), INITIAL);

const REST: Record<string, { x: number; y: number }> = {
  rest: { x: 470, y: 330 },
  'rest-low': { x: 440, y: 320 },
};

const row: CSSProperties = { display: 'flex', alignItems: 'center' };

// ── Panels ───────────────────────────────────────────────────────────────────

function Panel({ children }: { children: ReactNode }) {
  const t = useContext(PaletteContext);
  return (
    <div
      style={{
        width: 448,
        boxSizing: 'border-box',
        padding: 18,
        borderRadius: 14,
        background: t.paper,
        boxShadow: `0 18px 40px -18px rgba(37,40,54,0.35), 0 0 0 1px ${t.edge}`,
      }}
    >
      {children}
    </div>
  );
}

function Header() {
  const t = useContext(PaletteContext);
  return (
    <div style={{ ...row, gap: 8, marginBottom: 12 }}>
      <span
        style={{ ...row, justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: t.tile, color: t.ink }}
      >
        <Tag size={14} />
      </span>
      <span style={{ fontSize: 15, fontWeight: 600 }}>Acme womenswear</span>
      <span style={{ marginLeft: 'auto', fontSize: 11, color: t.subtle }}>AI tag</span>
    </div>
  );
}

function Definition({ compact }: { compact?: boolean }) {
  const t = useContext(PaletteContext);
  return (
    <div>
      {!compact && <div style={{ fontSize: 11, color: t.muted, marginBottom: 5 }}>Describe what you want tagged</div>}
      <div
        style={{
          padding: compact ? '8px 10px' : '10px 12px',
          borderRadius: 8,
          border: `1px solid ${t.line}`,
          fontSize: 13,
          lineHeight: '19px',
          color: t.ink,
          background: t.paper,
        }}
      >
        Coverage of Acme&rsquo;s women&rsquo;s clothing, shoes and accessories.
      </div>
    </div>
  );
}

function DefineScreen({ frame }: { frame: Frame }) {
  const t = useContext(PaletteContext);
  const hot = frame.hover === 'preview';
  const loading = frame.phase === 'loading';
  return (
    <Panel>
      <Header />
      <Definition />
      <AnimatePresence initial={false}>
        {loading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <Loading />
          </motion.div>
        )}
      </AnimatePresence>
      <div style={{ ...row, justifyContent: 'flex-end', marginTop: 12 }}>
        <span
          data-demo="preview"
          style={{
            ...row,
            gap: 6,
            height: 30,
            padding: '0 12px',
            borderRadius: 7,
            fontSize: 12,
            fontWeight: 500,
            background: loading ? t.ctaSoft : hot ? t.ctaHover : t.cta,
            color: loading ? t.ctaHover : t.onCta,
            boxShadow: hot ? `0 0 0 3px ${t.ctaSoft}` : 'none',
            transform: frame.pressed === 'preview' ? 'scale(0.95)' : 'none',
            transition: 'background 160ms, transform 120ms',
          }}
        >
          <Sparkles size={13} />
          {loading ? 'Previewing' : 'Preview'}
        </span>
      </div>
    </Panel>
  );
}

function Loading() {
  const t = useContext(PaletteContext);
  const [done, setDone] = useState(0);
  useEffect(() => {
    const ids = [550, 1100, 1650].map((t, n) => window.setTimeout(() => setDone(n + 1), t));
    return () => ids.forEach(clearTimeout);
  }, []);
  return (
    <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 8, background: t.tint, border: `1px solid ${t.tintLine}` }}>
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Finding questions for you</div>
      {LOADING.map((text, n) => (
        <div key={text} style={{ ...row, gap: 7, height: 21, fontSize: 12, color: n < done ? t.muted : n === done ? t.ink : t.subtle }}>
          {n < done ? (
            <span style={{ ...row, justifyContent: 'center', width: 14, height: 14, borderRadius: 99, background: t.ok, color: t.onCta }}>
              <Check size={10} strokeWidth={3} />
            </span>
          ) : n === done ? (
            <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-flex', color: t.cta }}>
              <Loader2 size={14} />
            </motion.span>
          ) : (
            <span style={{ width: 12, height: 12, margin: 1, borderRadius: 99, border: `1.5px solid ${t.line}` }} />
          )}
          {text}
        </div>
      ))}
    </div>
  );
}

function Toggle({ n, frame }: { n: 0 | 1 | 2; frame: Frame }) {
  const t = useContext(PaletteContext);
  const value = frame[`a${n}` as 'a0' | 'a1' | 'a2'];
  const option = (id: 'tag' | 'skip', label: string) => {
    const name = `q${n}-${id}`;
    const on = value === id;
    const hot = frame.hover === name;
    return (
      <span
        data-demo={name}
        style={{
          padding: '3px 9px',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 500,
          whiteSpace: 'nowrap',
          background: on ? (id === 'tag' ? t.cta : t.ink) : hot ? t.paper : 'transparent',
          color: on ? t.onCta : t.muted,
          boxShadow: hot && !on ? `inset 0 0 0 1px ${t.cta}` : 'none',
          transform: frame.pressed === name ? 'scale(0.92)' : 'none',
          transition: 'background 200ms, color 200ms, transform 120ms',
        }}
      >
        {label}
      </span>
    );
  };
  return (
    <span style={{ ...row, gap: 2, padding: 2, borderRadius: 8, background: t.tile, flexShrink: 0 }}>
      {option('tag', 'Tag')}
      {option('skip', 'Don’t tag')}
    </span>
  );
}

function QuestionsScreen({ frame }: { frame: Frame }) {
  const t = useContext(PaletteContext);
  const answered = [frame.a0, frame.a1, frame.a2].filter(Boolean).length;
  return (
    <Panel>
      <Header />
      <div style={{ padding: 12, borderRadius: 10, background: t.tint, border: `1px solid ${t.tintLine}` }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>Answer 3 questions to make this tag more consistent</div>
        <div style={{ ...row, gap: 8, marginTop: 7 }}>
          <span style={{ flexGrow: 1, height: 4, borderRadius: 99, background: t.track, overflow: 'hidden' }}>
            <span
              style={{
                display: 'block',
                height: '100%',
                width: `${(answered / 3) * 100}%`,
                background: t.cta,
                transition: 'width 350ms ease-out',
              }}
            />
          </span>
          <span style={{ fontSize: 11, color: t.muted, fontVariantNumeric: 'tabular-nums' }}>{answered} of 3 answered</span>
        </div>
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column' }}>
          {QUESTIONS.map((item, n) => (
            <div
              key={item.q}
              style={{ ...row, gap: 8, padding: '8px 0', borderTop: n ? `1px solid ${t.tintLine}` : 'none' }}
            >
              <span
                style={{
                  ...row,
                  justifyContent: 'center',
                  width: 20,
                  height: 20,
                  borderRadius: 99,
                  background: t.cta,
                  color: t.onCta,
                  fontSize: 10,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                Q{n + 1}
              </span>
              <span style={{ flexGrow: 1, fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{item.q}</span>
              <Toggle n={n as 0 | 1 | 2} frame={frame} />
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function DecisionsScreen() {
  const t = useContext(PaletteContext);
  return (
    <Panel>
      <Header />
      <Definition compact />
      <div style={{ ...row, gap: 6, margin: '12px 0 6px', fontSize: 12, fontWeight: 600 }}>
        Refined by 3 decisions
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {QUESTIONS.map((item, n) => {
          const tag = item.a === 'tag';
          return (
            <motion.div
              key={item.q}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 * n, duration: 0.3 }}
              style={{
                ...row,
                gap: 9,
                padding: '7px 10px',
                borderRadius: 8,
                border: `1px solid ${t.lineSoft}`,
                background: t.surface,
                fontSize: 12,
              }}
            >
              <span
                style={{
                  ...row,
                  gap: 4,
                  width: 74,
                  flexShrink: 0,
                  fontWeight: 600,
                  color: tag ? t.ok : t.muted,
                }}
              >
                {tag ? <Check size={13} strokeWidth={2.5} /> : <Ban size={13} />}
                {tag ? 'Tag' : 'Don’t tag'}
              </span>
              <span style={{ color: t.ink }}>{item.short}</span>
            </motion.div>
          );
        })}
      </div>
    </Panel>
  );
}

// ── The card ─────────────────────────────────────────────────────────────────

export function CardAnimation({
  className = '',
  palette = 'product',
}: {
  className?: string;
  /** 'product' draws in Signal AI's colours; 'site' in this site's tokens. */
  palette?: 'product' | 'site';
}) {
  const t = palette === 'site' ? SITE : PRODUCT;
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState(REST.rest);
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const frame = useMemo(() => frameAt(i), [i]);

  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      setI(LAST);
    }
  }, [reduced]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setScale(Math.min(entry.contentRect.width / W, entry.contentRect.height / H)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Play once, the first time the card is mostly in view.
  useEffect(() => {
    const el = box.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !played.current) {
          played.current = true;
          setI(0);
          setPlaying(true);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!playing) return;
    if (i >= LAST) return setPlaying(false);
    const id = window.setTimeout(() => setI(i + 1), STEPS[i + 1].wait);
    return () => window.clearTimeout(id);
  }, [i, playing]);

  useLayoutEffect(() => {
    const target = frame.cursor;
    if (REST[target]) return setPos(REST[target]);
    let tries = 0;
    let raf = 0;
    const find = () => {
      const s = stage.current;
      const el = s?.querySelector<HTMLElement>(`[data-demo="${target}"]`);
      if (s && el) {
        const a = s.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        const k = a.width / W;
        setPos({ x: (b.left - a.left + b.width * 0.55) / k, y: (b.top - a.top + b.height * 0.6) / k });
      } else if (tries++ < 40) raf = requestAnimationFrame(find);
    };
    find();
    return () => cancelAnimationFrame(raf);
  }, [frame.cursor, frame.phase, scale]);

  // Hovering the card plays it again, once it has come to rest.
  const replay = () => {
    if (reduced || playing) return;
    setI(0);
    setPlaying(true);
  };

  const screen = frame.phase === 'define' || frame.phase === 'loading' ? 'define' : frame.phase;

  return (
    <PaletteContext.Provider value={t}>
      <div
        ref={box}
        role="img"
        aria-label="An AI tag called Acme womenswear, described in one sentence. Preview finds three borderline cases and asks about each; the answers Tag, Tag and Don't tag become the decisions that refine the tag, with no prompt written."
        onPointerEnter={replay}
        className={`relative overflow-hidden ${className}`}
      >
        <div
          ref={stage}
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: W,
            height: H,
            marginLeft: -W / 2,
            marginTop: -H / 2,
            transform: `scale(${scale})`,
            fontFamily: t.font,
            color: t.ink,
            userSelect: 'none',
          }}
        >
          <div style={{ position: 'absolute', inset: 0, ...row, justifyContent: 'center' }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={screen}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: reduced ? 0 : 0.28, ease: 'easeOut' }}
              >
                {screen === 'define' && <DefineScreen frame={frame} />}
                {screen === 'questions' && <QuestionsScreen frame={frame} />}
                {screen === 'decisions' && <DecisionsScreen />}
              </motion.div>
            </AnimatePresence>
          </div>
          {!reduced && playing && <Cursor x={pos.x} y={pos.y} pressing={!!frame.pressed} reduced={reduced} ring={t.cta} />}
        </div>
      </div>
    </PaletteContext.Provider>
  );
}
