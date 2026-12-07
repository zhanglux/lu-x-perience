// 02 Review, design QA: a lens passes over a wireframe. Where it finds a problem, a
// severity marker appears, and the findings line up, ranked, in a list beside it.

import { at, mono } from './at';

/** A flagged element: a dashed outline round it and its severity marker. */
const FLAGS = [
  { x: 354, y: 68, w: 96, h: 24, sev: 'S2', d: 1.5 },
  { x: 306, y: 98, w: 138, h: 88, sev: 'S3', d: 1.75 },
  { x: 162, y: 252, w: 60, h: 26, sev: 'S4', d: 2.0 },
  { x: 306, y: 190, w: 138, h: 88, sev: 'S3', d: 2.25 },
];

function Pill({ x, y, sev }: { x: number; y: number; sev: string }) {
  return (
    <g>
      <rect x={x} y={y} width="30" height="16" rx="8" fill="var(--stage)" />
      <text x={x + 15} y={y + 11.5} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--surface)" style={mono}>
        {sev}
      </text>
    </g>
  );
}

function Card({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="130" height="80" rx="4" fill="var(--surface)" stroke="var(--line-strong)" />
      <rect x={x + 10} y={y + 12} width="70" height="8" rx="2" fill="var(--muted)" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={x + 10} y1={y + 32 + i * 11} x2={x + 110 - i * 18} y2={y + 32 + i * 11} stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
      ))}
    </g>
  );
}

export function ReviewScene() {
  return (
    <svg viewBox="0 0 600 320" aria-hidden="true" className="block h-auto w-full">
      {/* The design under review */}
      <rect x="60" y="36" width="400" height="256" rx="8" fill="var(--surface)" stroke="var(--line-strong)" />
      <path d="M60 58 V44 a8 8 0 0 1 8 -8 H452 a8 8 0 0 1 8 8 V58 Z" fill="var(--secondary)" />
      {[74, 86, 98].map((cx) => (
        <circle key={cx} cx={cx} cy="47" r="3" fill="var(--line-strong)" />
      ))}
      {[82, 100, 118, 136].map((y, i) => (
        <line key={y} x1="74" y1={y} x2={i === 0 ? 136 : 128} y2={y} stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
      ))}
      <line x1="152" y1="58" x2="152" y2="292" stroke="var(--line-subtle)" />
      <rect x="166" y="74" width="150" height="10" rx="2" fill="var(--muted)" />
      <rect x="358" y="72" width="88" height="16" rx="8" fill="none" stroke="var(--line-strong)" />
      <circle cx="368" cy="80" r="3" fill="var(--line-strong)" />
      <line x1="376" y1="80" x2="436" y2="80" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
      <Card x={166} y={102} />
      <Card x={310} y={102} />
      <Card x={166} y={194} />
      <Card x={310} y={194} />
      <rect x="166" y="256" width="52" height="18" rx="4" fill="var(--surface)" stroke="var(--line-strong)" />

      {/* What the lens flags */}
      {FLAGS.map((f) => (
        <g key={`${f.x}-${f.y}`} className="wwai-anim wwai-pop" style={at(f.d, { '--dur': '500ms' })}>
          <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="5" fill="none" stroke="var(--stage)" strokeWidth="2" strokeDasharray="5 4" />
          <Pill x={f.x + f.w - 22} y={f.y - 9} sev={f.sev} />
        </g>
      ))}

      {/* The lens, passing over the design */}
      <g className="wwai-anim wwai-move" style={at(0.2, { '--dur': '1500ms', '--fx': '-220px', '--fy': '60px' })}>
        <circle cx="372" cy="146" r="56" fill="var(--stage-soft)" opacity="0.45" />
        <circle cx="372" cy="146" r="56" fill="none" stroke="var(--stage)" strokeWidth="5" />
        <path d="M340 120 a40 40 0 0 1 30 -14" fill="none" stroke="var(--surface)" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        <line x1="412" y1="186" x2="448" y2="222" stroke="var(--stage)" strokeWidth="11" strokeLinecap="round" />
      </g>

      {/* The findings, ranked */}
      <rect x="478" y="58" width="96" height="206" rx="6" fill="var(--surface)" stroke="var(--stage)" strokeWidth="1.5" />
      <line x1="490" y1="76" x2="540" y2="76" stroke="var(--stage-mid)" strokeWidth="3" strokeLinecap="round" />
      {['S2', 'S3', 'S3', 'S4'].map((sev, i) => (
        <g key={i} className="wwai-anim wwai-move" style={at(2.6 + i * 0.2, { '--dur': '500ms', '--fx': '14px' })}>
          <g className="wwai-anim wwai-fade" style={at(2.6 + i * 0.2, { '--dur': '500ms' })}>
            <Pill x={488} y={96 + i * 40} sev={sev} />
            <line x1="526" y1={104 + i * 40} x2={562 - (i % 2) * 8} y2={104 + i * 40} stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}
