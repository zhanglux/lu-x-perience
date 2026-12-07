'use client';

// Chapter 04's lead: a short prototype of how cost follows the user through an
// advanced search. It recreates the product's own screens (from the Figma
// designs and the historical-data design), so it keeps the product's palette:
// this file is on the showcase list in scripts/check-tokens.mjs.
//
// Four moments, played in order by a cursor: the cost step at setup, the first
// run over past coverage, setup complete, and a request for older coverage
// where the estimate updates on every pick. Pricing is unreleased, so credit and
// quota figures are placeholders; the days, stories and the quota bar still move.
// Behind the bar: 220 stories a day × 2 AI tags, against a mock monthly quota.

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
import { Button } from 'react-aria-components';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gauge,
  History,
  Info,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Plus,
  Tag,
  X,
} from 'lucide-react';
import { ToggleGroup } from '../ToggleGroup';

// ── The product's look ───────────────────────────────────────────────────────

export const C = {
  ink: '#252836',
  muted: '#50556d',
  subtle: '#676c87',
  line: 'rgba(125,145,205,0.40)',
  lineSoft: 'rgba(125,145,205,0.22)',
  surface: '#f7f8fa',
  tile: '#eef0f8',
  primary: '#4f34d9',
  primaryHover: '#3b25a8',
  primarySoft: '#e5e0ff',
  primaryLine: '#bdafff',
  okBg: '#e8f9f5',
  okLine: '#a4e7d4',
  okText: '#2a5d47',
  okStrong: '#1f7a55',
  used: '#80859e',
  scrim: 'rgba(37,40,54,0.45)',
  tooltip: '#252836',
};
export const FONT = "Inter, 'Helvetica Neue', Arial, system-ui, sans-serif";

/** The stage is drawn at this size and scaled to fit its column. */
const W = 720;
const H = 600;

// ── The numbers ──────────────────────────────────────────────────────────────

const STORIES_A_DAY = 220;
const TAGS = 2;
const PER_DAY = STORIES_A_DAY * TAGS; // units for the quota bar only, never shown
const QUOTA = 100_000;
const LEFT_AFTER_SEARCH = 52_600;
const SETUP_DAYS = 7;
/** Coverage starts on 23 Nov 2026: the search was set up on 30 Nov over the last 7 days. */
const COVERED_FROM = 23;

type Pick = { m: 10 | 11; d: number };

const daysAdded = (p: Pick) => (p.m === 11 ? COVERED_FROM - p.d : 31 - p.d + 1 + (COVERED_FROM - 1));
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');

function estimate(p: Pick) {
  const days = daysAdded(p);
  const credits = days * PER_DAY;
  return {
    days,
    credits,
    stories: `~${((days * STORIES_A_DAY) / 1000).toFixed(1)}k`,
    from: p.m === 10 ? `${p.d} Oct` : `${p.d} Nov`,
  };
}

// ── The script ───────────────────────────────────────────────────────────────

type Scene = 'setup' | 'processing' | 'complete' | 'backfill';

interface Frame {
  scene: Scene;
  /** What the cursor points at: a data-demo name, or a resting spot. */
  cursor: string;
  hover: string | null;
  pressed: string | null;
  toast: boolean;
  start: Pick | null;
  calculating: boolean;
}

const INITIAL: Frame = {
  scene: 'setup',
  cursor: 'rest',
  hover: null,
  pressed: null,
  toast: false,
  start: null,
  calculating: false,
};

const pickDay = (m: 10 | 11, d: number, wait: number) => {
  const name = `day-${m}-${d}`;
  return [
    { wait, set: { cursor: name, hover: name } },
    { wait: 950, set: { pressed: name, start: { m, d }, calculating: true } },
    { wait: 550, set: { pressed: null, calculating: false } },
  ];
};

/** Each step waits, then changes the frame. The frame at step i is every change up to i. */
const STEPS: { wait: number; set: Partial<Frame> }[] = [
  { wait: 700, set: {} },
  { wait: 900, set: { cursor: 'budget', hover: 'budget' } },
  { wait: 2600, set: { cursor: 'run', hover: 'run' } },
  { wait: 900, set: { pressed: 'run' } },
  { wait: 250, set: { scene: 'processing', cursor: 'rest-low', hover: null, pressed: null } },
  { wait: 3300, set: { scene: 'complete', toast: true } },
  { wait: 1300, set: { cursor: 'history', hover: 'history' } },
  { wait: 1700, set: { pressed: 'history' } },
  { wait: 250, set: { scene: 'backfill', toast: false, hover: null, pressed: null } },
  ...pickDay(11, 9, 900),
  ...pickDay(11, 1, 1500),
  ...pickDay(10, 1, 1500),
  { wait: 1500, set: { cursor: 'review', hover: 'review' } },
  { wait: 3200, set: {} },
];

const frameAt = (i: number) =>
  STEPS.slice(0, i + 1).reduce<Frame>((f, s) => ({ ...f, ...s.set }), INITIAL);

/** Where each chapter of the demo settles, for the scene buttons. */
const SCENES: { id: Scene; label: string; at: number }[] = [
  { id: 'setup', label: 'Setup', at: 2 },
  { id: 'processing', label: 'Processing', at: 4 },
  { id: 'complete', label: 'Ready', at: 6 },
  { id: 'backfill', label: 'History', at: STEPS.length - 2 },
];
const sceneStart = (s: Scene) => STEPS.findIndex((_, i) => frameAt(i).scene === s);

const REST: Record<string, { x: number; y: number }> = {
  rest: { x: 610, y: 470 },
  'rest-low': { x: 560, y: 420 },
};

// ── Hooks ────────────────────────────────────────────────────────────────────

export function useReducedMotion() {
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

// ── Small parts ──────────────────────────────────────────────────────────────

const row: CSSProperties = { display: 'flex', alignItems: 'center' };

function Chip({ children, tone = 'plain', style }: { children: ReactNode; tone?: 'plain' | 'ok' | 'busy'; style?: CSSProperties }) {
  const tones = {
    plain: { background: C.tile, border: `1px solid ${C.line}`, color: C.ink },
    ok: { background: C.okBg, border: `1px solid ${C.okLine}`, color: C.okText },
    busy: { background: C.primarySoft, border: `1px solid ${C.primaryLine}`, color: C.primaryHover },
  };
  return (
    <span
      style={{
        ...row,
        gap: 5,
        padding: '2px 10px',
        borderRadius: 999,
        fontSize: 12,
        lineHeight: '18px',
        fontWeight: 500,
        whiteSpace: 'nowrap',
        ...tones[tone],
        ...style,
      }}
    >
      {children}
    </span>
  );
}

function IconTile({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        ...row,
        justifyContent: 'center',
        width: 34,
        height: 34,
        borderRadius: 8,
        background: C.tile,
        color: C.ink,
        flexShrink: 0,
      }}
    >
      {children}
    </span>
  );
}

function Fold({ open }: { open?: boolean }) {
  return (
    <span
      style={{
        ...row,
        justifyContent: 'center',
        width: 30,
        height: 30,
        borderRadius: 8,
        background: C.primarySoft,
        color: C.ink,
      }}
    >
      {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
    </span>
  );
}

function PrimaryButton({ name, frame, children }: { name: string; frame: Frame; children: ReactNode }) {
  const hot = frame.hover === name;
  return (
    <span
      data-demo={name}
      style={{
        ...row,
        gap: 8,
        height: 38,
        padding: '0 16px',
        borderRadius: 8,
        background: hot ? C.primaryHover : C.primary,
        color: '#ffffff',
        fontSize: 14,
        fontWeight: 500,
        transition: 'background 160ms, transform 120ms',
        transform: frame.pressed === name ? 'scale(0.96)' : 'none',
        boxShadow: hot ? `0 0 0 3px ${C.primarySoft}` : 'none',
      }}
    >
      {children}
    </span>
  );
}

function Tooltip({ show, children, style }: { show: boolean; children: ReactNode; style?: CSSProperties }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          style={{
            position: 'absolute',
            zIndex: 5,
            width: 230,
            padding: '8px 10px',
            borderRadius: 8,
            background: C.tooltip,
            color: '#ffffff',
            fontSize: 12,
            lineHeight: '17px',
            boxShadow: '0 8px 20px -6px rgba(37,40,54,0.35)',
            ...style,
          }}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// ── Screen 1: the cost step at setup ─────────────────────────────────────────

function StepCard({ icon, title, step, open, children }: { icon: ReactNode; title: ReactNode; step: string; open?: boolean; children: ReactNode }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, padding: '14px 16px', background: '#ffffff' }}>
      <div style={{ ...row, gap: 12 }}>
        <IconTile>{icon}</IconTile>
        <span style={{ flexGrow: 1, fontSize: 16, fontWeight: 600 }}>{title}</span>
        <span style={{ fontSize: 13, color: C.subtle }}>{step}</span>
        <Fold open={open} />
      </div>
      <div style={{ marginTop: 10 }}>{children}</div>
    </div>
  );
}

function SetupScreen({ frame }: { frame: Frame }) {
  const line = { ...row, justifyContent: 'space-between', gap: 16, fontSize: 13, lineHeight: '20px' };
  return (
    <div style={{ padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 12, height: '100%', boxSizing: 'border-box' }}>
      <div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' }}>Key message analysis</div>
        <div style={{ marginTop: 2, fontSize: 13, color: C.muted }}>
          Track a set of messages for one company and see which ones pull through, where, and how often.
        </div>
      </div>

      <StepCard icon={<Pencil size={16} />} title="Q3 product launch" step="Step 1">
        <span style={{ ...row, gap: 8, fontSize: 13 }}>
          <Chip>
            <Building2 size={13} /> Acme Inc.
          </Chip>
          across all sources
        </span>
      </StepCard>

      <StepCard
        icon={<Tag size={16} />}
        title={
          <span style={{ ...row, gap: 6 }}>
            AI Tags <Info size={15} color={C.subtle} />
          </span>
        }
        step="Step 2"
      >
        <span style={{ fontSize: 13 }}>2 AI tags: Acme menswear, Acme womenswear</span>
      </StepCard>

      <StepCard icon={<Gauge size={16} />} title="Estimate cost" step="Step 3" open>
        <div style={{ ...row, gap: 10, position: 'relative' }}>
          <span style={{ fontSize: 14 }}>What this search will use</span>
          <span data-demo="budget" style={{ display: 'inline-flex' }}>
            <Chip
              tone="ok"
              style={{
                transition: 'box-shadow 200ms',
                boxShadow: frame.hover === 'budget' ? `0 0 0 3px ${C.okBg}, 0 0 0 4px ${C.okLine}` : 'none',
              }}
            >
              <Check size={13} /> Fits your budgets
            </Chip>
          </span>
          <Tooltip show={frame.hover === 'budget'} style={{ left: 200, top: 30, width: 250 }}>
            Both fit: what the search uses every month, and its one-off setup over the last 7 days.
          </Tooltip>
        </div>
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={line}>
            <span>
              <b style={{ fontWeight: 600, marginRight: 14 }}>Every month</b>
              <span style={{ color: C.muted }}>220 stories/day × 2 key messages × 30 days</span>
            </span>
            <b style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>~ [MONTHLY] credits</b>
          </div>
          <div style={{ ...line, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>
            <span style={{ color: C.muted }}>From your monthly quota, which resets on 1 Dec</span>
            <span style={{ color: C.okStrong, whiteSpace: 'nowrap' }}>[LEFT] of [QUOTA] left after this search</span>
          </div>
          <div style={{ ...line, marginTop: 4 }}>
            <span>
              <b style={{ fontWeight: 600, marginRight: 14 }}>Initial setup</b>
              <span style={{ color: C.muted }}>the last 7 days</span>
            </span>
            <b style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>[SETUP] credits</b>
          </div>
          <div style={line}>
            <span style={{ color: C.muted }}>From your setup allowance, which resets on 1 Dec</span>
            <span style={{ color: C.okStrong, whiteSpace: 'nowrap' }}>[LEFT] of [ALLOWANCE] left after setup</span>
          </div>
        </div>
      </StepCard>

      <div style={{ ...row, justifyContent: 'space-between', marginTop: 'auto' }}>
        <span
          style={{
            ...row,
            gap: 8,
            height: 38,
            padding: '0 14px',
            borderRadius: 8,
            border: `1px solid ${C.line}`,
            fontSize: 14,
          }}
        >
          <ArrowLeft size={16} /> Back
        </span>
        <PrimaryButton name="run" frame={frame}>
          Run analysis <ArrowRight size={16} />
        </PrimaryButton>
      </div>
    </div>
  );
}

// ── Screens 2 and 3: the search, processing then ready ───────────────────────

function Section({ title, children, last }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ padding: '14px 0', borderBottom: last ? 'none' : `1px solid ${C.lineSoft}` }}>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
        <ChevronUp size={16} color={C.ink} />
      </div>
      <div style={{ marginTop: 10 }}>{children}</div>
    </div>
  );
}

function GhostButton({ name, frame, disabled, children }: { name?: string; frame?: Frame; disabled?: boolean; children: ReactNode }) {
  const hot = !!name && frame?.hover === name;
  return (
    <span
      data-demo={name}
      style={{
        ...row,
        gap: 8,
        height: 34,
        padding: '0 12px',
        borderRadius: 8,
        border: `1px solid ${hot ? C.primary : C.line}`,
        background: hot ? C.primarySoft : '#ffffff',
        color: disabled ? C.subtle : hot ? C.primaryHover : C.ink,
        opacity: disabled ? 0.6 : 1,
        fontSize: 13,
        fontWeight: 500,
        width: 'fit-content',
        transition: 'background 160ms, border-color 160ms, color 160ms, transform 120ms',
        transform: name && frame?.pressed === name ? 'scale(0.96)' : 'none',
      }}
    >
      {children}
    </span>
  );
}

function Count({ reduced }: { reduced: boolean }) {
  const total = STORIES_A_DAY * SETUP_DAYS; // 1,540
  const [n, setN] = useState(reduced ? total : 0);
  useEffect(() => {
    if (reduced) return setN(total);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 3000);
      setN(Math.round(total * (1 - Math.pow(1 - t, 2))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, total]);
  return <>{fmt(n)}</>;
}

function SearchScreen({ frame, reduced }: { frame: Frame; reduced: boolean }) {
  const busy = frame.scene === 'processing';
  return (
    <div style={{ padding: '24px 30px 0', height: '100%', boxSizing: 'border-box' }}>
      <div style={{ ...row, gap: 12 }}>
        <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.01em' }}>Q3 product launch</span>
        {busy ? (
          <Chip tone="busy">
            <motion.span
              animate={reduced ? undefined : { opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{ width: 7, height: 7, borderRadius: 99, background: C.primary }}
            />
            Processing
          </Chip>
        ) : (
          <Chip tone="ok">Up to date</Chip>
        )}
        <span
          style={{
            marginLeft: 'auto',
            ...row,
            justifyContent: 'center',
            width: 34,
            height: 34,
            borderRadius: 8,
            border: `1px solid ${C.line}`,
          }}
        >
          <MoreHorizontal size={16} />
        </span>
      </div>
      <div style={{ marginTop: 4, fontSize: 13, color: C.muted }}>
        Created today <span style={{ margin: '0 6px', color: C.line }}>•</span>
        {busy ? 'Processing the last 7 days' : 'Last updated today at 9:12am (UTC)'}
      </div>

      <div style={{ marginTop: 6 }}>
        <Section title="Advanced Search query">
          <div style={{ ...row, gap: 8, fontSize: 13 }}>
            <Chip>
              <Building2 size={13} /> Acme Inc.
            </Chip>
            <span style={{ color: C.muted }}>across all sources</span>
          </div>
        </Section>

        <Section title="Coverage">
          {busy ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 13 }}>
                <b style={{ fontWeight: 600, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>
                  <Count reduced={reduced} />
                </b>{' '}
                <span style={{ color: C.muted }}>stories tagged so far, 23 to 30 Nov 2026</span>
              </span>
              <span style={{ position: 'relative', height: 4, width: 240, borderRadius: 99, background: C.lineSoft, overflow: 'hidden' }}>
                {!reduced && (
                  <motion.span
                    animate={{ x: [-90, 240] }}
                    transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', top: 0, bottom: 0, width: 90, borderRadius: 99, background: C.primary }}
                  />
                )}
              </span>
              <span style={{ fontSize: 12, color: C.muted }}>
                You don&rsquo;t need to wait here. Coverage appears as it&rsquo;s tagged.
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, position: 'relative' }}>
              <span style={{ fontSize: 13 }}>
                <span style={{ color: C.muted }}>Covered:</span> 23 Nov to 30 Nov 2026
              </span>
              <span style={{ fontSize: 13 }}>
                <span style={{ color: C.muted }}>Earliest available:</span> 30 Nov 2025
              </span>
              <span style={{ marginTop: 4 }}>
                <GhostButton name="history" frame={frame}>
                  <History size={15} /> Request historical data
                </GhostButton>
              </span>
              <Tooltip show={frame.hover === 'history'} style={{ left: 210, top: 52 }}>
                Add older coverage. You&rsquo;ll see what it costs before anything is processed.
              </Tooltip>
            </div>
          )}
        </Section>

        <Section title="AI Tags" last>
          <div style={{ fontSize: 13, color: C.muted, marginTop: -4, marginBottom: 8 }}>You can add up to 10 AI Tags</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Acme Menswear', 'Acme Womenswear'].map((name) => (
              <div
                key={name}
                style={{
                  ...row,
                  gap: 8,
                  padding: '9px 14px',
                  border: `1px solid ${C.line}`,
                  borderRadius: 10,
                  fontSize: 14,
                }}
              >
                <ChevronRight size={15} />
                <span style={{ flexGrow: 1 }}>{name}</span>
                {busy ? <Chip tone="busy">Processing</Chip> : <Chip tone="ok">Live</Chip>}
              </div>
            ))}
            <GhostButton disabled={busy}>
              <Plus size={15} /> Add AI Tag
            </GhostButton>
          </div>
        </Section>
      </div>
    </div>
  );
}

function Toast() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{
        position: 'absolute',
        top: 18,
        right: 18,
        zIndex: 6,
        width: 300,
        display: 'flex',
        gap: 10,
        padding: '12px 14px',
        borderRadius: 12,
        background: '#ffffff',
        border: `1px solid ${C.okLine}`,
        boxShadow: '0 12px 28px -10px rgba(37,40,54,0.30)',
      }}
    >
      <span
        style={{
          ...row,
          justifyContent: 'center',
          width: 24,
          height: 24,
          borderRadius: 99,
          background: C.okBg,
          color: C.okStrong,
          flexShrink: 0,
        }}
      >
        <Check size={14} />
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 13, lineHeight: '18px' }}>
        <b style={{ fontWeight: 600 }}>Q3 product launch is ready</b>
        <span style={{ color: C.muted }}>
          The last 7 days are tagged, within the estimate. New coverage keeps flowing in.
        </span>
      </span>
      <X size={14} color={C.subtle} style={{ flexShrink: 0 }} />
    </motion.div>
  );
}

// ── Screen 4: request older coverage, with the cost on every pick ────────────

function Month({ m, frame }: { m: 10 | 11; frame: Frame }) {
  const first = m === 10 ? 3 : 6; // Monday-first: 1 Oct 2026 is a Thursday, 1 Nov a Sunday
  const days = m === 10 ? 31 : 30;
  const start = frame.start;
  const inRange = (d: number) => {
    if (m === 11 && d >= COVERED_FROM) return false;
    if (!start) return false;
    if (start.m === m) return d >= start.d;
    return start.m < m;
  };
  return (
    <div style={{ width: 266 }}>
      <div style={{ ...row, justifyContent: 'space-between', height: 30 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{m === 10 ? 'October 2026' : 'November 2026'}</span>
        {m === 11 && (
          <span style={{ ...row, gap: 10, color: C.ink }}>
            <ChevronLeft size={16} />
            <ChevronRight size={16} color={C.line} />
          </span>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, marginTop: 4 }}>
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => (
          <span key={w} style={{ height: 22, fontSize: 11, color: C.subtle, textAlign: 'center', lineHeight: '22px' }}>
            {w}
          </span>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const d = i + 1;
          const name = `day-${m}-${d}`;
          const covered = m === 11 && d >= COVERED_FROM;
          const isStart = !!start && start.m === m && start.d === d;
          const picked = inRange(d);
          const hot = frame.hover === name;
          return (
            <span
              key={d}
              data-demo={name}
              style={{
                height: 32,
                borderRadius: 7,
                ...row,
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 500,
                fontVariantNumeric: 'tabular-nums',
                transition: 'background 220ms, color 220ms, transform 120ms',
                transform: frame.pressed === name ? 'scale(0.9)' : 'none',
                background: isStart ? C.primary : picked ? C.primarySoft : covered ? C.okBg : hot ? C.tile : 'transparent',
                color: isStart ? '#ffffff' : picked ? C.primaryHover : covered ? C.okText : C.muted,
                boxShadow: hot && !isStart ? `inset 0 0 0 1px ${C.primary}` : 'none',
              }}
            >
              {d}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Skeleton({ w, h }: { w: number; h: number }) {
  return <span style={{ display: 'block', width: w, height: h, borderRadius: 4, background: C.lineSoft }} />;
}

function Estimate({ frame, reduced }: { frame: Frame; reduced: boolean }) {
  const e = frame.start ? estimate(frame.start) : null;
  const usedPct = ((QUOTA - LEFT_AFTER_SEARCH) / QUOTA) * 100;
  const reqPct = e ? (e.credits / QUOTA) * 100 : 0;

  let body: ReactNode;
  if (!e) {
    body = <span style={{ fontSize: 14, color: C.muted }}>Pick a start date to see what it costs.</span>;
  } else if (frame.calculating) {
    body = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontSize: 13, color: C.muted }}>Estimating credits for {e.days} more days…</span>
        <Skeleton w={200} h={14} />
        <Skeleton w={300} h={9} />
      </div>
    );
  } else {
    body = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div style={{ ...row, gap: 8, alignItems: 'baseline' }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>About [N] credits</span>
          <span style={{ fontSize: 12, color: C.muted }}>likely [LOW] to [HIGH]</span>
        </div>
        <span style={{ fontSize: 12, color: C.muted }}>
          {e.days} days • {e.stories} stories • {TAGS} AI tags • then [DAILY] credits a day, as now
        </span>
        <div style={{ ...row, gap: 8 }}>
          <span style={{ width: 150, height: 6, borderRadius: 99, background: C.lineSoft, overflow: 'hidden', display: 'flex' }}>
            <span style={{ width: `${usedPct}%`, background: C.used }} />
            <span style={{ width: `${reqPct}%`, background: C.primary, transition: reduced ? 'none' : 'width 450ms ease-out' }} />
          </span>
          <span style={{ fontSize: 12, color: C.okStrong }}>[LEFT] of [QUOTA] left this month</span>
        </div>
      </div>
    );
  }

  const ready = !!e && !frame.calculating;
  return (
    <div style={{ borderTop: `1px solid ${C.line}`, padding: '14px 22px', ...row, gap: 18, minHeight: 96, boxSizing: 'border-box' }}>
      <div style={{ flexGrow: 1, minWidth: 0 }}>{body}</div>
      <span
        data-demo="review"
        style={{
          ...row,
          flexShrink: 0,
          height: 38,
          padding: '0 16px',
          borderRadius: 8,
          fontSize: 14,
          fontWeight: 500,
          background: ready ? (frame.hover === 'review' ? C.primaryHover : C.primary) : '#e9eaf2',
          color: ready ? '#ffffff' : C.subtle,
          boxShadow: ready && frame.hover === 'review' ? `0 0 0 3px ${C.primarySoft}` : 'none',
          transition: 'background 200ms, color 200ms',
        }}
      >
        Review request
      </span>
    </div>
  );
}

function BackfillModal({ frame, reduced }: { frame: Frame; reduced: boolean }) {
  const e = frame.start ? estimate(frame.start) : null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 7,
        background: C.scrim,
        ...row,
        justifyContent: 'center',
      }}
    >
      <motion.div
        initial={reduced ? false : { y: 16 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        style={{
          width: 640,
          background: '#ffffff',
          borderRadius: 16,
          boxShadow: '0 16px 40px -12px rgba(37,40,54,0.35)',
          overflow: 'hidden',
        }}
      >
        <div style={{ ...row, gap: 12, padding: '14px 22px', borderBottom: `1px solid ${C.line}` }}>
          <span style={{ flexGrow: 1, fontSize: 16, fontWeight: 600 }}>Current coverage: from 23 Nov 2026</span>
          <Chip tone="ok">
            <Check size={13} /> Up to date
          </Chip>
          <span
            style={{
              ...row,
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 8,
              border: `1px solid ${C.line}`,
            }}
          >
            <X size={15} />
          </span>
        </div>
        <div style={{ ...row, alignItems: 'flex-start', gap: 44, padding: '16px 22px 10px' }}>
          <Month m={10} frame={frame} />
          <Month m={11} frame={frame} />
        </div>
        <div style={{ ...row, gap: 16, padding: '0 22px 14px', fontSize: 12, color: C.muted }}>
          <span style={{ ...row, gap: 6 }}>
            <span style={{ width: 11, height: 11, borderRadius: 3, background: C.primarySoft, border: `1px solid ${C.primaryLine}` }} />
            {e ? `New coverage: ${e.from} to 22 Nov 2026 (${e.days} days)` : 'New coverage: pick a start date'}
          </span>
          <span style={{ ...row, gap: 6 }}>
            <span style={{ width: 11, height: 11, borderRadius: 3, background: C.okBg, border: `1px solid ${C.okLine}` }} />
            Already covered
          </span>
        </div>
        <Estimate frame={frame} reduced={reduced} />
      </motion.div>
    </motion.div>
  );
}

// ── The cursor ───────────────────────────────────────────────────────────────

export function Cursor({
  x,
  y,
  pressing,
  reduced,
  ring = C.primary,
}: {
  x: number;
  y: number;
  pressing: boolean;
  reduced: boolean;
  /** Colour of the ripple when it clicks. */
  ring?: string;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        zIndex: 10,
        pointerEvents: 'none',
        transform: `translate(${x}px, ${y}px)`,
        transition: reduced ? 'none' : 'transform 750ms cubic-bezier(0.45, 0, 0.2, 1)',
      }}
    >
      <AnimatePresence>
        {pressing && !reduced && (
          <motion.span
            initial={{ scale: 0.2, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              position: 'absolute',
              left: -16,
              top: -16,
              width: 32,
              height: 32,
              borderRadius: 99,
              background: ring,
            }}
          />
        )}
      </AnimatePresence>
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        style={{
          display: 'block',
          filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))',
          transform: pressing ? 'scale(0.88)' : 'none',
          transformOrigin: '2px 2px',
          transition: 'transform 120ms',
        }}
      >
        <path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11 13.3 L18 13.3 Z" fill="#111111" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ── The demo ─────────────────────────────────────────────────────────────────

export function CostDemo({ caption }: { caption: string }) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState(REST.rest);
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useMemo(() => frameAt(i), [i]);

  // Under reduced motion nothing plays by itself: the scene buttons step through.
  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      setI(SCENES[0].at);
    }
  }, [reduced]);

  // Fit the stage to its column.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Play only while on screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const next = (i + 1) % STEPS.length;
    const id = window.setTimeout(() => setI(next), next === 0 ? 600 : STEPS[next].wait);
    return () => window.clearTimeout(id);
  }, [i, playing, visible]);

  // Point the cursor at its target, measured in the stage's own pixels.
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
        setPos({ x: (b.left - a.left + b.width * 0.6) / k, y: (b.top - a.top + b.height * 0.6) / k });
      } else if (tries++ < 40) raf = requestAnimationFrame(find);
    };
    find();
    return () => cancelAnimationFrame(raf);
  }, [frame.cursor, frame.scene, scale]);

  const page = frame.scene === 'setup' ? 'setup' : 'search';
  const scene = frame.scene;

  return (
    <figure>
      <div className="rounded-card border border-line-subtle bg-muted/50 p-3 sm:p-5">
        <div ref={box} className="mx-auto w-full max-w-3xl">
          <div
            className="relative overflow-hidden rounded-card bg-white shadow-panel"
            style={{ height: H * scale }}
          >
            <div
              ref={stage}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: W,
                height: H,
                transform: `scale(${scale})`,
                transformOrigin: '0 0',
                fontFamily: FONT,
                color: C.ink,
                background: '#ffffff',
                overflow: 'hidden',
                userSelect: 'none',
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={page}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.25 }}
                  style={{ position: 'absolute', inset: 0 }}
                >
                  {page === 'setup' ? (
                    <SetupScreen frame={frame} />
                  ) : (
                    <SearchScreen frame={frame} reduced={reduced} />
                  )}
                </motion.div>
              </AnimatePresence>
              <AnimatePresence>{frame.toast && <Toast key="toast" />}</AnimatePresence>
              <AnimatePresence>
                {scene === 'backfill' && <BackfillModal key="modal" frame={frame} reduced={reduced} />}
              </AnimatePresence>
              {!reduced && <Cursor x={pos.x} y={pos.y} pressing={!!frame.pressed} reduced={reduced} />}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 flex w-full max-w-3xl flex-wrap items-center justify-between gap-3">
          <ToggleGroup
            size="sm"
            aria-label="Moment in the prototype"
            options={SCENES.map((s, n) => ({ id: s.id, label: `${n + 1} ${s.label}` }))}
            selectedKey={scene}
            onSelectionChange={(id) => {
              const s = SCENES.find((x) => x.id === id)!;
              setI(playing ? sceneStart(s.id) : s.at);
            }}
          />
          <Button
            onPress={() => setPlaying((p) => !p)}
            className="inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-background px-3 py-1 font-mono text-2xs font-medium text-muted-foreground outline-none transition-colors data-hovered:text-foreground data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary motion-reduce:transition-none"
          >
            {playing ? <Pause className="size-3" aria-hidden="true" /> : <Play className="size-3" aria-hidden="true" />}
            {playing ? 'Pause' : 'Play'}
          </Button>
        </div>
      </div>
      <p className="sr-only">
        A prototype in four moments. At setup, the cost step shows what the search will use every month and once for
        setup, both within budget. Running it shows a count of stories tagged so far. When it is ready, a message
        confirms the setup stayed within its estimate. Requesting historical data opens a calendar: each earlier start
        date picked updates the estimate, from 14 more days to 53, and how much of the monthly quota it would use.
      </p>
      <figcaption className="mt-3 text-sm leading-6 text-muted-foreground">
        <span className="font-medium text-foreground">Prototype.</span> {caption}
      </figcaption>
    </figure>
  );
}
