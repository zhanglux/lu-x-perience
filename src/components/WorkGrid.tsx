'use client';

import { Link } from 'react-aria-components';
import { siteBasePath } from '@/lib/siteBasePath';
import { homeGroups, type Project } from './projects';
import { SearchCardCover } from './search-evolution/SearchCardCover';
import { CardAnimation } from './question-to-system/CardAnimation';
import { LoopDiagram } from './working-with-ai/LoopDiagram';

/** Column spans on the six-column grid, so rows of two or three cards fill the width. */
function spansFor(count: number): string[] {
  const wide = count % 3 === 2 ? 2 : count % 3 === 1 && count > 1 ? 4 : 0;
  return Array.from({ length: count }, (_, i) =>
    count === 1 ? 'md:col-span-6' : i < wide ? 'md:col-span-3' : 'md:col-span-2',
  );
}

/**
 * Every thumbnail sits in the same muted well. Screenshots are set into it
 * rather than cropped to fill it: inset from the top left and running off the
 * right and bottom, so the well shows around them.
 */
const WINDOW = 'left-[7.4%] top-[11.8%] w-[102%] rounded-tl-card shadow-panel';

/** Thumbnails that need their own placement in the well. */
const PLACEMENT: Partial<Record<Project['childKey'], { src?: string; className: string }>> = {
  // Four pages of the visual language, cut out of their backdrop.
  'design-system-rebuild': {
    src: '/design-system/visual-language-pages.png',
    className: 'left-[2.9%] top-[8.8%] w-[112%]',
  },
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

function WorkCard({
  project,
  featured,
  span = '',
}: {
  project: Project;
  featured?: boolean;
  span?: string;
}) {
  // The search case study's card shows its five years in one picture: Boolean to a plain question.
  const asCover = project.childKey === 'the-search-evolution';
  // The question-to-system study is about a concept, so its card plays it.
  const asAnimation = project.childKey === 'question-to-system';
  // The working-with-AI study is about a loop, so its card draws it.
  const asLoop = project.childKey === 'working-with-ai';
  const placement = PLACEMENT[project.childKey];
  return (
    <Link
      href={`${siteBasePath}${project.path}`}
      data-tiles-quiet
      className={`group flex flex-col overflow-hidden rounded-card border border-line-subtle bg-card outline-none transition-all duration-150 data-hovered:-translate-y-0.5 data-hovered:border-line-strong data-hovered:shadow-card-hover data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary ${
        featured ? 'md:col-span-6 md:flex-row' : span
      }`}
    >
      <div
        className={`relative overflow-hidden ${
          featured ? 'md:w-1/2 aspect-[13/9]' : 'aspect-[16/10]'
        }`}
      >
        {asCover ? (
          <SearchCardCover className="size-full" />
        ) : asAnimation ? (
          <CardAnimation className="size-full" />
        ) : asLoop ? (
          <div className="absolute inset-0 flex items-center justify-center p-5">
            <LoopDiagram compact className="h-full" />
          </div>
        ) : (
          <img
            src={`${siteBasePath}${placement?.src ?? project.image}`}
            alt={project.imageAlt}
            loading="lazy"
            className={`absolute max-w-none origin-top-left transition-transform duration-500 ease-out motion-safe:group-data-hovered:scale-[1.03] ${
              placement?.className ?? WINDOW
            }`}
          />
        )}
      </div>

      <div className={`flex flex-1 flex-col gap-3 p-5 ${featured ? 'md:justify-center md:p-8' : ''}`}>
        <p className="font-mono text-xs text-muted-foreground">
          {project.company} · {project.year}
        </p>
        <h3
          className={`font-semibold leading-snug text-foreground ${
            featured ? 'text-xl md:text-2xl' : 'text-base'
          }`}
        >
          {project.name}
        </h3>
        <p className="text-sm leading-6 text-foreground">{project.description}</p>
        <p className="font-mono text-xs text-muted-foreground">{project.tags.join(' · ')}</p>
        <span className="mt-auto pt-2 text-sm font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 group-data-hovered:decoration-foreground">
          Read case study →
        </span>
      </div>
    </Link>
  );
}

export function WorkGrid() {
  return (
    <section id="work" aria-label="Selected work" className="px-6 pb-16 scroll-mt-6">
      <div className="max-w-7xl mx-auto space-y-14">
        {homeGroups.map((group, g) => {
          const [first, ...rest] = group.projects;
          const featured = g === 0 ? first : undefined;
          const cards = featured ? rest : group.projects;
          const spans = spansFor(cards.length);
          return (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className="scroll-mt-6"
            >
              <div data-tiles-quiet className="mb-6">
                <h2 id={`${group.id}-heading`} className="text-sm font-medium text-muted-foreground">
                  {group.heading}
                </h2>
                {group.intro && <p className="mt-1 text-sm text-muted-foreground">{group.intro}</p>}
              </div>
              <div className="grid gap-6 md:grid-cols-6">
                {featured && <WorkCard project={featured} featured />}
                {cards.map((project, i) => (
                  <WorkCard key={project.id} project={project} span={spans[i]} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
