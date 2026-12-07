// 03 Share, the prototype sandbox: a main line, behind a sign-in lock. Prototype branches
// split off from it, each carrying a small prototype, and merge back through a PR.

import { at, mono } from './at';

const MAIN_Y = 240;
const TOP_Y = 120;
const STARTS = [80, 230, 380];

/** One branch: up from main, along, and back down 150 units later. */
const branchPath = (s: number) =>
  `M${s} ${MAIN_Y} C${s + 32} ${MAIN_Y} ${s + 24} ${TOP_Y} ${s + 56} ${TOP_Y} H${s + 96} C${s + 128} ${TOP_Y} ${s + 120} ${MAIN_Y} ${s + 150} ${MAIN_Y}`;

function Prototype({ x, y, variant }: { x: number; y: number; variant: number }) {
  return (
    <g>
      <rect x={x} y={y} width="92" height="62" rx="5" fill="var(--surface)" stroke="var(--stage)" strokeWidth="1.5" />
      <path d={`M${x} ${y + 12} V${y + 5} a5 5 0 0 1 5 -5 H${x + 87} a5 5 0 0 1 5 5 V${y + 12} Z`} fill="var(--stage-soft)" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 8 + i * 7} cy={y + 6} r="2" fill="var(--stage-mid)" />
      ))}
      {variant === 0 && (
        <>
          <rect x={x + 8} y={y + 20} width="34" height="34" rx="3" fill="var(--stage-mid)" />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={x + 50} y1={y + 26 + i * 10} x2={x + 84 - i * 6} y2={y + 26 + i * 10} stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
          ))}
        </>
      )}
      {variant === 1 && (
        <>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={x + 8 + i * 26} y={y + 20} width="22" height="22" rx="3" fill={i === 1 ? 'var(--stage-mid)' : 'var(--muted)'} />
          ))}
          <rect x={x + 8} y={y + 46} width="40" height="9" rx="4.5" fill="var(--stage)" />
        </>
      )}
      {variant === 2 && (
        <>
          <line x1={x + 8} y1={y + 24} x2={x + 60} y2={y + 24} stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
          <polyline points={`${x + 8},${y + 52} ${x + 26},${y + 40} ${x + 42},${y + 46} ${x + 60},${y + 32} ${x + 84},${y + 36}`} fill="none" stroke="var(--stage)" strokeWidth="2.5" strokeLinejoin="round" />
        </>
      )}
    </g>
  );
}

export function ShareScene() {
  return (
    <svg viewBox="0 0 600 320" aria-hidden="true" className="block h-auto w-full">
      {/* Sign-in lock at the door */}
      <g transform={`translate(26 ${MAIN_Y - 16})`}>
        <path d="M6 12 V8 a8 8 0 0 1 16 0 V12" fill="none" stroke="var(--stage)" strokeWidth="2.5" />
        <rect x="2" y="12" width="24" height="18" rx="3" fill="var(--stage)" />
        <circle cx="14" cy="20" r="2.5" fill="var(--surface)" />
      </g>

      {/* Main */}
      <line x1="62" y1={MAIN_Y} x2="572" y2={MAIN_Y} stroke="var(--stage)" strokeWidth="4" strokeLinecap="round" className="wwai-anim wwai-grow" style={at(0, { '--dur': '700ms' })} />
      <text x="62" y={MAIN_Y + 26} fontSize="12" fill="var(--stage)" style={mono}>
        main
      </text>

      {STARTS.map((s, i) => {
        const d = 0.6 + i * 0.6;
        return (
          <g key={s}>
            <circle cx={s} cy={MAIN_Y} r="5" fill="var(--surface)" stroke="var(--stage)" strokeWidth="2.5" />
            <path
              d={branchPath(s)}
              pathLength={1}
              fill="none"
              stroke="var(--stage-mid)"
              strokeWidth="3"
              strokeLinecap="round"
              className="wwai-anim wwai-draw"
              style={at(d, { '--dur': '1100ms' })}
            />
            <line x1={s + 76} y1={TOP_Y} x2={s + 76} y2={TOP_Y - 10} stroke="var(--stage-mid)" strokeWidth="2" />
            <g className="wwai-anim wwai-pop" style={at(d + 0.4, { '--dur': '500ms' })}>
              <Prototype x={s + 30} y={TOP_Y - 72} variant={i} />
            </g>
            <g className="wwai-anim wwai-pop" style={at(d + 1.0, { '--dur': '400ms' })}>
              <circle cx={s + 150} cy={MAIN_Y} r="7" fill="var(--stage)" />
              <text x={s + 150} y={MAIN_Y + 26} textAnchor="middle" fontSize="11" fill="var(--stage)" style={mono}>
                PR
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
