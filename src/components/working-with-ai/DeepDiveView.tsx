// The shared template for the five deep-dive pages. Each has the same four
// sections, with headings only until Lu writes the content, and links back to
// the main case study and on to the next stage of the loop.

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { siteBasePath as defaultBasePath } from '@/lib/siteBasePath';
import { Link } from '../aria';
import { Placeholder } from './Placeholder';
import { SectionMenu } from './SectionMenu';
import { StageScene, stageClass } from './scenes/StageScene';
import { ComparisonTable, MediaSlot, MiniRing, eyebrow, focusRing } from './StageCard';
import { BASE_PATH, DEEP_DIVE_SECTIONS, STAGES, cardBySlug, stageOf, type Media, type StoryCard } from './content';

/** An image within a deep-dive section, shown whole beside the section's text from lg up. */
function SectionFigure({ media, siteBasePath }: { media: Media; siteBasePath: string }) {
  return (
    <figure className="space-y-2">
      <MediaSlot
        media={media}
        siteBasePath={siteBasePath}
        sizes="(min-width: 1152px) 528px, (min-width: 1024px) 46vw, 100vw"
        className="rounded-control border border-line-subtle"
      />
      {media.caption && (
        <figcaption className="text-xs leading-5 text-muted-foreground">{media.caption}</figcaption>
      )}
    </figure>
  );
}

export function DeepDiveView({
  card,
  siteBasePath = defaultBasePath,
}: {
  card: StoryCard;
  siteBasePath?: string;
}) {
  const stage = stageOf(card.stage);
  const nextStage = STAGES[(STAGES.indexOf(stage) + 1) % STAGES.length];
  const next = cardBySlug(nextStage.slug)!;
  const home = `${siteBasePath}${BASE_PATH}`;

  return (
    <div className={`wwai-wash min-h-screen text-foreground antialiased ${stageClass(card.stage)}`}>
      <div className="mx-auto max-w-6xl px-4 xl:max-w-7xl pb-20 pt-3.5 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex min-h-[30px] flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <a href={`${siteBasePath}/`} className="transition-colors hover:text-primary-strong">
            Portfolio
          </a>
          <span aria-hidden="true">/</span>
          <a href={home} className="transition-colors hover:text-primary-strong">
            How I work with AI
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-[color:var(--stage)]" aria-current="page">
            {card.heading}
          </span>
        </nav>

        <main id="main" tabIndex={-1}>
          <header className="mt-8 overflow-hidden rounded-panel border border-line-subtle bg-surface lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:items-stretch">
            <div className="wwai-scene-bg order-2 flex items-center px-4 py-6 sm:px-8 lg:border-l lg:border-line-subtle lg:py-8">
              <StageScene stage={card.stage} />
            </div>
            <div className="order-1 flex flex-col justify-center border-t border-line-subtle p-6 sm:p-8 lg:border-t-0 lg:p-10">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <MiniRing stage={card.stage} />
                <p className={`${eyebrow} text-[color:var(--stage)]`}>
                  {stage.n} · {stage.label}
                </p>
                <p className="rounded-full border border-line-strong bg-background px-2.5 py-0.5 font-mono text-2xs text-foreground">
                  {card.status}
                </p>
              </div>
              <h1 className="mt-5 text-balance text-page-title-sm sm:text-page-title">{card.heading}</h1>
              {card.subheading && (
                <p className="mt-2 font-mono text-sm text-muted-foreground">{card.subheading}</p>
              )}
            </div>
          </header>

          <div className="mt-12 xl:grid xl:grid-cols-[11rem_minmax(0,1fr)] xl:gap-12">
          <aside className="hidden xl:block">
            <SectionMenu sections={DEEP_DIVE_SECTIONS} />
          </aside>
          <div className="divide-y divide-line-subtle">
            {DEEP_DIVE_SECTIONS.map((section, i) => {
              const media = section.id !== 'situation' ? card.deepMedia?.[section.id] : undefined;
              const placeholderMedia = 'media' in section && !card.deepMedia?.['what-i-built'];
              const aside = media ? (
                <SectionFigure media={media} siteBasePath={siteBasePath} />
              ) : placeholderMedia ? (
                <MediaSlot
                  media={{ placeholder: `images or a video embed for ${card.heading}` }}
                  siteBasePath={siteBasePath}
                  className="aspect-[4/3] w-full rounded-control"
                />
              ) : null;
              return (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-h`}
                className={`scroll-mt-6 py-12 first:pt-0 ${
                  aside ? 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-12' : ''
                }`}
              >
                <div className={aside ? '' : 'max-w-3xl'}>
                <p className={`${eyebrow} text-[color:var(--stage)]`}>
                  {String(i + 1).padStart(2, '0')}
                  {'note' in section && <> · {section.note}</>}
                </p>
                <h2
                  id={`${section.id}-h`}
                  className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground"
                >
                  {section.heading}
                </h2>
                {card.body?.[section.id] ? (
                  <div className="mt-4 space-y-4 text-base leading-7 text-foreground">
                    {card.body[section.id]!.map((block) =>
                      typeof block === 'string' ? (
                        <p key={block}>{block}</p>
                      ) : (
                        <div key={block.heading} className="border-t border-line-subtle pt-4">
                          <h3 className={`${eyebrow} text-[color:var(--stage)]`}>{block.heading}</h3>
                          <ul className="mt-2 space-y-2 text-sm leading-6">
                            {block.items.map((item) => (
                              <li key={item.text} className="flex gap-2.5">
                                <span aria-hidden="true" className="mt-2.5 size-1 shrink-0 rounded-full bg-[color:var(--stage)]" />
                                <span>
                                  {item.label && <strong className="font-semibold">{item.label}: </strong>}
                                  {item.text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-sm leading-7">
                    <Placeholder>content to come</Placeholder>
                  </p>
                )}
                {section.id === 'what-happened' && !card.notes && card.table && (
                  <ComparisonTable table={card.table} className="mt-6" />
                )}
                {section.id === 'what-happened' && card.notes && (
                  <div className="mt-6 border-l-2 border-[color:var(--stage)] pl-5">
                    <p className={`${eyebrow} text-muted-foreground`}>Evidence supplied so far</p>
                    {card.notes && (
                      <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground">
                        {card.notes.map((note) =>
                          typeof note === 'string' ? (
                            <li key={note}>{note}</li>
                          ) : (
                            <li key={note.placeholder}>
                              <Placeholder>{note.placeholder}</Placeholder>
                            </li>
                          ),
                        )}
                      </ul>
                    )}
                    {card.table && <ComparisonTable table={card.table} className="mt-4" />}
                  </div>
                )}
                {section.id === 'what-id-change' && card.changeNotes && (
                  <div className="mt-6 border-l-2 border-[color:var(--stage)] pl-5">
                    <p className={`${eyebrow} text-muted-foreground`}>Notes so far</p>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground">
                      {card.changeNotes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {'media' in section && card.resource && (
                  <p className="mt-6 text-sm leading-7 text-foreground">
                    {card.resource.label}:{' '}
                    {card.resource.href ? (
                      <a
                        href={card.resource.href}
                        className="underline decoration-primary decoration-2 underline-offset-4"
                      >
                        {card.resource.href}
                      </a>
                    ) : (
                      <Placeholder>URL</Placeholder>
                    )}
                  </p>
                )}
                </div>
                {aside && <div className="mt-8 lg:sticky lg:top-6 lg:mt-0">{aside}</div>}
              </section>
              );
            })}
          </div>
          </div>
        </main>

        <footer className="mt-20 flex flex-col gap-6 border-t border-line-strong pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`${home}#${card.slug}`}
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-foreground transition-colors data-hovered:border-foreground/50 ${focusRing}`}
          >
            <ArrowLeft className="size-4" strokeWidth={2.25} aria-hidden="true" /> Back to the case study
          </Link>
          <Link
            href={`${home}/${next.slug}`}
            className={`group flex max-w-md items-center gap-4 rounded-card border border-line-subtle p-5 transition-colors data-hovered:border-line-strong ${focusRing}`}
          >
            <MiniRing stage={next.stage} />
            <span>
              <span className="block font-mono text-xs uppercase tracking-eyebrow text-muted-foreground">
                Next in the loop: {nextStage.label}
              </span>
              <span className="mt-1 block text-lg font-semibold text-foreground">{next.heading}</span>
            </span>
            <ArrowRight
              className="size-5 shrink-0 text-primary-strong transition-transform group-data-hovered:translate-x-0.5"
              strokeWidth={2.25}
              aria-hidden="true"
            />
          </Link>
        </footer>
      </div>
    </div>
  );
}
