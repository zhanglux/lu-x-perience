'use client';

import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';

/**
 * The site's button styles, shared by Button and IconLink.
 * - primary: the filled ink button, for the one main action.
 * - secondary: the outlined button, with the lavender (tint) hover fill.
 * - ghost: no border; a secondary fill on hover. For quiet actions.
 */
export const BUTTON_VARIANTS = {
  primary: 'bg-foreground text-background data-hovered:opacity-85',
  secondary: 'border border-line-strong text-foreground data-hovered:border-tint data-hovered:bg-tint',
  ghost: 'text-foreground data-hovered:bg-secondary',
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

const FOCUS =
  'outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary';

/** A button in one of the site's styles, built on React Aria's Button. */
export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: AriaButtonProps & { variant?: ButtonVariant; className?: string }) {
  return (
    <AriaButton
      {...props}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-control px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150 data-pressed:translate-y-px ${FOCUS} ${BUTTON_VARIANTS[variant]} ${className}`}
    />
  );
}
