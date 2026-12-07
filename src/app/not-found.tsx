import type { Metadata } from 'next';
import { Link } from '@/components/aria';
import { siteBasePath } from '@/lib/siteBasePath';

export const metadata: Metadata = {
  title: 'Page not found · Lu Zhang',
  robots: { index: false },
};

/** Shown for any address the site doesn't have. */
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-6 py-24 outline-none">
      <p className="font-mono text-sm text-primary-strong">404</p>
      <h1 className="mt-3 text-2xl font-medium text-foreground">This page doesn’t exist</h1>
      <p className="mt-4 text-base leading-7 text-foreground">
        The link may be old, or the address may have a typo. You can find all my work on the homepage.
      </p>
      <Link
        href={`${siteBasePath}/`}
        className="mt-6 inline-flex rounded-control bg-foreground px-4 py-2 font-mono text-sm font-medium text-background outline-none data-hovered:opacity-85 data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary"
      >
        Go to the homepage
      </Link>
    </main>
  );
}
