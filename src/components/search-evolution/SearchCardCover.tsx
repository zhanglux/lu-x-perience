'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * The homepage card for Redesigning search: the five years in one picture.
 * A hand-written Boolean query from 2021 beside the plain question that
 * replaced it in 2026. Static on purpose: the featured card above it moves.
 * Mock query about "Acme", so no client data.
 *
 * Drawn at one size and scaled to the card, so it reads the same in a narrow
 * column and a wide one.
 */
const W = 400;
const H = 250;

const QUERY: string[] = [
  '("Acme" OR "Acme Inc")',
  'AND (womenswear',
  '  OR "women’s clothing"',
  '  OR dresses OR denim)',
  'AND NOT (shares',
  '  OR "FTSE 100")',
  'AND NOT menswear',
  'AND NOT "Acme Home"',
];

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
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setScale(Math.min(entry.contentRect.width / W, entry.contentRect.height / H)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={box}
      role="img"
      aria-label="Before and after. 2021: a long hand-written Boolean query about Acme, full of AND, OR and NOT. 2026: the same need asked as one plain question."
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 flex items-center gap-2.5"
        style={{ width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, transform: `scale(${scale})`, padding: 18 }}
      >
        <div className="min-w-0 flex-[1.7]">
          <p className="font-mono text-2xs text-muted-foreground">2021 · Boolean</p>
          <div className="relative mt-2 overflow-hidden rounded-control border border-line-subtle bg-background p-3 shadow-panel">
            <code className="block font-mono text-2xs leading-4 text-foreground/80">
              {QUERY.map((line) => (
                <Line key={line} text={line} />
              ))}
            </code>
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-background to-transparent" />
          </div>
        </div>

        <ArrowRight className="size-4 shrink-0 text-primary" strokeWidth={2.25} />

        <div className="min-w-0 flex-1">
          <p className="font-mono text-2xs text-muted-foreground">2026 · Question</p>
          <p className="mt-2 rounded-control border border-primary bg-background p-3 text-sm font-medium leading-5 text-foreground shadow-panel">
            What are people saying about Acme&rsquo;s womenswear?
          </p>
        </div>
      </div>
    </div>
  );
}
