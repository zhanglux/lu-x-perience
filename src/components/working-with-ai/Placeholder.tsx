// A number, quote, asset or line of copy that hasn't been supplied yet. Shown as a
// loud dashed chip so it can't be mistaken for real content or shipped by accident.

import type { ReactNode } from 'react';

export function Placeholder({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <span
      data-placeholder
      className={`rounded-chip border border-dashed border-primary-strong bg-pink-soft box-decoration-clone px-1.5 py-0.5 font-mono font-medium text-primary-strong ${className}`}
    >
      [PLACEHOLDER{children ? <>: {children}</> : null}]
    </span>
  );
}
