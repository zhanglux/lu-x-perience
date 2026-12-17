'use client';

import { useEffect, useRef } from 'react';
import { Link } from 'react-aria-components';
import { BUTTON_SIZES, BUTTON_VARIANTS } from './Button';

type AnimatedIconHandle = {
  startAnimation: () => void;
  stopAnimation: () => void;
};

export type AnimatedIcon = React.ForwardRefExoticComponent<
  { size?: number; className?: string } & React.RefAttributes<AnimatedIconHandle>
>;

interface IconLinkProps {
  href: string;
  label: string;
  Icon: AnimatedIcon;
  /** `primary` is the filled button; `secondary` is the outlined one. */
  variant?: 'primary' | 'secondary';
  external?: boolean;
  /** Put the icon after the label (for directional icons like an arrow). */
  iconAfter?: boolean;
  /** Gets the native click, so a caller can preventDefault (as the smooth scroll does). */
  onClick?: (event: React.MouseEvent<Element>) => void;
  /** When this turns on, the icon dips down a few times to draw the eye. */
  nudge?: boolean;
}

/** How often the nudge plays, the gap between plays, and how long one play takes. */
const NUDGE_PLAYS = 3;
const NUDGE_GAP_MS = 1800;
const NUDGE_DIP_MS = 600;
/** One play: the icon dips down one spacing step and springs back, twice. */
const NUDGE_DIP: Keyframe[] = ['0 0', '0 var(--space-1)', '0 0', '0 var(--space-1)', '0 0'].map(
  (translate) => ({ translate, easing: 'ease-in-out' }),
);

/**
 * A link styled as a button with an animated icon, built on React Aria's Link.
 * The icon plays while the whole button is hovered or focused, not just the glyph.
 */
export function IconLink({
  href,
  label,
  Icon,
  variant = 'secondary',
  external,
  iconAfter,
  onClick,
  nudge = false,
}: IconLinkProps) {
  const iconRef = useRef<AnimatedIconHandle>(null);
  const nudgeRef = useRef<HTMLSpanElement>(null);

  // Dip the icon a few times, then stop. Skipped for people who ask for reduced
  // motion, and stopped early once the visitor scrolls: they have found the way down.
  useEffect(() => {
    if (
      !nudge ||
      window.scrollY > 0 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    let plays = 0;
    let timer = 0;
    const play = () => {
      nudgeRef.current?.animate(NUDGE_DIP, { duration: NUDGE_DIP_MS });
      plays += 1;
      if (plays < NUDGE_PLAYS) {
        timer = window.setTimeout(play, NUDGE_GAP_MS);
      }
    };
    const stop = () => window.clearTimeout(timer);
    play();
    window.addEventListener('scroll', stop, { passive: true, once: true });
    return () => {
      stop();
      window.removeEventListener('scroll', stop);
    };
  }, [nudge]);

  const icon = (
    <span ref={nudgeRef} className="inline-flex shrink-0">
      <Icon ref={iconRef} size={16} className="shrink-0" />
    </span>
  );

  return (
    <Link
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onClick={onClick}
      onHoverStart={() => iconRef.current?.startAnimation()}
      onHoverEnd={() => iconRef.current?.stopAnimation()}
      onFocus={() => iconRef.current?.startAnimation()}
      onBlur={() => iconRef.current?.stopAnimation()}
      className={`inline-flex items-center rounded-control font-mono font-medium outline-none transition-all data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary ${BUTTON_SIZES.md} ${BUTTON_VARIANTS[variant]}`}
    >
      {!iconAfter && icon}
      <span>{label}</span>
      {external && <span className="sr-only">(opens in a new tab)</span>}
      {iconAfter && icon}
    </Link>
  );
}
