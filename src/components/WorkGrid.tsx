'use client';

import { useState } from 'react';
import { Link } from 'react-aria-components';
import { siteBasePath } from '@/lib/siteBasePath';
import { homeEarlier, homeFeatured, type Project } from './projects';
import { SearchCardCover } from './search-evolution/SearchCardCover';
import { CardAnimation } from './question-to-system/CardAnimation';
import { LoopDiagram } from './working-with-ai/LoopDiagram';
import { ArlaCardAnimation } from './design-system/ArlaCardAnimation';

/**
 * Every picture sits in the same muted well. Screenshots are set into it
 * rather than cropped to fill it: inset from the top left and running off the
 * right and bottom, so the well shows around them.
 */
const WINDOW = 'left-[7.4%] top-[11.8%] w-[102%] rounded-tl-card shadow-panel';

/** Pictures that need their own placement in the well. */
const PLACEMENT: Partial<Record<Project['childKey'], { src?: string; className: string }>> = {
  // A wide banner: sized by height so it still reaches the bottom of the well.
  'nature-article-collections': {
    className: 'left-[7.4%] top-[11.8%] h-[88.2%] rounded-tl-card shadow-panel',
  },
  // Devices on a transparent ground: shown whole, centred in the well.
  'springer-journal-redesign': {
    className: 'inset-0 size-full object-contain p-[5%] origin-center',
  },
  // Wider than the well, so it needs a little more width to reach the bottom.
  'designing-with-the-team': {
    className: 'left-[7.4%] top-[11.8%] w-[110%] rounded-tl-card shadow-panel',
  },
};

const FOCUS_RING =
  'outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary';

/** The picture for a project: a live drawing for the four studies that have one, else its screenshot. */
function ProjectArt({ project, decorative = false }: { project: Project; decorative?: boolean }) {
  switch (project.childKey) {
    // Five years of search in one picture: Boolean to a plain question.
    case 'the-search-evolution':
      return <SearchCardCover className="size-full" />;
    // The question-to-system study is about a concept, so its card plays it.
    case 'question-to-system':
      return <CardAnimation palette="site" className="size-full" />;
    // Arla's story: one feather at evening to a dozen birds at dawn.
    case 'design-system-rebuild':
      return <ArlaCardAnimation className="size-full" />;
    // The working-with-AI study is about a loop, so its card draws it.
    case 'working-with-ai':
      return (
        <div className="absolute inset-0 flex items-center justify-center p-5">
          <LoopDiagram compact className="h-full" />
        </div>
      );
    default: {
      const placement = PLACEMENT[project.childKey];
      return (
        <img
          src={`${siteBasePath}${placement?.src ?? project.image}`}
          alt={decorative ? '' : project.imageAlt}
          loading="lazy"
          className={`absolute max-w-none origin-top-left transition-transform duration-500 ease-out motion-safe:group-data-hovered:scale-[1.03] ${
            placement?.className ?? WINDOW
          }`}
        />
      );
    }
  }
}

/** A recent project: picture, title and three headline results. */
function WorkCard({ project }: { project: Project }) {
  return (
    <Link
      href={`${siteBasePath}${project.path}`}
      data-tiles-quiet
      className={`group flex flex-col rounded-panel border border-line-subtle bg-card p-3 transition-all duration-200 data-hovered:-translate-y-1 data-hovered:border-line-strong data-hovered:bg-card-hover data-hovered:shadow-card-hover ${FOCUS_RING}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-card bg-secondary transition-colors duration-200 group-data-hovered:bg-background">
        <ProjectArt project={project} />
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <h3 className="text-lg font-semibold leading-snug text-foreground">{project.name}</h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {project.company} · {project.year}
        </p>

        {project.highlights && (
          <dl className="mt-4 grid gap-2 border-t border-line-subtle pt-3 sm:grid-cols-3 sm:gap-0">
            {project.highlights.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-row-reverse items-baseline justify-end gap-2 sm:flex-col-reverse sm:items-start sm:gap-0 sm:pr-3 sm:[&+&]:border-l sm:[&+&]:border-line-subtle sm:[&+&]:pl-3"
              >
                <dt className="font-mono text-2xs leading-4 text-muted-foreground sm:mt-1">
                  {stat.label}
                </dt>
                <dd className="text-xl font-medium leading-none text-foreground">{stat.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Link>
  );
}

/** Recent work: two columns, the right one set lower so the cards never line up in rows. */
function RecentWork() {
  return (
    <section id="recent-work" aria-labelledby="recent-work-heading" className="scroll-mt-6">
      <h2 id="recent-work-heading" data-tiles-quiet className="mb-6 text-sm font-medium text-muted-foreground">
        Recent work · Signal AI
      </h2>
      <div className="grid gap-6 md:grid-cols-2 md:gap-8 md:pb-24">
        {homeFeatured.map((project) => (
          <div key={project.id} className="md:even:translate-y-24">
            <WorkCard project={project} />
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Earlier work: one row per project, with a preview of the row under the
 * pointer (or keyboard focus) beside the list, with its summary. Phones get
 * the summary in each row instead of the preview.
 */
function EarlierWork() {
  const all = homeEarlier.flatMap((group) => group.projects);
  const [activeId, setActiveId] = useState(all[0].id);
  const active = all.find((project) => project.id === activeId) ?? all[0];

  return (
    <section aria-labelledby="earlier-work-heading" className="mt-20 md:mt-24">
      <h2 id="earlier-work-heading" data-tiles-quiet className="mb-2 text-sm font-medium text-muted-foreground">
        Earlier work
      </h2>

      <div className="grid items-start gap-12 md:grid-cols-[1.15fr_1fr]">
        <div data-tiles-quiet>
          {homeEarlier.map((group) => (
            <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="scroll-mt-6">
              <h3 id={`${group.id}-heading`} className="px-2 pb-2 pt-6 font-mono text-xs text-muted-foreground">
                {group.heading}
              </h3>
              <ul className="border-t border-line-subtle">
                {group.projects.map((project) => {
                  const isActive = project.id === active.id;
                  return (
                    <li key={project.id} className="border-b border-line-subtle">
                      <Link
                        href={`${siteBasePath}${project.path}`}
                        data-active={isActive || undefined}
                        onHoverStart={() => setActiveId(project.id)}
                        onFocus={() => setActiveId(project.id)}
                        className={`group grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 rounded-control px-2 py-4 transition-all duration-150 md:grid-cols-[6.5rem_1fr_auto] md:data-active:bg-card-hover md:data-active:pl-4 ${FOCUS_RING}`}
                      >
                        <span className="order-2 font-mono text-xs leading-6 text-muted-foreground md:order-none">
                          {project.year}
                        </span>
                        <span className="order-1 col-span-2 md:order-none md:col-span-1">
                          <span className="block text-base leading-6 text-foreground">{project.name}</span>
                          <span className="mt-1 block text-sm leading-6 text-muted-foreground md:sr-only">
                            {project.description}
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className="order-3 text-foreground transition-all duration-150 md:order-none md:-translate-x-1 md:opacity-0 md:group-data-active:translate-x-0 md:group-data-active:opacity-100"
                        >
                          →
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        {/* The preview repeats what the rows say, so screen readers skip it. */}
        <div aria-hidden className="sticky top-8 hidden md:block">
          <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-secondary">
            {all.map((project) => (
              <div
                key={project.id}
                className={`absolute inset-0 transition-opacity duration-300 ${
                  project.id === active.id ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <ProjectArt project={project} decorative />
              </div>
            ))}
          </div>
          <p data-tiles-quiet className="mt-4 text-sm leading-6 text-foreground">
            {active.description}
          </p>
          <p data-tiles-quiet className="mt-2 font-mono text-xs text-muted-foreground">
            {active.company} · {active.tags.join(' · ')}
          </p>
        </div>
      </div>
    </section>
  );
}

export function WorkGrid() {
  return (
    <section id="work" aria-label="Selected work" className="scroll-mt-6 px-6 pb-16">
      <div className="mx-auto max-w-7xl">
        <RecentWork />
        <EarlierWork />
      </div>
    </section>
  );
}
