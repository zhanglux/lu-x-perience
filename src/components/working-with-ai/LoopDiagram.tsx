'use client';

// The design loop: Input → Review → Share → Ship → Monitor, and back to Input.
//
// The ring and its arrows are SVG; the stage labels are HTML links laid over it,
// so they keep their size on a phone and take ordinary keyboard focus. A marker
// travels round the ring and lights each stage as it arrives. Under reduced
// motion nothing moves, and the full diagram has a pause control.
//
// `compact` is the homepage card's version: no links (the card is the link), one
// lap, and another lap each time the pointer enters.

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { Button, Link } from 'react-aria-components';
import { STAGES } from './content';

const COUNT = STAGES.length;
const TURN = 360 / COUNT;
/** Ring radius, as a percentage of the square. */
const R = 36;

/** A point on the ring at `deg` (0 is the top, clockwise), in percent of the square. */
function onRing(deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: Number((50 + R * Math.cos(a)).toFixed(2)), y: Number((50 + R * Math.sin(a)).toFixed(2)) };
}

const NODES = STAGES.map((stage, i) => ({ stage, ...onRing(i * TURN) }));
/** An arrowhead halfway along each arc, pointing clockwise. */
const ARROWS = STAGES.map((_, i) => ({ deg: i * TURN + TURN / 2, ...onRing(i * TURN + TURN / 2) }));

export function LoopDiagram({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const step = compact ? 1000 : 2600;
  const dot = useRef<SVGGElement>(null);
  /** Milliseconds the marker has been travelling. */
  const elapsed = useRef(0);
  /** The stage the marker reached last. */
  const [arrived, setArrived] = useState(0);
  const [paused, setPaused] = useState(false);
  /** Compact only: the number of arcs after which the marker rests, and whether it has. */
  const [lapEnd, setLapEnd] = useState(COUNT);
  const [resting, setResting] = useState(false);
  /** A stage the reader is pointing at or has focused. */
  const [peek, setPeek] = useState<number | null>(null);

  const running = !reduced && !paused && !(compact && resting);

  // One clock moves the marker and lights the stages, so they can't drift apart.
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // A long gap means the tab was hidden: carry on from where the marker was.
      // The first frame's timestamp can be a little before `last`, so never go backwards.
      const gap = Math.max(0, now - last);
      elapsed.current += gap > 2000 ? 16 : gap;
      last = now;
      let arcs = elapsed.current / step;
      const done = compact && arcs >= lapEnd;
      if (done) {
        arcs = lapEnd;
        elapsed.current = lapEnd * step;
        setResting(true);
      }
      dot.current?.setAttribute('transform', `rotate(${((arcs * TURN) % 360).toFixed(2)} 50 50)`);
      setArrived(Math.floor(arcs + 0.001) % COUNT);
      if (!done) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, step, compact, lapEnd]);

  const active = peek ?? arrived;
  const shown = STAGES[active];

  const ring = (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
      <circle cx="50" cy="50" r={R - 9} fill="var(--card-hover)" />
      <circle cx="50" cy="50" r={R} fill="none" stroke="var(--primary)" strokeWidth="0.6" />
      {ARROWS.map((arrow) => (
        <path
          key={arrow.deg}
          d="M -1.5 -1.7 L 0.6 0 L -1.5 1.7"
          transform={`translate(${arrow.x} ${arrow.y}) rotate(${arrow.deg})`}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {!reduced && (
        <g ref={dot}>
          <circle cx="50" cy={50 - R} r="3.6" fill="var(--primary-strong)" opacity="0.18" />
          <circle cx="50" cy={50 - R} r="1.7" fill="var(--primary-strong)" />
        </g>
      )}
    </svg>
  );

  if (compact) {
    return (
      <div
        aria-hidden="true"
        onMouseEnter={() => {
          if (!resting) return;
          setLapEnd((l) => l + COUNT);
          setResting(false);
        }}
        className={`relative aspect-square ${className}`}
      >
        {ring}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-2xs text-primary-strong">{shown.n}</span>
          <span className="font-mono text-sm font-semibold text-foreground">{shown.label}</span>
        </div>
        {NODES.map((node, i) => (
          <span
            key={node.stage.id}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            className={`absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-mono text-2xs transition-colors duration-300 ${
              i === active
                ? 'border-primary-strong bg-primary-strong text-primary-foreground'
                : 'border-primary bg-surface text-muted-foreground'
            }`}
          >
            {i + 1}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className={className}>
      <nav aria-label="Stages of the design loop" className="relative mx-auto aspect-square w-full max-w-[26rem]">
        {ring}

        <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-2xs uppercase tracking-eyebrow text-primary-strong">
            Stage {shown.n} of 05
          </span>
          <span className="mt-1 max-w-[9rem] text-balance font-mono text-sm font-semibold leading-snug text-foreground">
            {shown.tool}
          </span>
        </div>

        <ol>
          {NODES.map((node, i) => (
            <li
              key={node.stage.id}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              <Link
                href={`#${node.stage.slug}`}
                onHoverChange={(hovered) => setPeek(hovered ? i : null)}
                onFocusChange={(focused) => setPeek(focused ? i : null)}
                className={`block whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium outline-none transition-colors duration-300 data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary ${
                  i === active
                    ? 'border-primary-strong bg-primary-strong text-primary-foreground'
                    : 'border-primary bg-surface text-foreground data-hovered:border-primary-strong'
                }`}
              >
                {node.stage.label}
                <span className="sr-only">: {node.stage.tool}</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="sr-only">After Monitor, the loop returns to Input.</p>
      </nav>

      {!reduced && (
        <div className="mt-4 flex justify-center">
          <Button
            onPress={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs font-medium text-muted-foreground outline-none transition-colors data-hovered:text-foreground data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary"
          >
            {paused ? (
              <Play className="size-3.5" aria-hidden="true" />
            ) : (
              <Pause className="size-3.5" aria-hidden="true" />
            )}
            {paused ? 'Play the loop' : 'Pause the loop'}
          </Button>
        </div>
      )}
    </div>
  );
}
