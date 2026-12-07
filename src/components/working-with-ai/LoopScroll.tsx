'use client';

// Scrolling through the loop on the "How I work with AI" page. A dashed line draws
// from card to card as you scroll. When it reaches a card, the card's dot fills and
// its contents unfold, once. Scroll back and only the line rewinds.
//
// Safe by default: the HTML has every card open. On load, JavaScript closes only the
// cards below the screen. A card named in the URL, every card above it, and any card
// that gets keyboard focus open at once. Under reduced motion everything stays open
// and every line is drawn.

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { StageId } from './content';
import { LoopTracker } from './LoopTracker';
import './loop-scroll.css';

export type FoldState = 'open' | 'closed';

interface CardState {
  fold: FoldState;
  /** Opened by a link or by focus: skip the unfold animation. */
  instant: boolean;
}

/** How far down the screen the "pen" sits that draws the line. */
const PEN = 0.7;
/** How far down the screen a card must be to count as the one you're reading. */
const READING = 0.5;
/** How far above the first card its line starts, in pixels. */
const FIRST_LEAD = 64;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => window.matchMedia('(min-width: 768px)').matches;

export function LoopScroll({ stages, children }: { stages: StageId[]; children: ReactNode[] }) {
  const items = Children.toArray(children);
  const [cards, setCards] = useState<CardState[]>(() => items.map(() => ({ fold: 'open', instant: false })));
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const segRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ids = useRef<string[]>([]);
  /** The last card whose dot the pen has passed, or -1. Drives the tracker. */
  const [current, setCurrent] = useState(-1);
  /** Whether the tracker shows: after the hero loop, before "What's next". */
  const [trackerOn, setTrackerOn] = useState(false);

  /** Open card `i`, and with `andAbove` every card before it too. */
  const open = useCallback((i: number, instant: boolean, andAbove = false) => {
    setCards((prev) =>
      prev.map((c, j) =>
        (andAbove ? j <= i : j === i) && c.fold === 'closed' ? { fold: 'open', instant } : c,
      ),
    );
  }, []);

  /** Size each line to run from the previous dot (or the gap above) to this card's dot. */
  const measure = useCallback(() => {
    const md = wide();
    itemRefs.current.forEach((item, i) => {
      const seg = segRefs.current[i];
      if (!item || !seg) return;
      const dotTop = parseFloat(getComputedStyle(item).getPropertyValue('--dot-top')) || 0;
      const prev = itemRefs.current[i - 1];
      const start = !prev
        ? item.offsetTop - FIRST_LEAD
        : md
          ? prev.offsetTop + dotTop
          : prev.offsetTop + prev.offsetHeight;
      seg.style.height = `${Math.max(0, item.offsetTop + dotTop - start)}px`;
    });
  }, []);

  /** Work out where the reader is in the loop, for the tracker. */
  const locate = useCallback(() => {
    const pen = window.innerHeight * PEN;
    // A stage counts as "yours" once its card reaches the middle of the screen, so the
    // tracker doesn't move on while you're still reading the card above.
    const reading = window.innerHeight * READING;
    let at = -1;
    itemRefs.current.forEach((item, i) => {
      if (!item) return;
      const dotTop = parseFloat(getComputedStyle(item).getPropertyValue('--dot-top')) || 0;
      if (item.getBoundingClientRect().top + dotTop <= reading) at = i;
    });
    setCurrent(at);
    const loop = document.getElementById('loop');
    const next = document.getElementById('whats-next');
    const pastLoop = loop ? loop.getBoundingClientRect().bottom <= 0 : true;
    const beforeNext = next ? next.getBoundingClientRect().top > pen : true;
    setTrackerOn(pastLoop && beforeNext);
  }, []);

  /** Draw each line up to the pen, and open each card the line has reached. */
  const draw = useCallback(() => {
    const pen = window.innerHeight * PEN;
    if (reducedMotion()) return;
    itemRefs.current.forEach((item, i) => {
      const seg = segRefs.current[i];
      if (!item || !seg) return;
      // The line is scaled while it draws, so take its full height from layout, not its box.
      const top = seg.getBoundingClientRect().top;
      const height = seg.offsetHeight;
      const p = height ? Math.min(1, Math.max(0, (pen - top) / height)) : pen >= top ? 1 : 0;
      seg.style.setProperty('--p', String(Number(p.toFixed(3))));
      if (p >= 1) {
        item.setAttribute('data-reached', '');
        if (item.dataset.fold === 'closed') open(i, false);
      } else {
        item.removeAttribute('data-reached');
      }
    });
  }, [open]);

  // On load: close the cards below the screen, unless a link or reduced motion says not to.
  useEffect(() => {
    ids.current = itemRefs.current.map((el) => el?.querySelector('article')?.id ?? '');
    measure();
    if (reducedMotion()) {
      itemRefs.current.forEach((item, i) => {
        segRefs.current[i]?.style.setProperty('--p', '1');
        item?.setAttribute('data-reached', '');
      });
      return;
    }
    const target = ids.current.indexOf(decodeURIComponent(window.location.hash.slice(1)));
    setCards((prev) =>
      prev.map((c, i) => {
        const item = itemRefs.current[i];
        const below = item ? item.getBoundingClientRect().top > window.innerHeight : false;
        return i > target && below ? { fold: 'closed', instant: false } : c;
      }),
    );
  }, [measure]);

  // While scrolling: draw the line and move the tracker. Links within the page open
  // their card at once. Under reduced motion only the tracker moves.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        draw();
        locate();
      });
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    const onHash = () => {
      const i = ids.current.indexOf(decodeURIComponent(window.location.hash.slice(1)));
      if (i >= 0) open(i, true, true);
    };
    onResize();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('hashchange', onHash);
    const observer = new ResizeObserver(onResize);
    itemRefs.current.forEach((el) => el && observer.observe(el));
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', onHash);
      observer.disconnect();
    };
  }, [draw, locate, measure, open]);

  return (
    <div>
      <LoopTracker current={current} visible={trackerOn} />
      {items.map((child, i) => (
        <div key={stages[i]}>
          <div className="wwai-gap" aria-hidden="true" />
          <div
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="wwai-item"
            data-stage={stages[i]}
            data-fold={cards[i]?.fold ?? 'open'}
            data-instant={cards[i]?.instant ? '' : undefined}
            onFocus={() => cards[i]?.fold === 'closed' && open(i, true)}
          >
            <span
              ref={(el) => {
                segRefs.current[i] = el;
              }}
              className="wwai-seg"
              aria-hidden="true"
            />
            <span className="wwai-dot" aria-hidden="true" />
            {child}
          </div>
        </div>
      ))}
    </div>
  );
}
