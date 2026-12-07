// 05 Monitor, the daily usability scan: a radar sweeps over a map of the product's
// screens and lights up one of them. That one finding goes out as a message, one a day.

import { at } from './at';

const CX = 250;
const CY = 165;
const R = 130;

/** The product's screens, as small tiles on the map. The third is today's finding. */
const TILES = [
  [168, 88, 52, 36],
  [236, 66, 44, 30],
  [298, 108, 54, 38],
  [148, 170, 46, 32],
  [212, 198, 60, 40],
  [300, 180, 44, 32],
  [262, 140, 30, 22],
];
const FOUND = { x: 325, y: 127 };

const polar = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + R * Math.cos(a)).toFixed(1)} ${(CY + R * Math.sin(a)).toFixed(1)}`;
};

export function MonitorScene() {
  return (
    <svg viewBox="0 0 600 320" aria-hidden="true" className="block h-auto w-full">
      {/* The radar */}
      <circle cx={CX} cy={CY} r={R} fill="var(--surface)" opacity="0.6" />
      {[44, 88, R].map((r) => (
        <circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke="var(--stage-mid)" strokeWidth="1.25" />
      ))}
      <line x1={CX - R} y1={CY} x2={CX + R} y2={CY} stroke="var(--stage-mid)" strokeWidth="0.75" />
      <line x1={CX} y1={CY - R} x2={CX} y2={CY + R} stroke="var(--stage-mid)" strokeWidth="0.75" />

      {/* The product's screens */}
      {TILES.map(([x, y, w, h]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={w} height={h} rx="3" fill="var(--surface)" stroke="var(--line-strong)" />
          <line x1={x + 6} y1={y + 9} x2={x + w - 10} y2={y + 9} stroke="var(--line-strong)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}

      {/* The sweep, turning once and stopping on today's finding */}
      <g className="wwai-anim wwai-spin" style={at(0.2, { '--dur': '2200ms', '--ox': `${CX}px`, '--oy': `${CY}px`, '--from': '-330deg' })}>
        <path d={`M${CX} ${CY} L${polar(-27)} A${R} ${R} 0 0 0 ${polar(-77)} Z`} fill="var(--stage)" opacity="0.18" />
        <line x1={CX} y1={CY} x2={polar(-27).split(' ')[0]} y2={polar(-27).split(' ')[1]} stroke="var(--stage)" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <circle cx={CX} cy={CY} r="5" fill="var(--stage)" />

      {/* Today's finding */}
      <g className="wwai-anim wwai-pop" style={at(2.3, { '--dur': '500ms' })}>
        <rect x="294" y="104" width="60" height="46" rx="5" fill="none" stroke="var(--stage)" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={FOUND.x} cy={FOUND.y} r="6" fill="var(--stage)" />
      </g>
      <circle cx={FOUND.x} cy={FOUND.y} r="10" fill="none" stroke="var(--stage)" strokeWidth="2" opacity="0" className="wwai-anim wwai-ping" style={at(2.4, { '--dur': '1200ms' })} />

      {/* It goes out as one message */}
      <path
        d={`M${FOUND.x + 30} ${FOUND.y} C 390 ${FOUND.y} 390 118 420 118`}
        pathLength={1}
        fill="none"
        stroke="var(--stage)"
        strokeWidth="2"
        strokeDasharray="1"
        className="wwai-anim wwai-draw"
        style={at(2.6, { '--dur': '500ms' })}
      />
      <g className="wwai-anim wwai-move" style={at(2.9, { '--dur': '600ms', '--fx': '24px' })}>
        <g className="wwai-anim wwai-fade" style={at(2.9, { '--dur': '600ms' })}>
          <rect x="420" y="86" width="164" height="64" rx="8" fill="var(--surface)" stroke="var(--stage)" strokeWidth="1.5" />
          <rect x="432" y="98" width="20" height="20" rx="4" fill="var(--stage)" />
          <line x1="462" y1="104" x2="540" y2="104" stroke="var(--stage-mid)" strokeWidth="3" strokeLinecap="round" />
          <line x1="462" y1="118" x2="566" y2="118" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
          <line x1="462" y1="132" x2="548" y2="132" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>

      {/* One a day: this week's posts */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={432 + i * 26}
          y="170"
          width="18"
          height="18"
          rx="4"
          fill={i === 4 ? 'var(--stage)' : 'var(--stage-soft)'}
          stroke="var(--stage)"
          strokeWidth="1.25"
          className={i === 4 ? 'wwai-anim wwai-pop' : undefined}
          style={i === 4 ? at(3.3, { '--dur': '400ms' }) : undefined}
        />
      ))}
    </svg>
  );
}
