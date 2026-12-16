import { ArrowLeft } from 'lucide-react';
// From the client re-export, so server components can render it too.
import { Link } from './aria';

/**
 * The way back from a case study to the portfolio: an outlined pill with a left arrow.
 * Every case study ends with this one, so they all look the same.
 */
export function BackToPortfolio({ href, className = '' }: { href: string; className?: string }) {
  return (
    <Link
      href={href}
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 font-body text-sm font-medium text-foreground outline-none transition-colors data-hovered:border-foreground/50 data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary motion-reduce:transition-none ${className}`}
    >
      <ArrowLeft className="size-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
      Back to portfolio
    </Link>
  );
}
