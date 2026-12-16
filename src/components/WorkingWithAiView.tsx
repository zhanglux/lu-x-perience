// ─────────────────────────────────────────────────────────────────────────────
// HOW I WORK WITH AI AS A SOLO DESIGNER
//
// Written for a design hiring manager with two minutes. The hero states the
// point and draws the loop the work runs in; each stage of the loop links to
// its card. Cards run in loop order, 01 Input to 05 Monitor, and a badge beside
// each title says how far the work got: in daily use, or still an experiment.
// Every card links to a deeper page. As you scroll, LoopScroll draws a line from
// card to card and unfolds each card once. All copy lives in
// working-with-ai/content.ts.
// ─────────────────────────────────────────────────────────────────────────────

import { ArrowLeft, ArrowUp } from 'lucide-react';
import { siteBasePath as defaultBasePath } from '@/lib/siteBasePath';
import { Link } from './aria';
import { CARDS, COLOPHON, HERO, NEXT, STAGES, STORIES } from './working-with-ai/content';
import { LoopDiagram } from './working-with-ai/LoopDiagram';
import { LoopScroll } from './working-with-ai/LoopScroll';
import { StageCard, eyebrow, focusRing } from './working-with-ai/StageCard';

export function WorkingWithAiView({ siteBasePath = defaultBasePath }: { siteBasePath?: string }) {
  const cards = STAGES.map((stage) => CARDS.find((card) => card.stage === stage.id)!);

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <div className="mx-auto max-w-6xl px-4 pt-3.5 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex min-h-[30px] flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <a href={`${siteBasePath}/`} className="transition-colors hover:text-primary-strong">
            Portfolio
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-primary-strong" aria-current="page">
            How I work with AI
          </span>
        </nav>
      </div>

      <main id="main" tabIndex={-1}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <header
            id="loop"
            className="mt-10 grid scroll-mt-6 items-center gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16"
          >
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-primary-strong">{HERO.eyebrow}</p>
              <h1 className="mt-5 text-balance text-page-title-sm sm:text-page-title">{HERO.title}</h1>
              <p className="mt-6 text-base leading-7 text-foreground/80">{HERO.intro}</p>
              <p className="mt-6 text-sm leading-6 text-muted-foreground">{HERO.role}</p>
            </div>
            <LoopDiagram />
          </header>

          <section
            id={STORIES.anchor}
            aria-labelledby={`${STORIES.anchor}-h`}
            className="mt-16 scroll-mt-6"
          >
            <h2
              id={`${STORIES.anchor}-h`}
              className="text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl"
            >
              {STORIES.heading}
            </h2>
            <p className="mt-2 text-base leading-7 text-foreground/85">{STORIES.intro}</p>
            <LoopScroll stages={cards.map((card) => card.stage)}>
              {cards.map((card, i) => (
                <StageCard key={card.slug} card={card} siteBasePath={siteBasePath} flip={i % 2 === 1} />
              ))}
            </LoopScroll>
          </section>

        </div>

        {/* A dark band, whatever theme the rest of the page is in: the same close as the other case studies. */}
        <section
          id="whats-next"
          aria-labelledby="whats-next-h"
          className="dark mt-20 scroll-mt-6 bg-muted text-foreground"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-24 sm:px-6">
            <div className="flex max-w-3xl flex-col gap-3">
              <p className={`${eyebrow} text-primary-strong`}>The next turn of the loop</p>
              <h2 id="whats-next-h" className="text-page-title-sm sm:text-h2">
                {NEXT.heading}
              </h2>
              <p className="text-base">{NEXT.intro}</p>
            </div>
            {[
              { id: 'started', heading: NEXT.startedHeading, items: NEXT.started, done: true },
              { id: 'next-steps', heading: NEXT.itemsHeading, items: NEXT.items, done: false },
            ].map((list) => (
              <div key={list.id} className="flex flex-col gap-5">
                <h3 id={`${list.id}-h`} className="text-lg font-semibold leading-snug text-foreground">
                  {list.heading}
                </h3>
                <ol aria-labelledby={`${list.id}-h`} className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  {list.items.map((item, i) => (
                    <li
                      key={item}
                      className={`border-l-2 pl-5 ${
                        list.done ? 'border-primary-strong' : 'border-dashed border-line-strong'
                      }`}
                    >
                      <p className="font-mono text-xs text-primary-strong">{String(i + 1).padStart(2, '0')}</p>
                      <p className="mt-1 text-base leading-7 text-foreground/85">{item}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
            <p className="text-sm leading-6 text-muted-foreground">{COLOPHON}</p>
          </div>
        </section>
      </main>

      <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <footer className="flex flex-col gap-4 pt-16 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`${siteBasePath}/`}
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-foreground transition-colors data-hovered:border-foreground/50 ${focusRing}`}
          >
            <ArrowLeft className="size-4" strokeWidth={2.25} aria-hidden="true" /> Back to portfolio
          </Link>
          <Link
            href="#loop"
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-foreground transition-colors data-hovered:border-foreground/50 ${focusRing}`}
          >
            <ArrowUp className="size-4" strokeWidth={2.25} aria-hidden="true" /> Back to the loop
          </Link>
        </footer>
      </div>
    </div>
  );
}
