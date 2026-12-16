// ─────────────────────────────────────────────────────────────────────────────
// The search case study as a hardcover book.
//
//   • CoverArt: the front cover design. Everything is sized in em, so the same
//     cover works small (homepage card) and large (the case study's cover).
//   • HardcoverBook: a closed book drawn as a CSS 3D box with a cloth cover,
//     a patterned spine and a block of pages, floating over a soft shadow.
//
// No client-side script: the tilt on hover is plain CSS, driven by a `group`
// class on whatever wraps the book.
// ─────────────────────────────────────────────────────────────────────────────

import type { CSSProperties, ReactNode } from 'react';

export const BOOK_TITLE = 'Redesigning search';
export const BOOK_SUBTITLE = 'From hand-written Boolean queries to plain questions, over five years';

// Dark plum cloth, stamped in pale pink foil. Fixed values, so the book looks
// the same in both themes. The foil on the cloth is 9.0:1.
const CLOTH = '#3D1A40';
const FOIL = '#DFB7D2';
// The two foils of the tile motif: a pale one and a deeper pink one.
const TILE_PALE = 'linear-gradient(120deg, #F7EAF3, #EFDBE9 55%, #DFB7D2)';
const TILE_PINK = 'linear-gradient(120deg, #E6B3D4, #D48FBD 55%, #B9709F)';
// Stamped foil sits a little below the cloth: a dark edge above, a light one below.
const STAMP = '0 -0.03em 0 rgba(0,0,0,0.55), 0 0.03em 0 rgba(255,255,255,0.12)';

export const HARDCOVER_CSS = `
  /* Woven cloth: two faint line patterns crossed over the cover colour. */
  .hc-cloth {
    background-color: ${CLOTH};
    background-image:
      repeating-linear-gradient(0deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 3px),
      repeating-linear-gradient(90deg, rgba(0,0,0,0.10) 0 1px, transparent 1px 3px);
  }
  /* Edges of the page block: thin lines running along the pages. */
  .hc-pages-x { background: repeating-linear-gradient(to right, #ECE7DC 0 1px, #CFC8BA 1px 2px); }
  .hc-pages-y { background: repeating-linear-gradient(to bottom, #ECE7DC 0 1px, #CFC8BA 1px 2px); }

  .hc-scene { perspective: 1500px; position: relative; display: flex; align-items: center; justify-content: center; }
  .hc-float { animation: hcFloat 7s ease-in-out infinite; transform-style: preserve-3d; }
  @keyframes hcFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
  .hc-book {
    --w: calc(var(--u) * 19.5);
    --h: calc(var(--u) * 27);
    --d: calc(var(--u) * 4.4);
    --lip: calc(var(--u) * 0.45);
    position: relative; width: var(--w); height: var(--h);
    font-size: calc(var(--u) * 0.92);
    transform-style: preserve-3d;
    transform: rotateX(22deg) rotateY(36deg) rotateZ(-5deg);
    transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  /* Standing straight, turned to show the spine. */
  .hc-upright .hc-book { transform: rotateY(30deg); }
  .hc-upright .hc-shadow { bottom: 0; }
  .group:hover .hc-book, .group:focus-visible .hc-book {
    transform: rotateX(10deg) rotateY(16deg) rotateZ(0deg) translateZ(20px);
  }
  .hc-face { position: absolute; }
  .hc-front { inset: 0; transform: translateZ(calc(var(--d) / 2)); border-radius: 2px 4px 4px 2px; overflow: hidden; }
  .hc-back { inset: 0; transform: rotateY(180deg) translateZ(calc(var(--d) / 2)); border-radius: 2px 4px 4px 2px; }
  .hc-spine {
    top: 0; height: 100%; width: var(--d); left: calc(50% - var(--d) / 2);
    transform: rotateY(-90deg) translateZ(calc(var(--w) / 2));
    box-shadow: inset 0 0 0 1px rgba(0,0,0,0.25);
  }
  .hc-fore {
    top: var(--lip); height: calc(100% - var(--lip) * 2);
    width: calc(var(--d) - var(--lip) * 2); left: calc(50% - (var(--d) - var(--lip) * 2) / 2);
    transform: rotateY(90deg) translateZ(calc(var(--w) / 2 - var(--lip)));
  }
  .hc-top, .hc-bottom {
    left: 0; width: calc(100% - var(--lip));
    height: calc(var(--d) - var(--lip) * 2); top: calc(50% - (var(--d) - var(--lip) * 2) / 2);
  }
  .hc-top { transform: rotateX(90deg) translateZ(calc(var(--h) / 2 - var(--lip))); }
  .hc-bottom { transform: rotateX(-90deg) translateZ(calc(var(--h) / 2 - var(--lip))); }
  .hc-shadow {
    position: absolute; left: 50%; bottom: 4%; width: calc(var(--u) * 26); height: calc(var(--u) * 3.4);
    transform: translateX(-38%);
    background: radial-gradient(closest-side, rgba(44, 38, 84, 0.38), transparent);
    filter: blur(6px);
  }
  @media (prefers-reduced-motion: reduce) {
    .hc-float { animation: none; }
    .hc-book { transition: none; }
  }
`;

// The tile motif: 6 rows of 13 tiles that thin out on the way down, like the
// homepage's pixel field. A fixed seed keeps the pattern the same on every render.
const TILES = (() => {
  const density = [1, 1, 0.86, 0.6, 0.34, 0.14];
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return density.flatMap((share) =>
    Array.from({ length: 13 }, () => {
      const on = next() < share;
      const pale = next() < 0.4;
      const opacity = 0.55 + next() * 0.45;
      return { pale, opacity: on ? opacity : 0 };
    }),
  );
})();

/** Many tiles thinning out to one plain prompt: the story of the book in one mark. */
function TileMotif() {
  return (
    <div className="flex flex-col gap-[0.8em]" aria-hidden="true">
      <div className="grid w-fit grid-cols-[repeat(13,1em)] gap-[0.2em]">
        {TILES.map((tile, i) => (
          <span
            key={i}
            className="size-[1em]"
            style={{
              borderRadius: '0.1em',
              background: tile.pale ? TILE_PALE : TILE_PINK,
              opacity: tile.opacity,
              boxShadow: STAMP,
            }}
          />
        ))}
      </div>
      <p /* off-system: cover type is sized in em */ className="flex items-center gap-[0.5em] text-[1.2em] font-medium leading-snug">
        <span>❯</span>
        <span>ask a question</span>
        <span className="h-[1.15em] w-[0.55em]" style={{ background: TILE_PALE }} />
      </p>
    </div>
  );
}

/**
 * The front cover. `heading` renders the title as the page's h1. `minimal` keeps
 * only the motif, the title and the author, for small covers: the other lines would come out
 * 3–8px tall, too small to draw sharply, and the page beside them says the same.
 */
export function CoverArt({
  heading,
  minimal,
  action,
  className = '',
  style,
}: {
  heading?: boolean;
  minimal?: boolean;
  action?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const Title = heading ? 'h1' : 'p';
  return (
    <div
      className={`hc-cloth relative flex h-full flex-col justify-between p-[2em] pl-[3em] font-mono ${className}`}
      style={{ color: FOIL, textShadow: STAMP, ...style }}
    >
      {/* The hinge: the groove a hardcover has beside its spine. */}
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-[1.5em]"
        style={{
          background:
            'linear-gradient(to right, rgba(0,0,0,0.28), rgba(0,0,0,0) 45%, rgba(0,0,0,0.3) 78%, rgba(255,255,255,0.06) 86%, rgba(0,0,0,0))',
        }}
        aria-hidden="true"
      />
      {/* A soft sheen across the cloth, lighter at the top left. */}
      <span
        className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(105deg, rgba(255,255,255,0.12), rgba(255,255,255,0) 38%, rgba(0,0,0,0.22))' }}
        aria-hidden="true"
      />
      <p /* off-system: cover type is sized in em so it scales with the book */ className="relative text-[0.75em] font-medium uppercase leading-tight tracking-[0.16em]">
        {!minimal && 'Signal AI · 2021 to present'}
      </p>
      <div className="relative">
        <TileMotif />
        <Title /* off-system: cover type is sized in em */ className="mt-[0.65em] text-[2.4em] font-semibold leading-[1.08] tracking-tight">
          Redesigning
          <br />
          search
        </Title>
        {!minimal && (
          <p /* off-system: cover type is sized in em */ className="mt-[1em] max-w-[16em] font-body text-[0.95em] leading-snug">
            {BOOK_SUBTITLE}
          </p>
        )}
      </div>
      <div className="relative flex items-end justify-between gap-[1em]">
        <p /* off-system: cover type is sized in em */ className={`font-medium leading-snug ${minimal ? 'text-[1.3em]' : 'text-[1em]'}`}>Lu Zhang</p>
        {action}
      </div>
    </div>
  );
}

/**
 * The spine, drawn in a 44 × 270 box (the spine's proportions): four tiles from
 * the cover's motif, then the title and the author running down it.
 * Decoration only: the page beside the book says both in real text.
 */
export function SpineArt() {
  const label = {
    fill: FOIL,
    fontFamily: 'var(--font-mono)',
    textAnchor: 'middle',
    dominantBaseline: 'central',
  } as const;
  return (
    <svg
      viewBox="0 0 44 270"
      preserveAspectRatio="xMidYMid meet"
      className="block h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <rect x="14" y="18" width="7" height="7" fill="#EFDBE9" />
      <rect x="23" y="18" width="7" height="7" fill="#D48FBD" />
      <rect x="14" y="27" width="7" height="7" fill="#D48FBD" opacity="0.6" />
      <text {...label} fontSize="13" fontWeight="600" transform="translate(22 128) rotate(90)">
        {BOOK_TITLE}
      </text>
      <text {...label} fontSize="10" fontWeight="500" transform="translate(22 228) rotate(90)">
        Lu Zhang
      </text>
    </svg>
  );
}

/**
 * A closed hardcover, floating. `unit` sets its size: the book is 19.5 units
 * wide, 27 tall and 4.4 thick. It is decorative, so pair it with real text.
 */
export function HardcoverBook({
  unit,
  upright,
  className = '',
}: {
  unit?: number;
  /** Stand the book straight, turned to show its spine, in place of the laid-back tilt. */
  upright?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`hc-scene ${upright ? 'hc-upright' : ''} ${className}`}
      // Without `unit`, set the size from the outside with a `[--u:…]` class.
      style={unit ? ({ '--u': `${unit}px` } as CSSProperties) : undefined}
      aria-hidden="true"
    >
      <span className="hc-shadow" />
      <div className="hc-float">
        <div className="hc-book">
          <div className="hc-face hc-back hc-cloth" />
          <div className="hc-face hc-top hc-pages-y" />
          <div className="hc-face hc-bottom hc-pages-y" />
          <div className="hc-face hc-fore hc-pages-x" />
          <div className="hc-face hc-spine hc-cloth">
            <SpineArt />
          </div>
          <div className="hc-face hc-front">
            <CoverArt minimal />
          </div>
        </div>
      </div>
    </div>
  );
}
