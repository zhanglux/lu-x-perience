// ─────────────────────────────────────────────────────────────────────────────
// FROM A CUSTOMER’S QUESTION TO THE COVERAGE THAT MATTERS, CHEAPLY AND AT SCALE
//
// Written for a design manager with a minute. Each chapter is one card in the
// shape of the homepage's featured card: a mini demo on one side, and on the
// other the problem, the design, and what research taught me next. Product
// detail that isn't public stays out.
// ─────────────────────────────────────────────────────────────────────────────

import { StatRow } from './StatRow';
import { LessonList } from './LessonList';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { siteBasePath as defaultBasePath } from '@/lib/siteBasePath';
import { Link } from './aria';
import {
  CHAPTERS,
  OUTCOMES,
  PRINCIPLES,
  RESEARCH,
  SCREENS,
  type Chapter,
} from './question-to-system/content';
import { ScreensViewer } from './question-to-system/ScreensViewer';
import { CardAnimation } from './question-to-system/CardAnimation';
import { DefineDemo, InstructDemo, ProcessDemo } from './question-to-system/MiniDemos';

const focusRing =
  'outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary';

const eyebrow = 'font-mono text-xs uppercase tracking-eyebrow';

const DEMOS: Record<Chapter['id'], (className: string) => ReactNode> = {
  define: (className) => <DefineDemo className={className} />,
  instruct: (className) => <InstructDemo className={className} />,
  evolve: (className) => <CardAnimation className={className} />,
  process: (className) => <ProcessDemo className={className} />,
};

/** One chapter: its demo beside the problem, the design and the learning. */
function ChapterCard({ chapter }: { chapter: Chapter }) {
  const lines = [
    { label: 'Problem', text: chapter.problem },
    { label: 'Limit', text: chapter.limit },
    { label: 'Design', text: chapter.solution },
    chapter.status === 'proposal'
      ? { label: 'Next', text: chapter.change }
      : { label: 'Testing', text: chapter.change },
  ];
  return (
    <section
      id={chapter.id}
      aria-labelledby={`${chapter.id}-h`}
      className="flex scroll-mt-6 flex-col overflow-hidden rounded-card border border-line-subtle bg-card md:flex-row"
    >
      <div className="flex items-center md:w-1/2">
        <div className="relative aspect-[13/9] w-full">{DEMOS[chapter.id]('size-full')}</div>
      </div>

      <div className="flex flex-1 flex-col justify-center p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className={`${eyebrow} text-primary-strong`}>
            {chapter.n} · {chapter.name}
          </p>
          {chapter.status === 'proposal' && (
            <span className="rounded-full border border-line-strong px-2.5 py-0.5 font-mono text-2xs text-muted-foreground">
              Design proposal, not live yet
            </span>
          )}
        </div>
        <h2
          id={`${chapter.id}-h`}
          className="mt-2 text-xl font-semibold leading-snug tracking-tight text-foreground md:text-2xl"
        >
          {chapter.heading}
        </h2>

        <dl className="mt-5 space-y-4">
          {lines.map((line) => (
            <div key={line.label} className="grid gap-x-4 gap-y-1 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
              <dt className={`${eyebrow} pt-1 text-muted-foreground`}>{line.label}</dt>
              <dd className="text-sm leading-6 text-foreground">{line.text}</dd>
            </div>
          ))}
        </dl>

        <ul aria-label="UX skills" className="mt-6 flex flex-wrap gap-2">
          {chapter.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-full border border-line-strong bg-background px-3 py-1 font-mono text-2xs text-foreground"
            >
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Outcomes() {
  return (
    <section aria-label="Outcomes" className="mt-10">
      <StatRow stats={OUTCOMES} />
    </section>
  );
}

function Screens({ basePath }: { basePath: string }) {
  return (
    <section id="screens" aria-labelledby="screens-h" className="scroll-mt-6 pt-4">
      <p className={`${eyebrow} text-primary-strong`}>Design exploration</p>
      <h2
        id="screens-h"
        className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl"
      >
        Design ideas along the way.
      </h2>
      <p className="mt-3 mb-8 max-w-2xl text-base leading-7 text-foreground/85">
        Six screens, in the order you meet them when you set up a key message analysis. Step 2 is an
        early idea, labelled as such. Pick a step to see its screen.
      </p>
      <ScreensViewer screens={SCREENS} basePath={basePath} />
    </section>
  );
}

function Research() {
  return (
    <section id="research" aria-labelledby="research-h" className="scroll-mt-6 pt-4">
      <p className={`${eyebrow} text-primary-strong`}>05 · Research</p>
      <h2
        id="research-h"
        className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl"
      >
        How much research is enough?
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-foreground/85">
        Enough to answer the questions that matter at each stage. Here, that meant small, quick rounds
        on the real product, not one big study.
      </p>
      <StatRow className="mt-8 max-w-2xl" stats={RESEARCH.stats} />
      <dl className="mt-8 grid gap-6 sm:grid-cols-3">
        {RESEARCH.points.map((point) => (
          <div key={point.title}>
            <dt className={`${eyebrow} text-muted-foreground`}>{point.title}</dt>
            <dd className="mt-2 text-sm leading-6 text-foreground">{point.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Learn() {
  return (
    <section id="learn" aria-labelledby="learn-h" className="scroll-mt-6 pt-4">
      <p className={`${eyebrow} text-primary-strong`}>06 · Learn</p>
      <h2
        id="learn-h"
        className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl"
      >
        What I’d take to the next AI product.
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-foreground/85">
        From two rounds of usability testing, and the synthesis after each.
      </p>

      <LessonList
        className="mt-8"
        lessons={PRINCIPLES.map((p) => ({ title: p.title, text: p.evidence }))}
      />
    </section>
  );
}

interface QuestionToSystemViewProps {
  siteBasePath?: string;
}

export function QuestionToSystemView({
  siteBasePath = defaultBasePath,
}: QuestionToSystemViewProps) {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-3.5 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex min-h-[30px] flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <a href={`${siteBasePath}/`} className="transition-colors hover:text-primary-strong">
            Portfolio
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-primary-strong" aria-current="page">
            Question to coverage
          </span>
        </nav>

        <main id="main" tabIndex={-1}>
          <header className="mt-10 max-w-3xl lg:mt-14">
            <p className="text-sm font-medium text-primary-strong">Signal AI · Search 2.0 · 2026</p>
            {/* Same size and weight as the other case study headings. From md up the
                title breaks into its three phrases; below that it wraps on its own. */}
            <h1 className="mt-5 text-balance text-page-title-sm sm:text-page-title">
              <span className="md:block">From a customer’s question to</span>{' '}
              <span className="md:block">the coverage that matters,</span>{' '}
              <span className="md:block">cheaply and at scale</span>
            </h1>
            <p className="mt-6 text-base leading-7 text-foreground/80">
              Signal AI tracks news coverage for companies. A retailer asks: “Find coverage about our
              womenswear.” I led the design of an AI assistant that turns a question like that into
              an AI tag: the AI reads each article and decides if it belongs. Setup has four steps:
              define, instruct, evolve and process. For each one, here’s the problem, what I designed
              and what testing changed.
            </p>
            <p className="mt-6 text-sm leading-6 text-muted-foreground">
              Sole product designer · 1 PM, 3–4 engineers · Discovery through delivery
            </p>
          </header>

          <Outcomes />

          <div className="mt-10 space-y-8">
            {CHAPTERS.map((chapter) => (
              <ChapterCard key={chapter.id} chapter={chapter} />
            ))}
          </div>

          <div className="mt-16">
            <Screens basePath={siteBasePath} />
          </div>

          <div className="mt-16">
            <Research />
          </div>

          <div className="mt-16">
            <Learn />
          </div>
        </main>

        {/* ── Onward ─────────────────────────────────────────────────────────── */}
        <footer className="mt-20 flex flex-col gap-6 border-t border-line-strong pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`${siteBasePath}/`}
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-foreground transition-colors data-hovered:border-foreground/50 ${focusRing}`}
          >
            <ArrowLeft className="size-4" strokeWidth={2.25} aria-hidden="true" /> Back to portfolio
          </Link>
          <Link
            href={`${siteBasePath}/the-search-evolution`}
            className={`group flex max-w-xl items-center gap-4 rounded-card border border-line-subtle p-5 transition-colors data-hovered:border-line-strong ${focusRing}`}
          >
            <span>
              <span className="block font-mono text-xs uppercase tracking-eyebrow text-muted-foreground">
                The five-year story
              </span>
              <span className="mt-1 block text-lg font-semibold text-foreground">
                Redesigning search
              </span>
              <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                How search got from hand-written Boolean strings to the point where this case study
                starts.
              </span>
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
