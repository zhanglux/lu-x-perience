'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '../question-to-system/CostDemo';

/**
 * The homepage card for Redesigning search: the five years in one short
 * animation. A long hand-written Boolean query from 2021 scrolls past, then
 * the plain question that replaced it in 2026 is typed out beside it.
 * Mock query about "Acme", so no client data.
 *
 * It plays once when the card comes into view and rests on both; hovering the
 * card plays it again. Under reduced motion it shows the last frame, still.
 *
 * Drawn at one size and scaled to the card, so it reads the same in a narrow
 * column and a wide one.
 */
const W = 400;
const H = 250;

const QUERY: string[] = [
  '("Acme" OR "Acme Inc"',
  '  OR "Acme Group")',
  'AND (womenswear',
  '  OR "women’s clothing"',
  '  OR "women’s fashion"',
  '  OR dresses OR denim',
  '  OR knitwear OR coats',
  '  OR "Acme Woman")',
  'AND NOT (shares',
  '  OR "share price"',
  '  OR "FTSE 100"',
  '  OR dividend)',
  'AND NOT (menswear',
  '  OR "Acme Man")',
  'AND NOT "Acme Home"',
  'AND NOT (recipe',
  '  OR "acme of")',
];

const QUESTION = 'What are people saying about Acme’s womenswear?';

/** One line of code, in px. The box shows this many lines at once. */
const LINE = 16;
const VISIBLE = 8;
const SCROLL = (QUERY.length - VISIBLE) * LINE;

const SCROLL_MS = 2600;
const PAUSE_MS = 350;
const TYPE_MS = 42;

type Phase = 'ready' | 'scroll' | 'type' | 'done';

const OPERATOR = /^(AND|OR|NOT)$/;

function Line({ text }: { text: string }) {
  return (
    <span className="block whitespace-pre">
      {text.split(/(\s+)/).map((part, i) =>
        OPERATOR.test(part) ? (
          <span key={i} className="font-semibold text-primary-strong">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </span>
  );
}

export function SearchCardCover({ className = '' }: { className?: string }) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const [scale, setScale] = useState(1);
  const [phase, setPhase] = useState<Phase>('ready');
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setScale(Math.min(entry.contentRect.width / W, entry.contentRect.height / H)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reduced motion: the last frame, with no movement.
  useEffect(() => {
    if (reduced) {
      setPhase('done');
      setTyped(QUESTION.length);
    }
  }, [reduced]);

  // Play once, the first time the card is mostly in view.
  useEffect(() => {
    const el = box.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !played.current) {
          played.current = true;
          setPhase('scroll');
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // The timeline: scroll the query, pause, then type the question.
  useEffect(() => {
    if (phase === 'scroll') {
      const id = window.setTimeout(() => setPhase('type'), SCROLL_MS + PAUSE_MS);
      return () => window.clearTimeout(id);
    }
    if (phase === 'type') {
      if (typed >= QUESTION.length) {
        const id = window.setTimeout(() => setPhase('done'), 700);
        return () => window.clearTimeout(id);
      }
      const id = window.setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
      return () => window.clearTimeout(id);
    }
  }, [phase, typed]);

  // Hovering the card plays it again, once it has come to rest.
  const replay = () => {
    if (reduced || phase !== 'done') return;
    setTyped(0);
    setPhase('ready');
    // Let the query jump back to the top before it scrolls again.
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase('scroll')));
  };

  const scrolled = phase !== 'ready' && !reduced;
  const typing = phase === 'type';
  const showCaret = phase === 'ready' || phase === 'scroll' || typing;

  return (
    <div
      ref={box}
      role="img"
      aria-label="Before and after. 2021: a long hand-written Boolean query about Acme, full of AND, OR and NOT, scrolls past. 2026: the same need is typed as one plain question."
      onPointerEnter={replay}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 flex items-center gap-2.5"
        style={{ width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, transform: `scale(${scale})`, padding: 18 }}
      >
        <div
          className="min-w-0 flex-[1.7] transition-opacity duration-500"
          style={{ opacity: typing ? 0.45 : 1 }}
        >
          <p className="font-mono text-2xs text-muted-foreground">2021 · Boolean</p>
          <div
            className="relative mt-2 overflow-hidden rounded-control border border-primary bg-background p-3 shadow-panel"
            style={{ height: VISIBLE * LINE + 24 }}
          >
            <code
              className="block font-mono text-2xs leading-4 text-foreground/80"
              style={{
                transform: `translateY(${scrolled ? -SCROLL : 0}px)`,
                transition: phase === 'scroll' ? `transform ${SCROLL_MS}ms cubic-bezier(0.45, 0, 0.55, 1)` : 'none',
              }}
            >
              {QUERY.map((line) => (
                <Line key={line} text={line} />
              ))}
            </code>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-background to-transparent" />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-background to-transparent" />
          </div>
        </div>

        <ArrowRight className="size-4 shrink-0 text-primary-strong" strokeWidth={2.25} />

        <div className="min-w-0 flex-1">
          <p className="font-mono text-2xs text-muted-foreground">2026 · Question</p>
          {/* The "after" sits on the highlight pink, laid over the page colour so it stays solid. */}
          <p
            className="mt-2 min-h-[6.5rem] rounded-control border border-primary bg-background p-3 text-sm font-medium leading-5 text-foreground shadow-panel"
            style={{ backgroundImage: 'linear-gradient(var(--card-hover), var(--card-hover))' }}
          >
            {QUESTION.slice(0, typed)}
            {showCaret && (
              <span className="ml-px inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-primary-strong" />
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
