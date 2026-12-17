'use client';

import { useEffect, useRef, useState } from 'react';
import { Frame, MessageCircle, MousePointer2, Type } from 'lucide-react';
import { Link, ToggleButton } from 'react-aria-components';
import { siteBasePath } from '@/lib/siteBasePath';
import { playToolSound } from '@/lib/toolSound';
import { ArrowDownIcon } from '@/components/ui/arrow-down';
import { FileTextIcon } from '@/components/ui/file-text';
import { GithubIcon } from '@/components/ui/github';
import { LinkedinIcon } from '@/components/ui/linkedin';
import { IconLink, type AnimatedIcon } from './IconLink';
import { TilePortrait } from './TilePortrait';
import { HERO_ENTERED, step } from '@/lib/heroEntrance';

const links: { label: string; href: string; Icon: AnimatedIcon; external?: boolean }[] = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/zhanglux',
    Icon: LinkedinIcon as AnimatedIcon,
    external: true,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/zhanglux',
    Icon: GithubIcon as AnimatedIcon,
    external: true,
  },
];

/**
 * Scroll to the work section without adding #work to the address, so a refresh
 * or a copied link still opens at the top of the page.
 */
function scrollToWork(event: React.MouseEvent<Element>) {
  const work = document.getElementById('work');
  if (!work) {
    return; // fall back to the plain #work link
  }
  event.preventDefault();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  work.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

/** The live size of an element, rounded to whole pixels. Null until measured. */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize?.[0];
      const w = Math.round(box ? box.inlineSize : entry.contentRect.width);
      const h = Math.round(box ? box.blockSize : entry.contentRect.height);
      setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/** A square selection handle on one corner of the frame. */
function Handle({ className }: { className: string }) {
  return <span className={`absolute size-2 border-2 border-primary bg-background ${className}`} />;
}

/** A collaborator's pointer with a name tag, like a multiplayer design canvas. Decoration only. */
function Cursor({
  name,
  tone,
  active = false,
  className,
}: {
  name: string;
  tone: 'slate' | 'plum';
  /** Grows a little while the toolbar's pointer tool points it out. */
  active?: boolean;
  className: string;
}) {
  const fill = tone === 'slate' ? 'fill-primary' : 'fill-primary-strong';
  const tag = tone === 'slate' ? 'bg-primary' : 'bg-primary-strong';
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute origin-top-left items-start gap-0.5 transition-transform duration-150 ${active ? 'motion-safe:scale-125' : ''} ${className}`}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" className="shrink-0">
        <path
          d="M2 2 L17 9 L10 11 L7 18 Z"
          className={`${fill} stroke-background`}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`mt-3.5 rounded-chip px-2 font-mono text-2xs leading-5 text-primary-foreground ${tag}`}>
        {name}
      </span>
    </div>
  );
}

type Tool = 'pointer' | 'frame' | 'text' | 'comment';

/** The toolbar's tools. Each one points out a matching piece of the hero. */
const TOOLS: { id: Tool; Icon: typeof Frame; className?: string }[] = [
  { id: 'pointer', Icon: MousePointer2 },
  { id: 'frame', Icon: Frame },
  { id: 'text', Icon: Type },
  // The comment sits beside the frame, which is only there from the lg breakpoint.
  { id: 'comment', Icon: MessageCircle, className: 'hidden lg:flex' },
];

/** The lift and plum ring a piece gets while its tool is on. */
const POP = 'motion-safe:scale-[1.03] ring-2 ring-primary-strong ring-offset-2 ring-offset-background';

/** `onPortraitAssembled` fires once, when the portrait's tiles have landed. */
export function HomeHero({ onPortraitAssembled }: { onPortraitAssembled?: () => void }) {
  const [frameRef, frameSize] = useSize<HTMLDivElement>();
  // A tool is on while the pointer is over it, or after it is pressed (press again to turn it off).
  const [hovered, setHovered] = useState<Tool | null>(null);
  const [pinned, setPinned] = useState<Tool | null>(null);
  const tool = hovered ?? pinned;
  // The hero comes in one piece after another (see globals.css): the frame, the
  // sticky note, the flow, the comment. Then the portrait assembles, and when it is
  // whole, "See my work" nudges. In a tab where it has played, the hero is in place
  // at once and the portrait assembles straight away, with no nudge.
  const headerRef = useRef<HTMLElement>(null);
  const [portraitGo, setPortraitGo] = useState(false);
  const [nudge, setNudge] = useState(false);
  const playedHere = useRef(false);
  useEffect(() => {
    const header = headerRef.current;
    if (!header || document.documentElement.classList.contains(HERO_ENTERED)) {
      setPortraitGo(true);
      return;
    }
    playedHere.current = true;
    // The entrance runs in CSS from the first paint, so some or all of it may have
    // ended before this runs. A piece that was cut short counts as ended too.
    const entrance = header
      .getAnimations({ subtree: true })
      .filter((a) => a instanceof CSSAnimation && a.animationName.startsWith('hero-'));
    let cancelled = false;
    Promise.allSettled(entrance.map((a) => a.finished)).then(() => {
      if (!cancelled) {
        setPortraitGo(true);
      }
    });
    return () => {
      cancelled = true;
      // Coming back without a reload keeps the same <html>, so mark it there too.
      if (playedHere.current && sessionStorage.getItem(HERO_ENTERED)) {
        document.documentElement.classList.add(HERO_ENTERED);
      }
    };
  }, []);

  const handlePortraitAssembled = () => {
    if (playedHere.current) {
      setNudge(true);
      try {
        sessionStorage.setItem(HERO_ENTERED, '1');
      } catch {
        // Storage is blocked: the entrance plays again next time, which is fine.
      }
    }
    onPortraitAssembled?.();
  };

  return (
    <header ref={headerRef} data-tiles-hover className="relative overflow-x-clip px-6 pt-20 pb-14 md:pt-28 md:pb-20">
      {/* Who is on the canvas: the portrait as an avatar, top right. */}
      <div className="pointer-events-none absolute inset-x-6 top-4 md:top-5">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-2">
          <TilePortrait
            src={`${siteBasePath}/portrait.webp`}
            alt="Portrait of Lu Zhang"
            className="pointer-events-auto size-12 md:size-24"
            play={portraitGo}
            onAssembled={handlePortraitAssembled}
          />
          <span aria-hidden className="font-mono text-2xs text-muted-foreground">
            3 here
          </span>
        </div>
      </div>

      {/* A design tool's toolbar. A toy for pointer users: each tool points out its piece
          of the hero. It adds no content, so it is hidden from screen readers and left
          out of the tab order, and keyboard users start at "See my work". */}
      <div
        aria-hidden
        data-tiles-quiet
        style={step(0)}
        className="hero-fade absolute left-1/2 top-5 z-10 hidden -translate-x-1/2 items-center gap-1 rounded-card border border-border bg-surface p-1.5 shadow-panel md:flex"
      >
        {TOOLS.map(({ id, Icon, className = 'flex' }) => {
          // With nothing on, the pointer tool looks picked, as in a design tool at rest.
          const lit = tool === id || (tool === null && id === 'pointer');
          return (
            <ToggleButton
              key={id}
              excludeFromTabOrder
              isSelected={pinned === id}
              onChange={(on) => {
                setPinned(on ? id : null);
                playToolSound(on ? 'on' : 'off');
              }}
              onHoverStart={() => setHovered(id)}
              onHoverEnd={() => setHovered((now) => (now === id ? null : now))}
              className={`${className} size-9 cursor-pointer items-center justify-center rounded-control outline-none transition-colors data-pressed:translate-y-px ${
                lit ? 'bg-primary text-primary-foreground' : 'text-foreground data-hovered:bg-tint'
              }`}
            >
              <Icon size={16} aria-hidden />
            </ToggleButton>
          );
        })}
        <span aria-hidden className="mx-1 h-6 w-px bg-border" />
        <span aria-hidden className="px-2.5 font-mono text-2xs text-muted-foreground">100%</span>
      </div>

      <div className="relative max-w-7xl mx-auto flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-15">
        {/* The hero copy, drawn as a selected frame on a design canvas. */}
        <div
          style={step(0, 'left', -0.5)}
          className="hero-enter relative w-full max-w-170 lg:w-170 lg:shrink-0"
        >
          <p aria-hidden className="mb-1.5 font-mono text-2xs text-primary">
            Home / Hero
          </p>
          <div
            ref={frameRef}
            data-tiles-quiet
            className={`relative space-y-5 border-2 border-primary bg-background p-6 transition duration-150 md:p-12 ${
              tool === 'frame' ? 'motion-safe:scale-[1.03] ring-2 ring-primary-strong ring-offset-2 ring-offset-background shadow-card-hover' : 'shadow-panel'
            }`}
          >
            <span aria-hidden>
              <Handle className="-left-1 -top-1" />
              <Handle className="-right-1 -top-1" />
              <Handle className="-left-1 -bottom-1" />
              <Handle className="-right-1 -bottom-1" />
            </span>

            <p className="font-mono text-sm text-muted-foreground">London, UK</p>
            <div className="relative w-fit">
              {/* The name's type style, shown by the toolbar's text tool. */}
              {tool === 'text' && (
                <span
                  aria-hidden
                  className="absolute left-full top-1/2 ml-4 -translate-y-1/2 whitespace-nowrap rounded-chip bg-primary-strong px-2 font-mono text-2xs leading-5 text-primary-foreground"
                >
                  JetBrains Mono · 48px · 600
                </span>
              )}
              <h1
                className={`text-3xl md:text-5xl font-semibold leading-tight tracking-tight outline-offset-4 outline-primary-strong ${
                  tool === 'text' ? 'outline-2 outline-dashed' : ''
                }`}
              >
                Lu Zhang
              </h1>
            </div>
            <p className="text-xl md:text-2xl leading-snug text-foreground">
              Senior Product Designer who ships code.
            </p>
            <p className="text-base leading-7 text-foreground">
              I design AI-powered search and intelligence products at Signal AI, and prototype
              them in React so design and engineering work from the same thing. Previously
              UX Designer at Springer Nature.
            </p>
            <nav
              aria-label="Contact"
              className="flex flex-wrap items-center gap-3 pt-2 text-sm">
              <IconLink
                href="#work"
                label="See my work"
                Icon={ArrowDownIcon as AnimatedIcon}
                variant="primary"
                iconAfter
                nudge={nudge}
                onClick={scrollToWork}
              />
              <IconLink
                href={`${siteBasePath}/Lu-Zhang-CV.pdf`}
                label="CV"
                Icon={FileTextIcon as AnimatedIcon}
                external
              />
              {links.map((link) => (
                <IconLink key={link.label} {...link} />
              ))}
            </nav>

            {/* A collaborator's pointer inside the frame, beside the name. */}
            <Cursor name="Engineer" tone="slate" active={tool === 'pointer'} className="hidden md:flex right-10 top-24" />

            {/* The frame's live size, as a design tool shows it. */}
            {frameSize && (
              <span
                aria-hidden
                className="absolute right-3 -bottom-8 rounded-chip bg-primary px-2 font-mono text-2xs leading-5 text-primary-foreground"
              >
                {frameSize.w} × {frameSize.h}
              </span>
            )}
          </div>
        </div>

        {/* Beside the frame: the sticky note, then the flow and a comment. */}
        <div className="@container relative hidden flex-col gap-8 lg:mt-6 lg:flex lg:min-w-0 lg:flex-1">
          <div style={step(1, 'top', 2)} className="hero-enter relative self-start">
            <p
              data-tiles-quiet
              className={`w-64 max-w-full rotate-2 rounded-chip bg-pink-soft p-4 text-sm text-primary-strong shadow-card-hover transition duration-150 ${tool === 'pointer' ? POP : ''}`}
            >
              What do customers actually ask? Start there, not with the query builder.
            </p>
            <Cursor name="Designer" tone="plum" active={tool === 'pointer'} className="flex right-2 -bottom-7" />
          </div>

          {/* A small flow that links to the case study it comes from. */}
          <Link
            href={`${siteBasePath}/the-search-evolution`}
            data-tiles-quiet
            style={step(2, 'right', -1)}
            className="hero-enter group hidden w-85 space-y-2.5 @[340px]:block rounded-card outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-4 data-focus-visible:outline-primary"
          >
            <span className="block font-mono text-2xs text-muted-foreground">
              Flow · Redesigning search
            </span>
            <span className="flex items-center gap-2 font-mono text-2xs">
              <span className="flex h-18 flex-1 flex-col gap-1.5 rounded-control border border-border bg-surface p-2">
                Question
                <span aria-hidden className="h-1.5 w-3/4 rounded-full bg-muted" />
                <span aria-hidden className="h-1.5 w-1/2 rounded-full bg-muted" />
              </span>
              <span aria-hidden className="text-primary">→</span>
              <span className="flex h-18 flex-1 flex-col gap-1.5 rounded-control border border-border bg-surface p-2">
                Prototype
                <span aria-hidden className="h-5 rounded-chip bg-primary/15" />
              </span>
              <span aria-hidden className="text-primary">→</span>
              <span className="flex h-18 flex-1 flex-col gap-1.5 rounded-control border-2 border-primary-strong bg-surface p-2 text-primary-strong">
                Shipped
                <span className="whitespace-nowrap text-foreground">24.8k searches</span>
              </span>
            </span>
            <span className="block font-mono text-2xs text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors group-data-hovered:decoration-foreground">
              Read the case study →
            </span>
          </Link>

          {/* A comment pinned to the canvas. */}
          <div
            style={step(3, 'bottom', 1.5)}
            className={`hero-enter flex w-80 max-w-full origin-left items-start gap-2.5 transition-transform duration-150 ${tool === 'comment' ? 'motion-safe:scale-[1.03]' : ''}`}
          >
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full rounded-bl-chip bg-primary-strong font-mono text-2xs font-semibold text-primary-foreground"
            >
              PM
            </span>
            <p
              data-tiles-quiet
              className={`rounded-card border border-border bg-surface px-3.5 py-2.5 text-sm transition duration-150 ${tool === 'comment' ? 'ring-2 ring-primary-strong ring-offset-2 ring-offset-background shadow-card-hover' : ''}`}
            >
              <span className="sr-only">Comment from a product manager: </span>
              Support and sales spent <strong className="font-semibold">7,560 hours</strong> logged
              into customer accounts last year. <span aria-hidden>🤯</span> Let’s fix that.{' '}
              <span aria-hidden>🛠️</span>
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
