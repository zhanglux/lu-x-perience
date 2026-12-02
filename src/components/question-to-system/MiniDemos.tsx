'use client';

// The mini demos on the case study's chapter cards: one idea each, in about ten
// seconds, with made-up Acme data. They share the homepage card's look and kit
// (palette, cursor), so this file is on the showcase list in
// scripts/check-tokens.mjs.
//
// Each plays once when it comes into view and rests on its last frame; hovering
// or tapping plays it again. Under reduced motion it shows the last frame.

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Ban, Building2, Check, History, Loader2, Newspaper, Search, Sparkles, Tag } from 'lucide-react';
import { C, Cursor, FONT, useReducedMotion } from './CostDemo';

const W = 520;
const H = 360;

const TINT = '#f7f5ff';
const TINT_LINE = '#cfc4ff';

const row: CSSProperties = { display: 'flex', alignItems: 'center' };

interface BaseFrame {
  /** A data-demo name to point at, 'rest', or 'none' to hide the cursor. */
  cursor: string;
  hover: string | null;
  pressed: string | null;
}

interface Step<F> {
  wait: number;
  set: Partial<F>;
}

const REST = { x: 470, y: 330 };

// ── The stage ────────────────────────────────────────────────────────────────

function Stage<F extends BaseFrame>({
  initial,
  steps,
  label,
  className = '',
  children,
}: {
  initial: F;
  steps: Step<F>[];
  label: string;
  className?: string;
  children: (frame: F, reduced: boolean) => ReactNode;
}) {
  const reduced = useReducedMotion();
  const last = steps.length - 1;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState(REST);
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const frame = useMemo(
    () => steps.slice(0, i + 1).reduce<F>((f, s) => ({ ...f, ...s.set }), initial),
    [i, steps, initial],
  );

  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      setI(last);
    }
  }, [reduced, last]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setScale(Math.min(entry.contentRect.width / W, entry.contentRect.height / H)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Play once, the first time the demo is mostly in view.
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
    if (i >= last) return setPlaying(false);
    const id = window.setTimeout(() => setI(i + 1), steps[i + 1].wait);
    return () => window.clearTimeout(id);
  }, [i, playing, last, steps]);

  useLayoutEffect(() => {
    const target = frame.cursor;
    if (target === 'rest' || target === 'none') return setPos(REST);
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
  }, [frame.cursor, i, scale]);

  const replay = () => {
    if (reduced || playing) return;
    setI(0);
    setPlaying(true);
  };

  return (
    <div
      ref={box}
      role="img"
      aria-label={label}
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
          fontFamily: FONT,
          color: C.ink,
          userSelect: 'none',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, ...row, justifyContent: 'center' }}>
          {children(frame, reduced)}
        </div>
        {!reduced && playing && frame.cursor !== 'none' && (
          <Cursor x={pos.x} y={pos.y} pressing={!!frame.pressed} reduced={reduced} />
        )}
      </div>
    </div>
  );
}

// ── Shared parts ─────────────────────────────────────────────────────────────

function Panel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        width: 448,
        boxSizing: 'border-box',
        padding: 18,
        borderRadius: 14,
        background: '#ffffff',
        boxShadow: '0 18px 40px -18px rgba(37,40,54,0.35), 0 0 0 1px rgba(125,145,205,0.25)',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Header({ icon, title, kind }: { icon: ReactNode; title: string; kind: string }) {
  return (
    <div style={{ ...row, gap: 8, marginBottom: 12 }}>
      <span
        style={{ ...row, justifyContent: 'center', width: 26, height: 26, borderRadius: 7, background: C.tile, color: C.ink }}
      >
        {icon}
      </span>
      <span style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
      <span style={{ marginLeft: 'auto', fontSize: 11, color: C.subtle }}>{kind}</span>
    </div>
  );
}

function Button({
  name,
  frame,
  busy,
  children,
}: {
  name: string;
  frame: BaseFrame;
  busy?: boolean;
  children: ReactNode;
}) {
  const hot = frame.hover === name;
  return (
    <span
      data-demo={name}
      style={{
        ...row,
        gap: 6,
        height: 30,
        padding: '0 12px',
        borderRadius: 7,
        fontSize: 12,
        fontWeight: 500,
        background: busy ? C.primarySoft : hot ? C.primaryHover : C.primary,
        color: busy ? C.primaryHover : '#ffffff',
        boxShadow: hot ? `0 0 0 3px ${C.primarySoft}` : 'none',
        transform: frame.pressed === name ? 'scale(0.95)' : 'none',
        transition: 'background 160ms, transform 120ms',
      }}
    >
      {children}
    </span>
  );
}

const fade = (reduced: boolean) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: reduced ? 0 : 0.28, ease: 'easeOut' as const },
});

// ── 01 Define: one keyword search becomes two plain steps ────────────────────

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
const EXCLUDED = ['candles', 'food hall', 'menswear'];

interface DefineFrame extends BaseFrame {
  phase: 'keywords' | 'steps';
  shown: 0 | 1 | 2;
}

const DEFINE_INITIAL: DefineFrame = { phase: 'keywords', shown: 0, cursor: 'none', hover: null, pressed: null };
const DEFINE_STEPS: Step<DefineFrame>[] = [
  { wait: 0, set: {} },
  { wait: 3200, set: { phase: 'steps', shown: 1 } },
  { wait: 1100, set: { shown: 2 } },
];

function KeywordChip({ children, tone }: { children: ReactNode; tone?: 'out' }) {
  return (
    <span
      style={{
        padding: '3px 8px',
        borderRadius: 6,
        fontSize: 11,
        whiteSpace: 'nowrap',
        background: tone === 'out' ? '#fdf1dc' : C.tile,
        border: `1px solid ${tone === 'out' ? '#f0c878' : C.lineSoft}`,
        color: C.ink,
      }}
    >
      {children}
    </span>
  );
}

function KeywordScreen({ reduced }: { reduced: boolean }) {
  const pop = (n: number) => ({
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { delay: reduced ? 0 : 0.09 * n, duration: 0.2 },
  });
  return (
    <Panel>
      <Header icon={<Search size={14} />} title="Womenswear" kind="Keyword search" />
      <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>Any of these terms</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {KEYWORDS.map((word, n) => (
          <motion.span key={word} {...pop(n)} style={{ display: 'inline-flex' }}>
            <KeywordChip>{word}</KeywordChip>
          </motion.span>
        ))}
        <motion.span {...pop(KEYWORDS.length)} style={{ ...row, fontSize: 11, fontWeight: 600, color: C.primary }}>
          +26 more
        </motion.span>
      </div>
      <div style={{ fontSize: 11, color: C.muted, margin: '12px 0 6px' }}>Exclude any of these</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {EXCLUDED.map((word, n) => (
          <motion.span key={word} {...pop(KEYWORDS.length + 1 + n)} style={{ display: 'inline-flex' }}>
            <KeywordChip tone="out">{word}</KeywordChip>
          </motion.span>
        ))}
        <motion.span
          {...pop(KEYWORDS.length + 1 + EXCLUDED.length)}
          style={{ ...row, fontSize: 11, fontWeight: 600, color: C.primary }}
        >
          +6 more
        </motion.span>
      </div>
      <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${C.lineSoft}`, fontSize: 12, color: C.muted }}>
        38 keywords and 9 exclusions, guessed and kept up by hand
      </div>
    </Panel>
  );
}

function StepBlock({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      style={{ padding: 14, borderRadius: 10, border: `1px solid ${C.lineSoft}`, background: C.surface }}
    >
      <div style={{ ...row, gap: 8, marginBottom: 9 }}>
        <span
          style={{
            ...row,
            justifyContent: 'center',
            width: 20,
            height: 20,
            borderRadius: 99,
            background: C.primary,
            color: '#ffffff',
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {n}
        </span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{title}</span>
      </div>
      {children}
    </motion.div>
  );
}

function ScopeChip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span
      style={{
        ...row,
        gap: 6,
        padding: '5px 10px',
        borderRadius: 7,
        fontSize: 12,
        background: '#ffffff',
        border: `1px solid ${C.line}`,
      }}
    >
      {icon}
      {children}
    </span>
  );
}

function TwoStepScreen({ frame }: { frame: DefineFrame }) {
  return (
    <Panel>
      <Header icon={<Tag size={14} />} title="Acme womenswear" kind="2 steps" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 190 }}>
        {frame.shown >= 1 && (
          <StepBlock n={1} title="Where to look">
            <div style={{ ...row, gap: 6 }}>
              <ScopeChip icon={<Building2 size={13} />}>Acme Inc.</ScopeChip>
              <ScopeChip icon={<Newspaper size={13} />}>All sources</ScopeChip>
            </div>
          </StepBlock>
        )}
        {frame.shown >= 2 && (
          <StepBlock n={2} title="What it means">
            <div
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: `1px solid ${C.line}`,
                background: '#ffffff',
                fontSize: 13,
                lineHeight: '19px',
              }}
            >
              Coverage of Acme&rsquo;s women&rsquo;s clothing, shoes and accessories.
            </div>
          </StepBlock>
        )}
      </div>
    </Panel>
  );
}

export function DefineDemo({ className }: { className?: string }) {
  return (
    <Stage
      initial={DEFINE_INITIAL}
      steps={DEFINE_STEPS}
      className={className}
      label="A keyword search called Womenswear, with 38 keywords and 9 exclusions, is replaced by two steps: where to look, set to Acme Inc. across all sources, and what it means, one sentence in plain language."
    >
      {(frame, reduced) => (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={frame.phase} {...fade(reduced)}>
            {frame.phase === 'keywords' ? <KeywordScreen reduced={reduced} /> : <TwoStepScreen frame={frame} />}
          </motion.div>
        </AnimatePresence>
      )}
    </Stage>
  );
}

// ── 02 Instruct: one sentence in, real articles with reasons out ─────────────

const SENTENCE = 'Coverage of Acme’s women’s clothing, shoes and accessories.';

const ARTICLES = [
  { title: 'Acme’s autumn dresses, reviewed', why: 'Reviews Acme’s women’s clothing', tag: true },
  { title: 'The heels everyone is buying at Acme', why: 'About Acme’s women’s shoes', tag: true },
  { title: 'Acme food hall opens in Leeds', why: 'About food, not womenswear', tag: false },
];

interface InstructFrame extends BaseFrame {
  phase: 'empty' | 'typing' | 'loading' | 'results';
}

const INSTRUCT_INITIAL: InstructFrame = { phase: 'empty', cursor: 'rest', hover: null, pressed: null };
const INSTRUCT_STEPS: Step<InstructFrame>[] = [
  { wait: 0, set: {} },
  { wait: 700, set: { phase: 'typing' } },
  { wait: 2500, set: { cursor: 'preview', hover: 'preview' } },
  { wait: 900, set: { pressed: 'preview' } },
  { wait: 200, set: { phase: 'loading', pressed: null, hover: null, cursor: 'rest' } },
  { wait: 1500, set: { phase: 'results' } },
];

function Typed({ text, run }: { text: string; run: boolean }) {
  const [n, setN] = useState(run ? 0 : text.length);
  useEffect(() => {
    if (!run) return setN(text.length);
    setN(0);
    const id = window.setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), 32);
    return () => window.clearInterval(id);
  }, [run, text]);
  return (
    <>
      {text.slice(0, n)}
      {run && n < text.length && (
        <span style={{ display: 'inline-block', width: 1, height: 14, marginLeft: 1, verticalAlign: -2, background: C.ink }} />
      )}
    </>
  );
}

function Verdict({ tag }: { tag: boolean }) {
  return (
    <span
      style={{
        ...row,
        gap: 4,
        flexShrink: 0,
        padding: '2px 8px',
        borderRadius: 99,
        fontSize: 11,
        fontWeight: 600,
        background: tag ? C.okBg : C.tile,
        border: `1px solid ${tag ? C.okLine : C.lineSoft}`,
        color: tag ? C.okText : C.muted,
      }}
    >
      {tag ? <Check size={11} strokeWidth={3} /> : <Ban size={11} />}
      {tag ? 'Tagged' : 'Not tagged'}
    </span>
  );
}

function InstructScreen({ frame, reduced }: { frame: InstructFrame; reduced: boolean }) {
  const empty = frame.phase === 'empty';
  const loading = frame.phase === 'loading';
  const results = frame.phase === 'results';
  return (
    <Panel>
      <Header icon={<Tag size={14} />} title="Acme womenswear" kind="AI tag" />
      <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>Describe what you want tagged</div>
      <div
        style={{
          minHeight: 20,
          padding: '9px 12px',
          borderRadius: 8,
          border: `1px solid ${results || loading ? C.line : C.primary}`,
          fontSize: 13,
          lineHeight: '19px',
          color: empty ? C.subtle : C.ink,
        }}
      >
        {empty ? 'In one sentence…' : <Typed text={SENTENCE} run={frame.phase === 'typing' && !reduced} />}
      </div>

      {results ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>What this would tag, and why</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {ARTICLES.map((article, n) => (
              <motion.div
                key={article.title}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: reduced ? 0 : 0.18 * n, duration: 0.3 }}
                style={{
                  ...row,
                  gap: 10,
                  padding: '7px 10px',
                  borderRadius: 8,
                  border: `1px solid ${C.lineSoft}`,
                  background: C.surface,
                }}
              >
                <span style={{ flexGrow: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 12, fontWeight: 600 }}>{article.title}</span>
                  <span style={{ display: 'block', fontSize: 11, color: C.muted }}>{article.why}</span>
                </span>
                <Verdict tag={article.tag} />
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ ...row, justifyContent: 'flex-end', marginTop: 12 }}>
          <Button name="preview" frame={frame} busy={loading}>
            {loading ? (
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
                style={{ display: 'inline-flex' }}
              >
                <Loader2 size={13} />
              </motion.span>
            ) : (
              <Sparkles size={13} />
            )}
            {loading ? 'Reading real articles' : 'Preview'}
          </Button>
        </div>
      )}
    </Panel>
  );
}

export function InstructDemo({ className }: { className?: string }) {
  return (
    <Stage
      initial={INSTRUCT_INITIAL}
      steps={INSTRUCT_STEPS}
      className={className}
      label="An AI tag called Acme womenswear is described in one sentence. Preview shows three real articles: two tagged and one not tagged, each with a short reason."
    >
      {(frame, reduced) => <InstructScreen frame={frame} reduced={reduced} />}
    </Stage>
  );
}

// ── 04 Process: the cost before committing, then honest progress ─────────────

const RANGES = [
  { id: 'r7', label: '7 days', share: 4 },
  { id: 'r30', label: '30 days', share: 14 },
  { id: 'r90', label: '90 days', share: 38 },
] as const;
type RangeId = (typeof RANGES)[number]['id'];

const TOTAL = 1240;

interface ProcessFrame extends BaseFrame {
  phase: 'choose' | 'running' | 'done';
  range: RangeId;
}

const PROCESS_INITIAL: ProcessFrame = { phase: 'choose', range: 'r7', cursor: 'rest', hover: null, pressed: null };

const pick = (id: RangeId, wait: number): Step<ProcessFrame>[] => [
  { wait, set: { cursor: id, hover: id } },
  { wait: 850, set: { pressed: id, range: id } },
  { wait: 250, set: { pressed: null, hover: null } },
];

const PROCESS_STEPS: Step<ProcessFrame>[] = [
  { wait: 0, set: {} },
  ...pick('r90', 900),
  ...pick('r30', 1100),
  { wait: 1000, set: { cursor: 'start', hover: 'start' } },
  { wait: 850, set: { pressed: 'start' } },
  { wait: 200, set: { phase: 'running', pressed: null, hover: null, cursor: 'rest' } },
  { wait: 2600, set: { phase: 'done' } },
];

function Counter({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(run ? 0 : to);
  useEffect(() => {
    if (!run) return setN(to);
    const started = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min((now - started) / 2400, 1);
      setN(Math.round(to * t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{n.toLocaleString('en-GB')}</span>;
}

function Bar({ share, tone = 'primary', slow }: { share: number; tone?: 'primary' | 'ok'; slow?: boolean }) {
  return (
    <span style={{ display: 'block', height: 6, borderRadius: 99, background: 'rgba(125,145,205,0.22)', overflow: 'hidden' }}>
      <span
        style={{
          display: 'block',
          height: '100%',
          width: `${share}%`,
          borderRadius: 99,
          background: tone === 'ok' ? C.okStrong : C.primary,
          transition: `width ${slow ? 2400 : 450}ms ${slow ? 'linear' : 'ease-out'}`,
        }}
      />
    </span>
  );
}

function ChooseScreen({ frame }: { frame: ProcessFrame }) {
  const range = RANGES.find((r) => r.id === frame.range)!;
  return (
    <Panel>
      <Header icon={<History size={14} />} title="Add past coverage" kind="Acme womenswear" />
      <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>How far back?</div>
      <div style={{ ...row, gap: 3, padding: 3, borderRadius: 9, background: C.tile, width: 'fit-content' }}>
        {RANGES.map((r) => {
          const on = frame.range === r.id;
          const hot = frame.hover === r.id;
          return (
            <span
              key={r.id}
              data-demo={r.id}
              style={{
                padding: '5px 14px',
                borderRadius: 7,
                fontSize: 12,
                fontWeight: 500,
                background: on ? '#ffffff' : 'transparent',
                color: on ? C.ink : C.muted,
                boxShadow: on ? '0 1px 3px rgba(37,40,54,0.18)' : hot ? `inset 0 0 0 1px ${C.primary}` : 'none',
                transform: frame.pressed === r.id ? 'scale(0.94)' : 'none',
                transition: 'background 200ms, transform 120ms',
              }}
            >
              {r.label}
            </span>
          );
        })}
      </div>

      <div style={{ marginTop: 14, padding: 12, borderRadius: 10, background: TINT, border: `1px solid ${TINT_LINE}` }}>
        <div style={{ ...row, justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>What this will use</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.primaryHover, fontVariantNumeric: 'tabular-nums' }}>
            {range.share}% of this month&rsquo;s allowance
          </span>
        </div>
        <Bar share={range.share} />
        <div style={{ marginTop: 7, fontSize: 11, color: C.muted }}>Shown before you start. Nothing is used yet.</div>
      </div>

      <div style={{ ...row, justifyContent: 'flex-end', marginTop: 12 }}>
        <Button name="start" frame={frame}>
          Start
        </Button>
      </div>
    </Panel>
  );
}

function ProgressScreen({ frame, reduced }: { frame: ProcessFrame; reduced: boolean }) {
  const done = frame.phase === 'done';
  // The bar starts empty and fills once the screen has mounted.
  const [filled, setFilled] = useState(reduced);
  useEffect(() => {
    const id = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <Panel>
      <Header icon={<History size={14} />} title="Add past coverage" kind="Acme womenswear" />
      <div style={{ padding: 14, borderRadius: 10, background: C.surface, border: `1px solid ${C.lineSoft}` }}>
        <div style={{ ...row, gap: 8, marginBottom: 10 }}>
          {done ? (
            <span
              style={{ ...row, justifyContent: 'center', width: 16, height: 16, borderRadius: 99, background: C.okStrong, color: '#ffffff' }}
            >
              <Check size={11} strokeWidth={3} />
            </span>
          ) : (
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
              style={{ display: 'inline-flex', color: C.primary }}
            >
              <Loader2 size={16} />
            </motion.span>
          )}
          <span style={{ fontSize: 13, fontWeight: 600 }}>{done ? 'Past 30 days tagged' : 'Tagging the past 30 days'}</span>
        </div>
        <Bar share={filled ? 100 : 0} tone={done ? 'ok' : 'primary'} slow={!reduced} />
        <div style={{ marginTop: 9, fontSize: 12, color: C.muted }}>
          <Counter to={TOTAL} run={!reduced} /> of {TOTAL.toLocaleString('en-GB')} articles checked
        </div>
      </div>
      <div style={{ marginTop: 10, fontSize: 11, color: C.muted }}>
        {done ? 'New articles are tagged as they arrive.' : 'You can leave this page. Results fill in as they are ready.'}
      </div>
    </Panel>
  );
}

export function ProcessDemo({ className }: { className?: string }) {
  return (
    <Stage
      initial={PROCESS_INITIAL}
      steps={PROCESS_STEPS}
      className={className}
      label="Adding past coverage to a tag. Choosing 90 days, then 30 days, updates what it will use: 38 percent, then 14 percent of this month's allowance, shown before starting. After Start, a count of articles checked climbs to 1,240 of 1,240."
    >
      {(frame, reduced) => {
        const screen = frame.phase === 'choose' ? 'choose' : 'progress';
        return (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={screen} {...fade(reduced)}>
              {screen === 'choose' ? <ChooseScreen frame={frame} /> : <ProgressScreen frame={frame} reduced={reduced} />}
            </motion.div>
          </AnimatePresence>
        );
      }}
    </Stage>
  );
}
