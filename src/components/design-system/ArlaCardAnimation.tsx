'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from '../question-to-system/CostDemo';
import './arla-card.css';

/**
 * The homepage card for Design System Rebuild: the Arla story in about seven
 * seconds. It is evening and a single feather drifts down. It becomes a bird's
 * plumage, twigs gather, they weave a nest and more birds land. Then dawn
 * breaks and a dozen birds take flight. The steps name Arla's layers:
 * feathers, plumage, twigs, nests, and flight (shipping).
 *
 * In Arla's own colours, so this folder is on the showcase list in
 * scripts/check-tokens.mjs. The step labels use the site's tokens.
 *
 * It plays once when the card comes into view and rests on dawn; hovering the
 * card plays it again. Under reduced motion it shows dawn, still.
 */

/* Arla's own colours, as in Scenes.tsx. */
const UBE100 = '#e5e0ff';
const UBE200 = '#bdafff';
const UBE500 = '#6446ff';
const UBE700 = '#3b25a8';
const UBE800 = '#211073';
const ORCHID100 = '#fddeff';
const ORCHID200 = '#f4adf7';
const ORCHID500 = '#af46b4';
const ORCHID700 = '#6e1173';
const GOLD = '#efaf38';
const SUN = '#ffc864';
const CLAY = '#874924';
const CLAY_LIGHT = '#cc6e37';
const CLAY_DARK = '#5c2f15';
const MINT = '#68c4a3';
const MINT_DARK = '#4fa182';

const STEPS = ['Feather', 'Plumage', 'Twigs', 'Nest', 'Flight'] as const;
/** When each step starts, in seconds. */
const STARTS = [0, 1.3, 2.5, 3.6, 4.8];

/** Animation delay for a keyframe class. */
const at = (d: number) => ({ '--d': `${d}s` }) as CSSProperties;

type Colours = { body: string; wing: string; tail: string };
const ube: Colours = { body: UBE500, wing: ORCHID500, tail: UBE700 };
const orchid: Colours = { body: ORCHID500, wing: UBE500, tail: ORCHID700 };
const mint: Colours = { body: MINT_DARK, wing: GOLD, tail: '#2a5d47' };

/** A perched bird facing right, about 75 by 56 units; its feet are 55 units below `y`. */
function Bird({ x, y, s = 1, flip = false, colours }: { x: number; y: number; s?: number; flip?: boolean; colours: Colours }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M6 40 L-14 48 L4 34 Z" fill={colours.tail} />
      <ellipse cx="22" cy="34" rx="20" ry="14" fill={colours.body} />
      <circle cx="42" cy="22" r="11" fill={colours.body} />
      <path d="M10 30 C 18 22, 32 26, 34 36 C 26 42, 14 40, 10 30 Z" fill={colours.wing} />
      <path d="M52 19 L61 22 L52 25 Z" fill={GOLD} />
      <circle cx="45" cy="20" r="2" fill={UBE800} />
      <path d="M18 47 L16 55 M26 47 L26 55" stroke={CLAY} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/** The same bird as a pencil outline, before its plumage arrives. */
function BirdOutline({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={UBE200} strokeWidth={1.6} strokeDasharray="4 3">
      <path d="M6 40 L-14 48 L4 34 Z" />
      <ellipse cx="22" cy="34" rx="20" ry="14" />
      <circle cx="42" cy="22" r="11" />
      <path d="M52 19 L61 22 L52 25 Z" />
    </g>
  );
}

/** A bird in the distance: two strokes for wings. */
function Flyer({ x, y, s, stroke, d }: { x: number; y: number; s: number; stroke: string; d: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="ac-fly" style={at(d)}>
        <path
          className="ac-flap"
          style={at(d + 0.4)}
          d="M0 6 Q 9 -3 18 6 Q 27 -3 36 6"
          fill="none"
          stroke={stroke}
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function Star({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4 Z"
      fill={UBE200}
      fillOpacity={0.8}
    />
  );
}

/** The dozen birds that take flight at dawn: x, y, scale, colour. */
const FLOCK: [number, number, number, string][] = [
  [170, 52, 0.62, UBE500],
  [205, 34, 0.5, ORCHID500],
  [236, 60, 0.58, UBE700],
  [262, 30, 0.44, UBE500],
  [292, 50, 0.52, ORCHID500],
  [318, 24, 0.4, UBE700],
  [196, 78, 0.46, ORCHID700],
  [246, 88, 0.4, UBE500],
  [276, 76, 0.36, ORCHID500],
  [338, 58, 0.42, UBE500],
  [356, 34, 0.34, ORCHID700],
  [150, 28, 0.38, UBE700],
];

/** The branch the birds perch on: their feet land at y = 168. */
const PERCH = 168;
const MAIN = { x: 112, s: 0.9 };

function Scene() {
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        {/* The same night as the case study's hero (.ds-night in sky.css). */}
        <linearGradient id="ac-evening" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0d24" />
          <stop offset="0.45" stopColor="#15163a" />
          <stop offset="0.78" stopColor="#241b46" />
          <stop offset="1" stopColor="#2e1f50" />
        </linearGradient>
        <radialGradient
          id="ac-glow"
          gradientUnits="userSpaceOnUse"
          cx="344"
          cy="295"
          r="240"
          gradientTransform="translate(344 295) scale(1 0.73) translate(-344 -295)"
        >
          <stop offset="0" stopColor="rgb(238, 147, 92)" stopOpacity={0.95} />
          <stop offset="0.45" stopColor="rgb(169, 80, 109)" stopOpacity={0.45} />
          <stop offset="0.75" stopColor="rgb(69, 36, 96)" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ac-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={UBE100} />
          <stop offset="0.6" stopColor={ORCHID100} />
          <stop offset="1" stopColor="#ffe3ad" />
        </linearGradient>
      </defs>

      {/* Evening, then dawn fading in over it. */}
      <rect width="400" height="250" fill="url(#ac-evening)" />
      <rect width="400" height="250" fill="url(#ac-glow)" />
      <g className="ac-fadeout" style={at(4.9)}>
        <path d="M330 30 a 18 18 0 1 0 16 28 a 14 14 0 1 1 -16 -28 Z" fill="#bccbf5" fillOpacity={0.9} />
        <Star x={60} y={34} s={0.8} />
        <Star x={210} y={22} s={0.6} />
        <Star x={262} y={70} s={0.9} />
        <Star x={150} y={60} s={0.5} />
        <Star x={372} y={110} s={0.6} />
      </g>
      <rect width="400" height="250" fill="url(#ac-dawn)" className="ac-dawn" style={at(4.8)} />
      <g className="ac-sun" style={at(4.9)}>
        <circle cx="318" cy="196" r="44" fill={SUN} fillOpacity={0.35} />
        <circle cx="318" cy="196" r="28" fill={SUN} />
      </g>

      {/* Hills. */}
      <path d="M0 214 C 90 190, 210 196, 400 206 V250 H0 Z" fill={MINT} />
      <path d="M0 230 C 120 214, 280 220, 400 226 V250 H0 Z" fill={MINT_DARK} />

      {/* The branch. */}
      <path d={`M-6 ${PERCH + 4} C 70 ${PERCH - 4}, 170 ${PERCH + 6}, 262 ${PERCH - 6}`} fill="none" stroke={CLAY} strokeWidth={6} strokeLinecap="round" />
      <path d={`M210 ${PERCH - 2} q 14 -18 36 -22`} fill="none" stroke={CLAY} strokeWidth={3.5} strokeLinecap="round" />
      <ellipse cx="248" cy={PERCH - 26} rx="12" ry="5" fill={MINT} transform={`rotate(-25 248 ${PERCH - 26})`} />

      {/* 1 · Feather: one feather drifts down to the branch. */}
      <g transform={`translate(${MAIN.x + 14} ${PERCH - 46}) scale(0.7)`}>
        <g className="ac-feather" style={at(0.2)}>
          <path d="M46 6 C 26 8, 10 26, 12 46 L 16 42 C 32 40, 46 26, 46 6 Z" fill={ORCHID200} />
          <path d="M8 50 L42 12" stroke={ORCHID700} strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      </g>

      {/* 2 · Plumage: the outline of a bird, then its colours. */}
      <g className="ac-fadeout" style={at(2.1)}>
        <g className="ac-fadein" style={at(1.2)}>
          <BirdOutline x={MAIN.x} y={PERCH - 55 * MAIN.s} s={MAIN.s} />
        </g>
      </g>
      <g className="ac-fadein" style={at(1.6)}>
        <Bird x={MAIN.x} y={PERCH - 55 * MAIN.s} s={MAIN.s} colours={ube} />
      </g>

      {/* 3 · Twigs: sticks gather under the bird. */}
      <g stroke={CLAY_LIGHT} strokeWidth={3} strokeLinecap="round">
        <path className="ac-pop" style={at(2.5)} d={`M${MAIN.x + 2} ${PERCH + 4} l 26 -6`} />
        <path className="ac-pop" style={at(2.7)} d={`M${MAIN.x + 40} ${PERCH + 2} l 24 5`} />
        <path className="ac-pop" style={at(2.9)} d={`M${MAIN.x + 18} ${PERCH + 9} l 30 -2`} />
      </g>

      {/* 4 · Nest: the twigs weave into a bowl, and two more birds land. */}
      <g className="ac-rise" style={at(3.6)}>
        <path d={`M${MAIN.x - 8} ${PERCH} C ${MAIN.x} ${PERCH + 22}, ${MAIN.x + 72} ${PERCH + 22}, ${MAIN.x + 80} ${PERCH} Z`} fill={CLAY_LIGHT} />
        <path
          d={`M${MAIN.x} ${PERCH + 6} q 36 10 72 0 M${MAIN.x + 6} ${PERCH + 12} q 30 8 60 0`}
          fill="none"
          stroke={CLAY_DARK}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </g>
      <g className="ac-pop" style={at(3.9)}>
        <Bird x={40} y={PERCH + 2 - 55 * 0.7} s={0.7} colours={orchid} />
      </g>
      <g className="ac-pop" style={at(4.15)}>
        <Bird x={236} y={PERCH - 6 - 55 * 0.62} s={0.62} flip colours={mint} />
      </g>

      {/* 5 · Flight: dawn breaks and a dozen birds take off. */}
      {FLOCK.map(([x, y, s, stroke], i) => (
        <Flyer key={i} x={x} y={y} s={s} stroke={stroke} d={5 + i * 0.09} />
      ))}
    </svg>
  );
}

export function ArlaCardAnimation({ className = '' }: { className?: string }) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const clock = useRef<HTMLSpanElement>(null);
  /** 0: waiting to come into view. Each new number replays from the start. */
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Play once, the first time the card is mostly in view.
  useEffect(() => {
    const el = box.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !played.current) {
          played.current = true;
          setRun(1);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // Move the step labels along with the picture. They read the clock of an
  // animation in the scene, so they stay in step even if the browser starts it late.
  useEffect(() => {
    if (run === 0) return;
    setPlaying(true);
    setStep(0);
    let frame = 0;
    const tick = () => {
      const anim = clock.current?.getAnimations()[0];
      const t = Number(anim?.currentTime ?? 0) / 1000;
      setStep(STARTS.filter((s) => t >= s).length - 1);
      if (anim && anim.playState === 'finished') setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run]);

  const replay = () => {
    if (reduced || playing || run === 0) return;
    setRun((r) => r + 1);
  };

  const shown = reduced ? STEPS.length - 1 : step;

  return (
    <div
      ref={box}
      role="img"
      aria-label="Arla's story. At evening one feather drifts down and becomes a bird's plumage; twigs gather and weave a nest; more birds land; then dawn breaks and a dozen birds take flight. Feather, plumage, twigs, nest and flight are the layers of the design system."
      onPointerEnter={replay}
      className={`relative overflow-hidden ${className}`}
    >
      <div key={run} aria-hidden="true" className={`ac absolute inset-0 ${run === 0 && !reduced ? 'ac-paused' : ''}`}>
        <Scene />
        <span ref={clock} className="ac-clock" />
      </div>
      <ol
        aria-hidden="true"
        className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-surface/85 px-2 py-1 font-mono text-2xs text-muted-foreground shadow-panel"
      >
        {STEPS.map((name, i) => (
          <li key={name} className="flex items-center gap-1">
            {i > 0 && <span className="text-line-strong">·</span>}
            <span
              className={`rounded-full px-1.5 transition-colors duration-300 ${
                i === shown ? 'bg-card-hover font-semibold text-primary-strong' : i < shown ? 'text-foreground' : ''
              }`}
            >
              {name}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
