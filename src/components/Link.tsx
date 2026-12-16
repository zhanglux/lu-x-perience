import type { ComponentType, ReactNode } from 'react';
import type { LinkProps as AriaLinkProps } from 'react-aria-components';
// From the client re-export, so server components can render Link and pass it icons.
import { Link as AriaLink } from './aria';

/** A Lucide icon, or any icon component that takes the same props. */
type LinkIcon = ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>;

interface LinkProps extends Omit<AriaLinkProps, 'children' | 'className' | 'style'> {
  children: ReactNode;
  /** An icon before the label, such as ChevronRight. Leave it out for none. */
  iconBefore?: LinkIcon;
  /** An icon after the label, such as ArrowRight. Leave it out for none. */
  iconAfter?: LinkIcon;
  /** Opens in a new tab and tells screen readers so. */
  external?: boolean;
  className?: string;
}

/**
 * A text link: it takes the reader somewhere. The site's copy of the design
 * system's Link, built on React Aria's Link.
 *
 * - Default: `link` grey with a 2px `primary` slate underline.
 * - Hover: text and underline turn `link-hover` plum.
 * - Pressed: text and underline turn `foreground` ink.
 * - Keyboard focus: the site's 2px `primary` outline.
 *
 * The font and size come from the text around it. An icon on either side is
 * optional. For an action that changes the page in place, use Button.
 */
export function Link({
  children,
  iconBefore: Before,
  iconAfter: After,
  external,
  className = '',
  ...props
}: LinkProps) {
  const hasIcon = Boolean(Before || After);
  return (
    <AriaLink
      {...props}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`cursor-pointer rounded-chip text-link underline decoration-primary decoration-2 underline-offset-4 outline-none transition-colors data-hovered:text-link-hover data-hovered:decoration-link-hover data-pressed:text-foreground data-pressed:decoration-foreground data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary motion-reduce:transition-none ${
        hasIcon ? 'inline-flex items-center gap-1.5' : ''
      } ${className}`}
    >
      {Before && <Before className="size-4 shrink-0" strokeWidth={2} aria-hidden />}
      {hasIcon ? <span>{children}</span> : children}
      {external && <span className="sr-only">(opens in a new tab)</span>}
      {After && <After className="size-4 shrink-0" strokeWidth={2} aria-hidden />}
    </AriaLink>
  );
}
