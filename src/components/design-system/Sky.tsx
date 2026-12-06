'use client';

import { useEffect, useRef } from 'react';
import './sky.css';

/** Small four-point sparkles: the stars in the margins. */
function Sparkle({ x, y, s = 1, fill = '#9782ff', o = 0.6 }: { x: number; y: number; s?: number; fill?: string; o?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -7 L1.6 -1.6 L7 0 L1.6 1.6 L0 7 L-1.6 1.6 L-7 0 L-1.6 -1.6 Z"
      fill={fill}
      fillOpacity={o}
    />
  );
}

function Chevron({ x, y, stroke, s = 1 }: { x: number; y: number; stroke: string; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 6 Q 9 -3 18 6 Q 27 -3 36 6"
      fill="none"
      stroke={stroke}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/**
 * The fixed sky behind the case study. `stops` are the ids of the sections where each
 * new sky begins: the colour changes over about one screen before each of them.
 */
export function SkyBackdrop({ stops }: { stops: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const key = stops.join(',');

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ids = key.split(',');
    let marks: number[] = [];
    let frame = 0;
    let lastI = -1;

    const measure = () => {
      const y = window.scrollY;
      marks = ids.map((id) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + y : Number.POSITIVE_INFINITY;
      });
    };

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const line = window.scrollY + vh * 0.6;
      const span = vh * 1.1;
      const t = marks.reduce((sum, m) => sum + smooth((line - (m - span)) / span), 0);
      const i = Math.min(ids.length - 1, Math.floor(t));
      if (i !== lastI) {
        root.dataset.i = String(i);
        lastI = i;
      }
      root.style.setProperty('--t', t.toFixed(3));
      root.style.setProperty('--f', (t - i).toFixed(3));
      root.style.setProperty('--s', Math.min(1, Math.max(0, (t - 0.5) / 2.3)).toFixed(3));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [key]);

  return (
    <div ref={ref} className="ds-sky" data-i="0" aria-hidden="true">
      <div className="ds-sky-base" />
      <div className="ds-sky-over" />

      <svg className="ds-sky-edge ds-sky-left" viewBox="0 0 160 900" preserveAspectRatio="xMidYMin slice">
        <g className="ds-sky-stars">
          <Sparkle x={40} y={70} s={0.9} />
          <Sparkle x={118} y={180} s={0.6} fill="#bdafff" o={0.9} />
          <Sparkle x={66} y={290} s={1.2} o={0.45} />
          <Sparkle x={128} y={420} s={0.7} fill="#af46b4" o={0.4} />
          <Sparkle x={36} y={520} s={0.6} fill="#bdafff" o={0.9} />
          <Sparkle x={96} y={760} s={0.8} o={0.4} />
        </g>
        <path
          className="ds-sky-moon"
          d="M86 96 a 30 30 0 1 0 26 47 a 23 23 0 1 1 -26 -47 Z"
          fill="#bccbf5"
          fillOpacity={0.9}
        />
        <g className="ds-sky-branch">
          <path d="M0 640 C 50 628, 100 640, 150 622" fill="none" stroke="#874924" strokeWidth={5} strokeLinecap="round" />
          <path d="M70 634 q 10 -20 32 -26" fill="none" stroke="#874924" strokeWidth={3} strokeLinecap="round" />
          <ellipse cx={104} cy={604} rx={13} ry={5.5} fill="#68c4a3" transform="rotate(-25 104 604)" />
          <ellipse cx={40} cy={628} rx={12} ry={5} fill="#4fa182" transform="rotate(-15 40 628)" />
          <ellipse cx={132} cy={640} rx={12} ry={5} fill="#68c4a3" transform="rotate(25 132 640)" />
        </g>
      </svg>

      <svg className="ds-sky-edge ds-sky-right" viewBox="0 0 160 900" preserveAspectRatio="xMidYMin slice">
        <g className="ds-sky-stars">
          <Sparkle x={110} y={60} s={0.7} fill="#bdafff" o={0.9} />
          <Sparkle x={40} y={150} s={1.1} o={0.5} />
          <Sparkle x={124} y={330} s={0.6} />
          <Sparkle x={58} y={470} s={0.8} fill="#af46b4" o={0.4} />
          <Sparkle x={112} y={620} s={1} fill="#bdafff" o={0.8} />
          <Sparkle x={44} y={820} s={0.6} o={0.5} />
        </g>
        <g className="ds-sky-birds">
          <Chevron x={30} y={250} stroke="#6446ff" />
          <Chevron x={92} y={222} stroke="#af46b4" s={0.75} />
          <Chevron x={70} y={290} stroke="#3b25a8" s={0.6} />
        </g>
      </svg>

      <div className="ds-sky-sun">
        <div className="ds-sky-sun-body">
          <div className="ds-sky-sun-glow" />
          <div className="ds-sky-sun-disc" />
        </div>
      </div>
    </div>
  );
}
