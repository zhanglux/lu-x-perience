// 01 Input, the design curator: an old card-catalogue archive. One drawer opens and
// three index cards rise out of it, one for each story in a feed. Each card carries a
// Hangul letter, after issue 3, drawn stroke by stroke.

import { at } from './at';

const COLS = [74, 154, 234];
const ROWS = [50, 110, 170, 230];
const OPEN = { col: 1, row: 1 };

function Drawer({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="72" height="52" rx="3" fill="var(--surface)" stroke="var(--stage-mid)" strokeWidth="1.25" />
      <rect x={x + 22} y={y + 12} width="28" height="12" rx="1.5" fill="none" stroke="var(--stage-mid)" strokeWidth="1" />
      <circle cx={x + 36} cy={y + 36} r="3" fill="var(--stage)" />
    </g>
  );
}

/** An index card, drawn with its top-left corner at 0,0. */
function IndexCard({ glyph, delay }: { glyph: React.ReactNode; delay: number }) {
  return (
    <g>
      <rect width="124" height="76" rx="4" fill="var(--surface)" stroke="var(--stage)" strokeWidth="1.5" />
      <line x1="10" y1="18" x2="114" y2="18" stroke="var(--stage-mid)" strokeWidth="1.5" />
      <g
        className="wwai-anim wwai-draw"
        style={at(delay, { '--dur': '700ms' })}
        fill="none"
        stroke="var(--stage)"
        strokeWidth="4.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {glyph}
      </g>
      {[48, 40, 44].map((w, i) => (
        <line
          key={i}
          x1="62"
          y1={36 + i * 10}
          x2={62 + w}
          y2={36 + i * 10}
          stroke="var(--line-strong)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

// Three basic Hangul consonants: ㄱ, ㅇ and ㅁ. Each path sets pathLength so it can be drawn.
const GIYEOK = <path d="M14 30 H46 V64" pathLength={1} />;
const IEUNG = <circle cx="31" cy="47" r="15" pathLength={1} />;
const MIEUM = <path d="M16 32 H46 V62 H16 Z" pathLength={1} />;

/** Where each card ends up, and how far it starts from there (inside the open drawer). */
const CARDS = [
  { x: 368, y: 34, r: -5, fx: '-240px', fy: '78px', fr: '10deg', glyph: GIYEOK },
  { x: 428, y: 122, r: 4, fx: '-300px', fy: '-10px', fr: '-8deg', glyph: IEUNG },
  { x: 372, y: 212, r: -2, fx: '-244px', fy: '-100px', fr: '6deg', glyph: MIEUM },
];

export function InputScene() {
  const ox = COLS[OPEN.col];
  const oy = ROWS[OPEN.row];
  return (
    <svg viewBox="0 0 600 320" aria-hidden="true" className="block h-auto w-full">
      {/* The cabinet */}
      <line x1="20" y1="306" x2="580" y2="306" stroke="var(--line-strong)" strokeWidth="1" />
      <rect x="52" y="296" width="276" height="10" rx="3" fill="var(--stage-mid)" />
      <rect x="60" y="36" width="260" height="262" rx="8" fill="var(--stage-soft)" stroke="var(--stage)" strokeWidth="2" />
      {ROWS.map((y, r) =>
        COLS.map((x, c) => (r === OPEN.row && c === OPEN.col ? null : <Drawer key={`${r}-${c}`} x={x} y={y} />)),
      )}

      {/* The open drawer: the gap it left, its inside, and its front pulled forward */}
      <rect x={ox} y={oy} width="72" height="52" rx="3" fill="var(--stage)" opacity="0.22" />
      <g className="wwai-anim wwai-open" style={at(0.2, { '--dur': '700ms' })}>
        <polygon
          points={`${ox + 2},${oy + 14} ${ox + 70},${oy + 14} ${ox + 76},${oy + 66} ${ox - 4},${oy + 66}`}
          fill="var(--surface)"
          stroke="var(--stage)"
          strokeWidth="1.5"
        />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={ox + 6 + i * 2}
            y={oy + 22 + i * 9}
            width={60 - i * 4 + i * 6}
            height="10"
            rx="1.5"
            fill="var(--surface)"
            stroke="var(--stage-mid)"
            strokeWidth="1"
          />
        ))}
      </g>
      <g className="wwai-anim wwai-pull" style={at(0.2, { '--dur': '700ms' })}>
        <rect x={ox - 4} y={oy + 66} width="80" height="56" rx="4" fill="var(--surface)" stroke="var(--stage)" strokeWidth="2" />
        <rect x={ox + 24} y={oy + 79} width="32" height="13" rx="1.5" fill="none" stroke="var(--stage)" strokeWidth="1.25" />
        <circle cx={ox + 36} cy={oy + 104} r="3.5" fill="var(--stage)" />
      </g>

      {/* Three cards rise out of the drawer and settle, fanned out */}
      {CARDS.map((card, i) => (
        <g key={i} transform={`translate(${card.x} ${card.y}) rotate(${card.r} 62 38)`}>
          <g
            className="wwai-anim wwai-rise"
            style={at(0.9 + i * 0.25, { '--dur': '1000ms', '--fx': card.fx, '--fy': card.fy, '--fr': card.fr })}
          >
            <IndexCard glyph={card.glyph} delay={1.7 + i * 0.25} />
          </g>
        </g>
      ))}

      {/* A little dust in the light */}
      {[
        [352, 26, 2],
        [560, 92, 1.5],
        [344, 300, 1.5],
        [566, 248, 2],
        [520, 18, 1.5],
      ].map(([x, y, r], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="var(--stage-mid)"
          className="wwai-anim wwai-fade"
          style={at(1.6 + i * 0.15)}
        />
      ))}
    </svg>
  );
}
