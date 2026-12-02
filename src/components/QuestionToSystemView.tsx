// ─────────────────────────────────────────────────────────────────────────────
// FROM A CUSTOMER’S QUESTION TO THE COVERAGE THAT MATTERS, CHEAPLY AND AT SCALE
//
// Written for a design manager with a minute. Each chapter is one card in the
// shape of the homepage's featured card: a mini demo on one side, and on the
// other the problem, the design, and what research taught me next. Product
// detail that isn't public stays out.
// ─────────────────────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { siteBasePath as defaultBasePath } from '@/lib/siteBasePath';
import { Link } from './aria';
import {
  CHAPTERS,
  LEARN_METHOD,
  OUTCOMES,
  PRINCIPLES,
  type Chapter,
} from './question-to-system/content';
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
    { label: 'Design', text: chapter.solution },
    { label: 'Learning', text: chapter.learning, note: 'From research synthesis' },
  ];
  return (
    <section
      id={chapter.id}
      aria-labelledby={`${chapter.id}-h`}
      className="flex scroll-mt-6 flex-col overflow-hidden rounded-card border border-line-subtle bg-background md:flex-row"
    >
      <div className="flex items-center bg-muted/40 md:w-1/2">
        <div className="relative aspect-[13/9] w-full">{DEMOS[chapter.id]('size-full')}</div>
      </div>

      <div className="flex flex-1 flex-col justify-center p-6 md:p-8">
        <p className={`${eyebrow} text-primary-strong`}>
          {chapter.n} · {chapter.name}
        </p>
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
              <dd className="text-sm leading-6 text-foreground">
                {line.text}
                {line.note && (
                  <span className="mt-1.5 block font-mono text-2xs text-primary-strong">
                    {line.note}
                  </span>
                )}
              </dd>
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
    <section aria-label="Outcomes" className="mt-10 border-y border-line-strong py-6">
      <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-3">
        {OUTCOMES.map((outcome) => (
          <div key={outcome.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm leading-6 text-foreground/80">{outcome.label}</dt>
            <dd className="text-3xl font-bold leading-tight tracking-tight text-primary-strong">
              {outcome.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Figures are for the wider search work this is part of.
      </p>
    </section>
  );
}

function Learn() {
  return (
    <section id="learn" aria-labelledby="learn-h" className="scroll-mt-6 pt-4">
      <p className={`${eyebrow} text-primary-strong`}>05 · Learn</p>
      <h2
        id="learn-h"
        className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl"
      >
        What I’d take to the next AI product.
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-foreground/85">{LEARN_METHOD}</p>

      <ol className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {PRINCIPLES.map((principle, i) => (
          <li key={principle.title} className="border-l-2 border-primary-strong pl-5">
            <p className="font-mono text-xs text-primary-strong">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 text-lg font-semibold leading-snug text-foreground">
              {principle.title}
            </h3>
            <p className="mt-2 text-base leading-7 text-foreground/85">{principle.evidence}</p>
          </li>
        ))}
      </ol>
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

        <main>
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
              Signal AI tracks news coverage for companies. I led the design of a tagging agent: a
              customer asks a question in plain words, and the agent guides them step by step to the
              coverage they’re really after. Here are four problems we found, what we designed for
              each, and what testing taught us next.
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
            className={`group flex max-w-xl items-center gap-4 rounded-card border border-line-subtle p-5 transition-colors data-hovered:border-line-hover ${focusRing}`}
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
