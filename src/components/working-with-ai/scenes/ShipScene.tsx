// 04 Ship, UI polish in production: a component on a baseline grid under a ruler. An icon
// nudges up to line up with the top of its text, the main action becomes a primary
// button, and the change ships.

import { at, mono } from './at';

const GUIDE_Y = 96;

export function ShipScene() {
  return (
    <svg viewBox="0 0 600 320" aria-hidden="true" className="block h-auto w-full">
      {/* Baseline grid and ruler */}
      {Array.from({ length: 16 }, (_, i) => 48 + i * 16).map((y) => (
        <line key={y} x1="60" y1={y} x2="540" y2={y} stroke="var(--stage-mid)" strokeWidth="0.75" opacity="0.45" />
      ))}
      <rect x="60" y="20" width="480" height="20" fill="var(--surface)" stroke="var(--stage-mid)" strokeWidth="1" />
      {Array.from({ length: 61 }, (_, i) => 60 + i * 8).map((x, i) => (
        <line key={x} x1={x} y1="40" x2={x} y2={i % 5 === 0 ? 28 : 35} stroke="var(--stage)" strokeWidth="1" />
      ))}

      {/* The component */}
      <rect x="150" y="70" width="300" height="192" rx="8" fill="var(--surface)" stroke="var(--line-strong)" />
      <rect x="210" y={GUIDE_Y} width="150" height="10" rx="2" fill="var(--muted)" />
      <line x1="210" y1="120" x2="400" y2="120" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
      <line x1="210" y1="132" x2="370" y2="132" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
      <rect x="174" y="146" width="252" height="62" rx="4" fill="var(--stage-soft)" />
      <polyline points="186,198 228,166 258,186 288,160 340,198" fill="none" stroke="var(--stage-mid)" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="390" cy="166" r="8" fill="var(--stage-mid)" />

      {/* The alignment guide and the 2px nudge */}
      <g className="wwai-anim wwai-fade" style={at(0.3)}>
        <line x1="112" y1={GUIDE_Y} x2="480" y2={GUIDE_Y} stroke="var(--stage)" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="76" y={GUIDE_Y + 4} fontSize="12" fontWeight="600" fill="var(--stage)" style={mono}>
          2px
        </text>
      </g>
      <g className="wwai-anim wwai-move" style={at(1.0, { '--dur': '700ms', '--fy': '10px' })}>
        <rect x="174" y={GUIDE_Y} width="24" height="24" rx="5" fill="var(--stage)" />
        <path d={`M180 ${GUIDE_Y + 12} l4 4 l8 -8`} fill="none" stroke="var(--surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* The actions: the main one becomes a primary button */}
      <rect x="290" y="222" width="64" height="24" rx="5" fill="var(--surface)" stroke="var(--line-strong)" />
      <line x1="306" y1="234" x2="338" y2="234" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
      <rect x="362" y="222" width="64" height="24" rx="5" fill="var(--surface)" stroke="var(--line-strong)" />
      <line x1="378" y1="234" x2="410" y2="234" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
      <g className="wwai-anim wwai-fade" style={at(2.0, { '--dur': '500ms' })}>
        <rect x="362" y="222" width="64" height="24" rx="5" fill="var(--stage)" />
        <line x1="378" y1="234" x2="410" y2="234" stroke="var(--surface)" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="wwai-anim wwai-move" style={at(1.5, { '--dur': '600ms', '--fx': '40px', '--fy': '30px' })}>
        <path d="M410 238 l0 22 l6 -6 l5 10 l4 -2 l-5 -10 l8 0 Z" fill="var(--surface)" stroke="var(--foreground)" strokeWidth="1.5" strokeLinejoin="round" />
      </g>

      {/* Shipped */}
      <g className="wwai-anim wwai-pop" style={at(2.7, { '--dur': '500ms' })}>
        <rect x="462" y="62" width="76" height="22" rx="11" fill="var(--stage)" />
        <text x="500" y="77" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--surface)" style={mono}>
          merged
        </text>
      </g>
    </svg>
  );
}
