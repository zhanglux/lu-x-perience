import type { Metadata } from 'next';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { Link } from '@/components/aria';
import { siteBasePath } from '@/lib/siteBasePath';

export const metadata: Metadata = {
  title: 'Playground · Lu Zhang',
  description: 'Small standalone apps: interview prototypes, take-home tasks and experiments.',
  robots: { index: false },
};

interface PlaygroundApp {
  slug: string;
  title: string;
  description: string;
  status?: string;
}

/** Reads each app's package.json at build time, so a new folder in playground/ shows up here. */
function getApps(): PlaygroundApp[] {
  const dir = join(process.cwd(), 'playground');
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'package.json')))
    .map((d) => {
      const pkg = JSON.parse(readFileSync(join(dir, d.name, 'package.json'), 'utf8'));
      return {
        slug: d.name,
        title: pkg.title ?? d.name,
        description: pkg.description ?? '',
        status: pkg.status,
      };
    });
}

export default function PlaygroundPage() {
  const apps = getApps();
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-6 py-24 outline-none">
      <p className="font-mono text-eyebrow uppercase text-primary-strong">Playground</p>
      <h1 className="mt-3 text-balance text-page-title-sm text-foreground sm:text-page-title">Things I’m building</h1>
      <p className="mt-4 text-base leading-7 text-foreground">
        Small apps that each test one idea. Some are prototypes for job applications. Each opens on its own page.
      </p>
      <ul className="mt-10 space-y-6">
        {apps.map((app) => (
          <li key={app.slug} className="rounded-card border border-border p-6">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`${siteBasePath}/playground/${app.slug}/`}
                className="text-lg font-medium text-foreground outline-none data-hovered:text-primary-strong data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary"
              >
                {app.title}
              </Link>
              {app.status && (
                <span className="rounded-chip border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs text-primary-strong">
                  {app.status}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{app.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
