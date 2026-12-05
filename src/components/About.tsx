'use client';

import { Link } from 'react-aria-components';
import { siteBasePath } from '@/lib/siteBasePath';
import {
  aboutHeading,
  aboutIntro,
  aboutPoints,
  aboutQuote,
  evidenceProject,
} from './aboutContent';

/**
 * Who made the work: how I approach problems, each point backed by a case
 * study that shows it, and one colleague's words. Sits between the work and
 * "What I'm looking for".
 */
export function About() {
  return (
    <section
      id="about"
      data-tiles-quiet
      aria-labelledby="about-heading"
      className="px-6 py-16 md:py-24 scroll-mt-6"
    >
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[2fr_3fr] md:gap-16">
        <div className="space-y-5">
          <p className="text-sm font-medium text-muted-foreground">About me</p>
          <h2
            id="about-heading"
            className="text-2xl font-semibold leading-tight tracking-tight md:text-4xl"
          >
            {aboutHeading}
          </h2>
          <p className="text-base leading-7 text-foreground">{aboutIntro}</p>

          <figure className="space-y-3 border-l-2 border-primary pl-5 pt-1">
            <blockquote className="text-base leading-7 text-foreground">
              &ldquo;{aboutQuote.text}&rdquo;
            </blockquote>
            <figcaption className="text-sm text-muted-foreground">
              {aboutQuote.author}, {aboutQuote.role}
            </figcaption>
          </figure>
        </div>

        <ol className="border-b border-border">
          {aboutPoints.map((point, i) => {
            const project = evidenceProject(point.evidence);
            return (
              <li
                key={point.title}
                className="flex gap-5 border-t border-border py-6 md:gap-8 md:py-7"
              >
                <span
                  className="pt-1 text-sm tabular-nums text-muted-foreground"
                  aria-hidden="true"
                >
                  0{i + 1}
                </span>
                <div className="space-y-2">
                  <p className="text-lg leading-snug text-foreground md:text-xl">
                    <span className="font-semibold">{point.title}</span> {point.body}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Seen in:{' '}
                    <Link
                      href={`${siteBasePath}${project.path}`}
                      className="text-foreground underline decoration-line-strong underline-offset-4 outline-none data-hovered:decoration-primary data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary"
                    >
                      {project.name}
                    </Link>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
