'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './sky.css';

/* Arla's own colours, from its Figma variables. */
const UBE100 = '#e5e0ff';
const UBE200 = '#bdafff';
const UBE300 = '#9782ff';
const UBE500 = '#6446ff';
const UBE700 = '#3b25a8';
const UBE800 = '#211073';
const ORCHID100 = '#fddeff';
const ORCHID200 = '#f4adf7';
const ORCHID500 = '#af46b4';
const ORCHID700 = '#6e1173';
const SLATE100 = '#e6ecff';
const SLATE400 = '#7d91cd';
const GOLD = '#efaf38';
const SUN = '#ffc864';
const CLAY = '#874924';
const CLAY_LIGHT = '#cc6e37';
const CLAY_DARK = '#5c2f15';
const MINT = '#68c4a3';
const MINT_DARK = '#4fa182';
const MINT_LIGHT = '#c6f0e7';

/** Animation delay, and any other custom properties a keyframe reads. */
const at = (d: number, extra: Record<string, string> = {}) => ({ '--d': `${d}s`, ...extra }) as CSSProperties;

type Plumage = { body: string; wing: string; tail: string };
const ube: Plumage = { body: UBE500, wing: ORCHID500, tail: UBE700 };
const orchid: Plumage = { body: ORCHID500, wing: UBE500, tail: ORCHID700 };
const mint: Plumage = { body: MINT_DARK, wing: GOLD, tail: '#2a5d47' };
const sky: Plumage = { body: SLATE400, wing: UBE200, tail: UBE700 };
const plum: Plumage = { body: UBE700, wing: ORCHID200, tail: UBE800 };
const gold: Plumage = { body: GOLD, wing: CLAY_LIGHT, tail: CLAY };

/**
 * A perched bird, facing right, about 75 by 56 units at scale 1. Its feet are 55 units
 * below `y`, so `y = branch - 55 * s` stands it on a branch.
 */
function Bird({
  x,
  y,
  s = 1,
  flip = false,
  colours = ube,
  className,
  style,
  paint,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  colours?: Plumage;
  className?: string;
  style?: CSSProperties;
  /** Fade each part in turn, from this delay: the plumage arriving. */
  paint?: number;
}) {
  const part = (i: number) =>
    paint === undefined ? {} : { className: 'a-fade', style: at(paint + i * 0.35) };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={className} style={style}>
        <path d="M6 40 L-14 48 L4 34 Z" fill={colours.tail} {...part(2)} />
        <g {...part(0)}>
          <ellipse cx="22" cy="34" rx="20" ry="14" fill={colours.body} />
          <circle cx="42" cy="22" r="11" fill={colours.body} />
        </g>
        <path d="M10 30 C 18 22, 32 26, 34 36 C 26 42, 14 40, 10 30 Z" fill={colours.wing} {...part(1)} />
        <path d="M52 19 L61 22 L52 25 Z" fill={GOLD} {...part(3)} />
        <circle cx="45" cy="20" r="2" fill={UBE800} />
        <path d="M18 47 L16 55 M26 47 L26 55" stroke={CLAY} strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** The same bird as a pencil outline, before its plumage arrives. */
function BirdOutline({ x, y, s = 1, fadeOut }: { x: number; y: number; s?: number; /** Hide the pencil lines once the paint has covered them. */ fadeOut?: number }) {
  return (
    <g
      className={fadeOut === undefined ? undefined : 'a-fadeout'}
      style={fadeOut === undefined ? undefined : at(fadeOut)}
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="none"
      stroke={SLATE400}
      strokeWidth={1.5}
      strokeDasharray="4 3"
    >
      <path d="M6 40 L-14 48 L4 34 Z" />
      <ellipse cx="22" cy="34" rx="20" ry="14" />
      <circle cx="42" cy="22" r="11" />
      <path d="M52 19 L61 22 L52 25 Z" />
    </g>
  );
}

/** Song: two little arcs from the beak of a bird drawn with `Bird` at the same x, y, s. */
function Song({ x, y, s = 1, flip = false, d, colour = ORCHID200 }: { x: number; y: number; s?: number; flip?: boolean; d: number; colour?: string }) {
  const bx = flip ? x - 64 * s : x + 64 * s;
  const by = y + 12 * s;
  const dir = flip ? -1 : 1;
  return (
    <g fill="none" stroke={colour} strokeWidth={2.5} strokeLinecap="round">
      <path className="a-note" style={at(d)} d={`M${bx} ${by} q ${dir * 7} -5 ${dir * 11} 1`} />
      <path className="a-note" style={at(d + 0.3)} d={`M${bx + dir * 4} ${by - 9} q ${dir * 9} -6 ${dir * 13} 2`} />
    </g>
  );
}

/** A bird in the distance: two strokes for wings. */
function Chevron({ x, y, stroke, s = 1, flap }: { x: number; y: number; stroke: string; s?: number; flap?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        className={flap === undefined ? undefined : 'a-flap'}
        style={flap === undefined ? undefined : at(flap)}
        d="M0 6 Q 9 -3 18 6 Q 27 -3 36 6"
        fill="none"
        stroke={stroke}
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function Feather({ fill, stem }: { fill: string; stem: string }) {
  return (
    <>
      <path d="M46 6 C 26 8, 10 26, 12 46 L 16 42 C 32 40, 46 26, 46 6 Z" fill={fill} />
      <path d="M8 50 L42 12" stroke={stem} strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round" />
    </>
  );
}

function Leaf({ x, y, r, fill = MINT, rx = 13 }: { x: number; y: number; r: number; fill?: string; rx?: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.42} fill={fill} transform={`rotate(${r} ${x} ${y})`} />;
}

/** The new place the birds fly to: a hill with the app, in its new look, on top. */
function NewPlace({ appDelay }: { appDelay?: number }) {
  return (
    <g>
      <path d="M600 200 C 660 152, 850 140, 960 158 V200 Z" fill={UBE100} />
      <path d="M560 200 C 650 178, 820 172, 960 184 V200 Z" fill={MINT_LIGHT} />
      <g transform="translate(756 96)">
        <g className={appDelay === undefined ? undefined : 'a-rise'} style={appDelay === undefined ? undefined : at(appDelay)}>
          <rect x={0} y={0} width={124} height={76} rx={8} fill="#ffffff" stroke={UBE200} strokeWidth={1.5} />
          <path d="M8 0 H30 V76 H8 A8 8 0 0 1 0 68 V8 A8 8 0 0 1 8 0 Z" fill="#f7f8fa" />
          <rect x={6} y={10} width={18} height={4} rx={2} fill="#d5d8e5" />
          <rect x={6} y={20} width={18} height={7} rx={2} fill={UBE100} />
          <rect x={6} y={20} width={2.5} height={7} fill={UBE500} />
          <rect x={6} y={33} width={18} height={4} rx={2} fill="#d5d8e5" />
          <rect x={6} y={43} width={14} height={4} rx={2} fill="#d5d8e5" />
          <rect x={38} y={9} width={40} height={6} rx={3} fill={UBE200} />
          <rect x={96} y={7} width={20} height={10} rx={3} fill={UBE500} />
          <rect x={38} y={24} width={78} height={20} rx={4} fill="none" stroke="#e9eaf2" strokeWidth={1.5} />
          <rect x={44} y={30} width={40} height={4} rx={2} fill="#e9eaf2" />
          <rect x={38} y={50} width={78} height={18} rx={4} fill="none" stroke="#e9eaf2" strokeWidth={1.5} />
          <rect x={44} y={56} width={52} height={4} rx={2} fill="#e9eaf2" />
        </g>
      </g>
    </g>
  );
}

/* ---------- The scenes ---------- */

function DawnScene({ id }: { id: string }) {
  const rays = [200, 225, 250, 270, 290, 315, 340];
  return (
    <>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={SUN} stopOpacity="0.6" />
          <stop offset="1" stopColor={SUN} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="a-fade" style={at(0.4)} cx={480} cy={176} r={170} fill={`url(#${id}-glow)`} />
      <g className="a-sun" style={at(0.1)}>
        <circle cx={480} cy={176} r={46} fill={GOLD} />
        <circle cx={474} cy={170} r={30} fill={SUN} />
      </g>
      <g stroke={SUN} strokeWidth={3} strokeLinecap="round">
        {rays.map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          return (
            <path
              key={deg}
              className="a-fade"
              style={at(1.6 + i * 0.08)}
              d={`M${(480 + Math.cos(a) * 62).toFixed(1)} ${(176 + Math.sin(a) * 62).toFixed(1)} L${(480 + Math.cos(a) * 80).toFixed(1)} ${(176 + Math.sin(a) * 80).toFixed(1)}`}
            />
          );
        })}
      </g>
      <path d="M0 170 C 160 142, 300 150, 440 160 S 760 140, 960 156 V200 H0 Z" fill={SLATE100} />
      <path d="M0 182 C 180 162, 360 176, 520 178 S 820 160, 960 176 V200 H0 Z" fill={UBE100} />
      <path d="M0 194 C 220 182, 480 192, 700 188 S 900 184, 960 190 V200 H0 Z" fill={UBE200} fillOpacity={0.7} />
      <path d="M160 122 C 210 114, 250 120, 300 112" fill="none" stroke={CLAY} strokeWidth={5} strokeLinecap="round" />
      <Leaf x={186} y={110} r={-30} />
      <Leaf x={292} y={102} r={-20} fill={MINT_DARK} />
      <Bird x={222} y={73} s={0.8} />
      <Song x={222} y={73} s={0.8} d={2.2} />
    </>
  );
}

function FeathersScene() {
  const feathers = [
    { fill: UBE200, stem: UBE500, r: 34 },
    { fill: UBE300, stem: UBE700, r: 12 },
    { fill: UBE500, stem: UBE800, r: 46 },
    { fill: UBE700, stem: UBE800, r: 20 },
    { fill: ORCHID500, stem: ORCHID700, r: 40 },
    { fill: GOLD, stem: CLAY, r: 8 },
  ];
  return (
    <>
      {feathers.map((f, i) => {
        const x = 255 + i * 90;
        return (
          <g key={f.fill}>
            <ellipse className="a-fade" style={at(i * 0.28 + 2)} cx={x + 28} cy={176} rx={28} ry={4} fill={UBE200} fillOpacity={0.4} />
            <g transform={`translate(${x} 116)`}>
              <g className="a-fall" style={at(i * 0.28, { '--dx': `${i % 2 ? -36 : 36}px` })}>
                <g transform={`rotate(${f.r} 28 28)`}>
                  <Feather fill={f.fill} stem={f.stem} />
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </>
  );
}

function PlumageScene() {
  return (
    <>
      <path d="M120 152 C 300 138, 520 156, 840 140" fill="none" stroke={CLAY} strokeWidth={7} strokeLinecap="round" />
      <path d="M250 148 q 16 -26 46 -34 M700 146 q 20 18 52 20" fill="none" stroke={CLAY} strokeWidth={4} strokeLinecap="round" />
      <Leaf x={300} y={112} r={-25} />
      <Leaf x={272} y={124} r={-50} fill={MINT_DARK} />
      <Leaf x={756} y={168} r={18} />
      <Leaf x={160} y={146} r={-10} fill={MINT_DARK} />
      <BirdOutline x={360} y={82} s={1.15} fadeOut={2.3} />
      <Bird x={360} y={82} s={1.15} paint={0.3} />
      <Bird x={590} y={93} s={1} flip colours={orchid} className="a-flyin" style={at(1.9, { '--fx': '-330px', '--fy': '-110px' })} />
      <Song x={360} y={82} s={1.15} d={3.6} />
      <Song x={590} y={93} s={1} flip d={4} colour={UBE200} />
    </>
  );
}

function TwigsScene() {
  const twigs = [
    'M408 132 Q 480 176 552 132',
    'M414 140 Q 480 170 548 136',
    'M405 128 Q 470 160 540 148',
    'M420 150 Q 490 168 556 128',
    'M430 158 Q 480 172 530 158',
    'M412 126 Q 450 140 500 134',
    'M470 136 Q 520 146 560 126',
    'M440 146 Q 480 154 520 146',
  ];
  // A dozen birds, the whole morning humming.
  const perched: { x: number; branch: number; s: number; flip?: boolean; c: Plumage }[] = [
    { x: 60, branch: 147, s: 0.6, c: sky },
    { x: 160, branch: 144, s: 0.7, c: orchid },
    { x: 270, branch: 149, s: 0.6, c: mint },
    { x: 350, branch: 147, s: 0.66, c: ube },
    { x: 650, branch: 137, s: 0.66, flip: true, c: gold },
    { x: 740, branch: 129, s: 0.6, flip: true, c: plum },
    { x: 830, branch: 122, s: 0.7, flip: true, c: ube },
    { x: 915, branch: 119, s: 0.56, flip: true, c: orchid },
    { x: 590, branch: 130, s: 0.55, flip: true, c: sky },
  ];
  return (
    <>
      <path d="M0 150 C 160 140, 300 152, 400 146" fill="none" stroke={CLAY} strokeWidth={6} strokeLinecap="round" />
      <path d="M960 118 C 820 116, 700 130, 590 142" fill="none" stroke={CLAY} strokeWidth={6} strokeLinecap="round" />
      <path d="M370 172 C 440 162, 520 164, 610 154" fill="none" stroke={CLAY} strokeWidth={6} strokeLinecap="round" />
      <Leaf x={120} y={134} r={-20} />
      <Leaf x={784} y={110} r={-30} fill={MINT_DARK} />
      <Leaf x={390} y={160} r={20} />
      <path className="a-fade" style={at(2.1)} d="M402 130 Q 480 184 558 130 Z" fill={CLAY} />
      {twigs.map((d, i) => (
        <path
          key={d}
          className="a-draw"
          style={at(0.3 + i * 0.2)}
          pathLength={1}
          d={d}
          fill="none"
          stroke={i % 2 ? CLAY_LIGHT : CLAY}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      ))}
      <path className="a-draw" style={at(2)} pathLength={1} d="M400 130 L 560 128" fill="none" stroke={CLAY_DARK} strokeWidth={6} strokeLinecap="round" />
      {perched.map((b, i) => (
        <Bird
          key={b.x}
          x={b.x}
          y={b.branch - 55 * b.s}
          s={b.s}
          flip={b.flip}
          colours={b.c}
          className="a-pop"
          style={at(0.4 + i * 0.16)}
        />
      ))}
      <g className="a-pop" style={at(1.9)}>
        <Chevron x={292} y={42} stroke={UBE500} />
        <path d="M304 56 l 14 6" stroke={CLAY_LIGHT} strokeWidth={3} strokeLinecap="round" />
      </g>
      <g className="a-pop" style={at(2.1)}>
        <Chevron x={640} y={34} stroke={ORCHID500} s={0.85} />
        <path d="M650 47 l -12 7" stroke={CLAY} strokeWidth={3} strokeLinecap="round" />
      </g>
      <g className="a-pop" style={at(2.3)}>
        <Chevron x={506} y={22} stroke={UBE700} s={0.65} />
      </g>
      <Song x={160} y={144 - 55 * 0.7} s={0.7} d={2.6} />
      <Song x={350} y={147 - 55 * 0.66} s={0.66} d={2.9} colour={UBE200} />
      <Song x={830} y={122 - 55 * 0.7} s={0.7} flip d={3.1} />
    </>
  );
}

function FlightScene() {
  const flock: { x: number; y: number; s: number; c: string }[] = [
    { x: 520, y: 92, s: 0.9, c: UBE500 },
    { x: 566, y: 60, s: 0.75, c: ORCHID500 },
    { x: 604, y: 104, s: 0.7, c: UBE700 },
    { x: 630, y: 34, s: 0.85, c: MINT_DARK },
    { x: 668, y: 78, s: 0.65, c: UBE300 },
    { x: 700, y: 46, s: 0.6, c: SLATE400 },
    { x: 486, y: 50, s: 0.6, c: ORCHID700 },
    { x: 724, y: 18, s: 0.55, c: UBE500 },
    { x: 452, y: 112, s: 0.55, c: GOLD },
  ];
  return (
    <>
      <path d="M0 122 C 90 112, 170 118, 250 110" fill="none" stroke={CLAY} strokeWidth={6} strokeLinecap="round" />
      <Leaf x={60} y={108} r={-20} />
      <Leaf x={226} y={98} r={-35} fill={MINT_DARK} />
      <g transform="translate(118 50) scale(1.6)">
        <path d="M3 28 Q 28 60 53 28 Z" fill={CLAY} />
        <path d="M8 33 Q 28 42 48 33 M13 41 Q 28 48 43 41" fill="none" stroke={CLAY_LIGHT} strokeWidth={2.5} strokeLinecap="round" />
        <path d="M2 28 L54 28" stroke={CLAY_DARK} strokeWidth={4} strokeLinecap="round" />
      </g>
      <NewPlace appDelay={1.8} />
      <g className="a-migrate" style={at(0.2)}>
        {flock.map((b, i) => (
          <Chevron key={`${b.x}-${b.y}`} x={b.x} y={b.y} s={b.s} stroke={b.c} flap={i * 0.07} />
        ))}
      </g>
    </>
  );
}

function FledglingsScene() {
  return (
    <>
      <NewPlace />
      <Chevron x={820} y={30} stroke={UBE500} s={0.6} />
      <Chevron x={860} y={62} stroke={ORCHID500} s={0.5} />
      <path d="M240 170 C 380 160, 560 166, 720 152" fill="none" stroke={CLAY} strokeWidth={6} strokeLinecap="round" />
      <Leaf x={300} y={160} r={-20} fill={MINT_DARK} />
      <Leaf x={640} y={148} r={-30} />
      <Bird x={300} y={161 - 55 * 0.9} s={0.9} colours={ube} />
      {/* Eggs sit in the nest, drawn before its front so the rim covers them. */}
      <g>
        <ellipse cx={448} cy={130} rx={16} ry={20} fill={UBE100} />
        <circle cx={444} cy={124} r={1.8} fill={UBE300} fillOpacity={0.6} />
        <circle cx={452} cy={136} r={1.4} fill={UBE300} fillOpacity={0.6} />
        <ellipse cx={514} cy={130} rx={16} ry={20} fill={ORCHID100} />
        <circle cx={510} cy={126} r={1.6} fill={ORCHID500} fillOpacity={0.45} />
        <circle cx={518} cy={137} r={1.8} fill={ORCHID500} fillOpacity={0.45} />
      </g>
      {/* The middle egg wobbles, cracks, its top tips off and a fledgling looks out. */}
      <g className="a-wobble" style={at(0.4)}>
        <g className="a-rise" style={at(3.3)}>
          <circle cx={481} cy={104} r={11} fill={UBE300} />
          <circle cx={485} cy={101} r={1.8} fill={UBE800} />
          <path d="M491 102 L499 104.5 L491 107 Z" fill={GOLD} />
        </g>
        <path d="M468 116 L473 112 L478 116 L483 112 L488 116 L494 113 A 17 21 0 1 1 468 116 Z" fill={MINT_LIGHT} />
        <path
          className="a-draw"
          style={at(2.6)}
          pathLength={1}
          d="M468 116 L473 112 L478 116 L483 112 L488 116 L494 113"
          fill="none"
          stroke={MINT_DARK}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path className="ds-shell" style={at(3.2)} d="M468 116 A 17 21 0 0 1 494 113 L488 116 L483 112 L478 116 L473 112 Z" fill={MINT_LIGHT} />
      </g>
      <path d="M402 140 Q 480 192 558 140 Z" fill={CLAY} />
      <path d="M412 150 Q 480 170 548 150 M424 162 Q 480 178 536 162" fill="none" stroke={CLAY_LIGHT} strokeWidth={3} strokeLinecap="round" />
      <path d="M398 140 L 562 140" stroke={CLAY_DARK} strokeWidth={6} strokeLinecap="round" />
      <Song x={300} y={161 - 55 * 0.9} s={0.9} d={4} />
    </>
  );
}

const scenes = {
  dawn: DawnScene,
  feathers: FeathersScene,
  plumage: PlumageScene,
  twigs: TwigsScene,
  flight: FlightScene,
  fledglings: FledglingsScene,
} as const;

export type SceneName = keyof typeof scenes;

/** A drawing that opens a section. It plays once, when it scrolls into view. */
export function Scene({ name }: { name: SceneName }) {
  const ref = useRef<SVGSVGElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPlay(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Drawing = scenes[name] as (props: { id: string }) => ReactNode;
  return (
    <svg
      ref={ref}
      className="ds-scene"
      data-play={play ? '' : undefined}
      viewBox="0 0 960 200"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <Drawing id={`scene-${name}`} />
    </svg>
  );
}

/* ---------- The night hero ---------- */

/** Stars placed by a fixed seed, so the server and the browser draw the same sky. */
function stars(count: number) {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => ({
    x: 360 + rand() * 840,
    y: 160 + rand() * 250,
    r: 0.8 + rand() * 1.4,
    o: 0.35 + rand() * 0.55,
    twinkle: i % 9 === 0,
  }));
}
const heroStars = stars(70);

/** Before dawn: stars and a moon above a rising sun, and one bird singing on a branch. */
export function NightSky() {
  return (
    <>
      <svg className="ds-night-stars" viewBox="0 150 1200 370" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
        {heroStars.map((s, i) => (
          <circle
            key={i}
            cx={s.x.toFixed(1)}
            cy={s.y.toFixed(1)}
            r={s.r.toFixed(2)}
            fill="#ffffff"
            fillOpacity={s.o.toFixed(2)}
            className={s.twinkle ? 'a-twinkle' : undefined}
            style={s.twinkle ? at((i % 5) * 0.6) : undefined}
          />
        ))}
      </svg>
      <svg className="ds-night-art" viewBox="0 150 1200 370" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
        <path d="M1110 176 a 40 40 0 1 0 35 63 a 31 31 0 1 1 -35 -63 Z" fill={SLATE100} fillOpacity={0.9} />
        <path d="M0 470 Q 380 430 760 462 T 1200 448 V520 H0 Z" fill="#1a1230" />
        <path d="M1200 330 C 1080 336, 980 360, 820 392" fill="none" stroke="#2a1a2e" strokeWidth={12} strokeLinecap="round" />
        <path d="M1060 344 q -26 -36 -16 -80 M900 376 q 10 34 52 46" fill="none" stroke="#2a1a2e" strokeWidth={7} strokeLinecap="round" />
        <Leaf x={1044} y={262} r={-60} fill="#3a7f62" rx={24} />
        <Leaf x={952} y={424} r={20} fill={MINT_DARK} rx={22} />
        <Leaf x={850} y={384} r={-15} fill="#3a7f62" rx={20} />
        <Bird x={880} y={318} s={1.05} colours={{ body: UBE700, wing: ORCHID700, tail: UBE800 }} />
        <Bird x={975} y={262} s={1.5} />
        <Song x={975} y={262} s={1.5} d={0.9} />
      </svg>
    </>
  );
}
