// ─────────────────────────────────────────────────────────────────────────────
// FROM A CUSTOMER’S QUESTION TO THE COVERAGE THAT MATTERS, CHEAPLY AND AT SCALE
//
// Written for a design manager with a minute. The header shows the idea in one
// picture, then the outcomes, then one card per setup step. Each card has a
// picture (still or animated, the reader chooses) beside the problem, the
// design and what testing changed. Product detail that isn't public stays out.
// ─────────────────────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Tag } from 'lucide-react';
import { siteBasePath as defaultBasePath } from '@/lib/siteBasePath';
import { Link } from './aria';
import { LessonList } from './LessonList';
import {
  CHAPTERS,
  OUTCOMES,
  PRINCIPLES,
  RESEARCH,
  SCREENS,
  type Chapter,
} from './question-to-system/content';
import { ChapterVisual } from './question-to-system/ChapterVisual';
import { StepArrow } from './question-to-system/ChapterStills';
import { HERO_PIXELS } from './question-to-system/heroPixels';

const focusRing =
  'outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary';
const nativeFocus =
  'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary';

const eyebrow = 'font-mono text-eyebrow uppercase';
const wrap = 'mx-auto w-full max-w-7xl px-4 sm:px-6';
const surfaceCard = 'rounded-card border border-line-subtle bg-surface p-6';
const lift =
  'transition duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:bg-card-hover hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0';
const pill = 'rounded-full bg-pink-soft px-2.5 py-0.5 font-mono text-2xs font-medium text-primary-strong';

/** Twelve articles; true means the AI tagged it. */
const HERO_ARTICLES = [true, true, false, true, false, false, true, true, false, true, true, false];

/** The header picture: a customer’s question turns into an AI tag. */
function HeroPicture() {
  return (
    <div className="flex min-w-0 max-w-lg flex-1 basis-96 flex-col gap-3">
      <div className="flex max-w-[88%] -rotate-1 flex-col gap-2 self-start rounded-panel bg-pink-soft px-6 py-5">
        <p className={`${eyebrow} text-primary-strong`}>A retailer asks</p>
        <p className="font-mono text-xl font-semibold tracking-tight text-primary-strong">
          “Find coverage about our womenswear.”
        </p>
      </div>
      <div className="flex items-center gap-3 pl-8">
        <StepArrow />
        <span className="rounded-chip bg-background px-2 py-0.5 font-mono text-xs text-muted-foreground">
          becomes an AI tag
        </span>
      </div>
      <div className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface p-6 shadow-panel">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Tag className="size-4" aria-hidden="true" />
            <span className="text-sm font-semibold">Acme womenswear</span>
          </div>
          <span className="font-mono text-xs text-muted-foreground">AI tag</span>
        </div>
        <p className="rounded-control border border-line-strong px-4 py-3 text-sm">
          Coverage of Acme’s women’s clothing, shoes and accessories.
        </p>
        <div
          role="img"
          aria-label="Twelve articles, seven tagged and five not tagged"
          className="grid grid-cols-12 gap-1.5"
        >
          {HERO_ARTICLES.map((tagged, i) => (
            <div
              key={i}
              className={`aspect-square rounded-chip ${tagged ? 'bg-primary-strong' : 'bg-muted'}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-chip bg-primary-strong" />
            Tagged
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-chip bg-muted" />
            Not tagged
          </span>
          <span>The AI reads each article and decides if it belongs.</span>
        </div>
      </div>
    </div>
  );
}

/** A small chart under each outcome figure. */
const OUTCOME_CHARTS: ReactNode[] = [
  <div key="revenue" className="mt-auto flex items-center gap-2 pt-3 font-mono text-xs text-muted-foreground">
    <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
    Q3 2026 · Early release
  </div>,
  <div
    key="cost"
    role="img"
    aria-label="Bar chart: about 80 dollars before, about 2 dollars 30 after"
    className="mt-auto flex flex-col gap-2 pt-3 font-mono text-xs"
  >
    <div className="flex items-center gap-3">
      <span className="w-14 text-muted-foreground">~$80</span>
      <div className="h-3 flex-1 rounded-chip bg-muted" />
    </div>
    <div className="flex items-center gap-3">
      <span className="w-14 text-primary-strong">~$2.30</span>
      <div className="h-3 flex-1">
        <div className="h-3 w-[3%] min-w-1.5 rounded-chip bg-primary-strong" />
      </div>
    </div>
  </div>,
  <div
    key="rollout"
    role="img"
    aria-label="106 dots, 5 of them highlighted"
    className="mt-auto flex flex-wrap gap-1 pt-3"
  >
    {Array.from({ length: 106 }, (_, i) => (
      <span
        key={i}
        className={`size-2 rounded-full ${i < 5 ? 'bg-primary-strong' : 'bg-pink opacity-45'}`}
      />
    ))}
  </div>,
];

function Outcomes() {
  return (
    <section aria-label="Outcomes" className={`${wrap} pt-12`}>
      <div className="grid gap-6 md:grid-cols-3">
        {OUTCOMES.map((outcome, i) => (
          <div key={outcome.kicker} className={`${surfaceCard} flex flex-col gap-3`}>
            <p className={`${eyebrow} text-muted-foreground`}>{outcome.kicker}</p>
            <p className="text-4xl font-semibold tracking-tight text-primary-strong lg:text-5xl">
              {outcome.value}
            </p>
            <p className="text-sm">{outcome.label}</p>
            {OUTCOME_CHARTS[i]}
          </div>
        ))}
      </div>
    </section>
  );
}

/** The four setup steps as links that jump to each chapter. */
function StepsNav() {
  return (
    <nav aria-label="Setup steps" className={`${wrap} flex flex-col gap-4 pt-16`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-h3 tracking-tight">Setup in four steps</h2>
        <p className="font-mono text-xs text-muted-foreground">
          For each one: the problem, what I designed and what testing changed.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CHAPTERS.map((chapter) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            className={`flex flex-col gap-2 rounded-card border border-line-subtle bg-card p-5 text-foreground ${lift} ${nativeFocus}`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-primary-strong">{chapter.n}</span>
                {chapter.status === 'proposal' && <span className={pill}>Proposal</span>}
              </span>
              <ArrowDown className="size-4 text-muted-foreground" aria-hidden="true" />
            </span>
            <span className="font-mono text-h3 tracking-tight">{chapter.name}</span>
            <span className="text-sm">{chapter.summary}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

/** One chapter: its picture beside the problem, the design and the learning. */
function ChapterCard({ chapter, flip }: { chapter: Chapter; flip: boolean }) {
  return (
    <section
      id={chapter.id}
      aria-labelledby={`${chapter.id}-h`}
      className="flex scroll-mt-6 flex-col gap-8 rounded-card border border-line-subtle bg-card p-5 md:p-10"
    >
      <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
        <span aria-hidden="true" className="font-mono text-display leading-none text-primary-strong">
          {chapter.n}
        </span>
        <div className="flex min-w-0 flex-1 basis-96 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <p className={`${eyebrow} text-primary-strong`}>{chapter.name}</p>
            {chapter.status === 'proposal' && (
              <span className={pill}>Design proposal, not live yet</span>
            )}
          </div>
          <h2 id={`${chapter.id}-h`} className="max-w-[26ch] text-page-title-sm text-foreground">
            {chapter.heading}
          </h2>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className={`grid min-w-0 ${flip ? 'lg:order-2' : ''}`}>
          <ChapterVisual id={chapter.id} name={chapter.name} />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <dl className="grid gap-6 sm:grid-cols-2">
            {[
              ['Problem', chapter.problem],
              ['Limit', chapter.limit],
            ].map(([label, text]) => (
              <div key={label} className="flex flex-col gap-2">
                <dt className={`${eyebrow} text-muted-foreground`}>{label}</dt>
                <dd className="text-body-sm text-foreground">{text}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-2 rounded-control border border-line-subtle bg-surface px-6 py-5">
            <p className={`${eyebrow} text-primary-strong`}>Design</p>
            <p className="text-base font-medium text-foreground">{chapter.solution}</p>
          </div>
          <div className="flex flex-col gap-2 rounded-control bg-pink-soft px-6 py-5">
            <p className={`${eyebrow} text-primary-strong`}>
              {chapter.status === 'proposal' ? 'Next' : 'Testing'}
            </p>
            <p className="text-body-sm text-primary-strong">{chapter.change}</p>
          </div>
          <ul aria-label="UX skills" className="mt-auto flex flex-wrap gap-2">
            {chapter.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full border border-line-strong px-3 py-1 font-mono text-2xs leading-5 text-foreground"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Screens({ basePath }: { basePath: string }) {
  return (
    <section id="screens" aria-labelledby="screens-h" className={`${wrap} flex scroll-mt-6 flex-col gap-8 pt-24`}>
      <div className="flex max-w-3xl flex-col gap-3">
        <p className={`${eyebrow} text-primary-strong`}>Design exploration</p>
        <h2 id="screens-h" className="text-page-title-sm sm:text-h2">
          Design ideas along the way.
        </h2>
        <p className="text-base">
          Six screens, in the order you meet them when you set up a key message analysis. Step 2 is an
          early idea, labelled as such.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SCREENS.map((screen, i) => (
          <article
            key={screen.file}
            className="flex flex-col overflow-hidden rounded-card border border-line-subtle bg-card"
          >
            <img
              src={`${basePath}/search-2.0/screens/${screen.file}`}
              alt={screen.alt}
              width={1440}
              height={1024}
              loading="lazy"
              className="block h-auto w-full border-b border-line-subtle bg-secondary"
            />
            <div className="flex flex-col gap-2 p-5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-medium text-primary-strong">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {screen.status === 'early-idea' && <span className={pill}>Early idea</span>}
              </div>
              <h3 className="text-title text-foreground">{screen.title}</h3>
              <p className="text-sm text-foreground">{screen.caption}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Research() {
  return (
    <section
      id="research"
      aria-labelledby="research-h"
      className="mt-24 scroll-mt-6 border-y border-line-subtle bg-secondary"
    >
      <div className={`${wrap} flex flex-wrap gap-x-16 gap-y-12 py-24`}>
        <div className="flex min-w-0 flex-1 basis-96 flex-col gap-3">
          <p className={`${eyebrow} text-primary-strong`}>05 · Research</p>
          <h2 id="research-h" className="text-page-title-sm sm:text-h2">
            How much research is enough?
          </h2>
          <p className="text-base">
            Enough to answer the questions that matter at each stage. Here, that meant small, quick
            rounds on the real product, not one big study.
          </p>
          <dl className="mt-5 grid gap-6 sm:grid-cols-2">
            {RESEARCH.stats.map((stat) => (
              <div key={stat.value} className={`${surfaceCard} flex flex-col-reverse justify-end gap-3`}>
                <dt className="text-sm">{stat.label}</dt>
                <dd className="text-stat text-primary-strong">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex min-w-0 flex-1 basis-96 flex-col self-end border-b border-border">
          {RESEARCH.points.map((point) => (
            <div key={point.title} className="flex flex-wrap gap-x-8 gap-y-2 border-t border-border py-5">
              <h3 className="w-48 shrink-0 text-title leading-7">{point.title}</h3>
              <p className="min-w-0 flex-1 basis-72 text-body-sm">{point.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The lessons sit on a dark band, whatever theme the rest of the page is in. */
function Learn() {
  return (
    <section id="learn" aria-labelledby="learn-h" className="dark scroll-mt-6 bg-muted text-foreground">
      <div className={`${wrap} flex flex-col gap-10 py-24`}>
        <div className="flex max-w-3xl flex-col gap-3">
          <p className={`${eyebrow} text-primary-strong`}>06 · Learn</p>
          <h2 id="learn-h" className="text-page-title-sm sm:text-h2">
            What I’d take to the next AI product.
          </h2>
          <p className="text-base">
            From two rounds of usability testing, and the synthesis after each.
          </p>
        </div>
        <LessonList lessons={PRINCIPLES.map((p) => ({ title: p.title, text: p.evidence }))} />
      </div>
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
      <header className="relative overflow-hidden border-b border-border">
        <svg
          aria-hidden="true"
          viewBox="0 0 720 600"
          preserveAspectRatio="xMaxYMin slice"
          className="pointer-events-none absolute right-0 top-0 h-full w-7/12 max-w-3xl"
        >
          {HERO_PIXELS.map(([x, y, colour, opacity]) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={10}
              height={10}
              opacity={opacity}
              className={colour === 'k' ? 'fill-pink' : 'fill-primary'}
            />
          ))}
        </svg>
        <div className={`${wrap} relative flex flex-col gap-14 pb-16 pt-3.5`}>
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
          <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-12">
            <div className="flex min-w-0 max-w-2xl flex-1 basis-96 flex-col gap-5">
              <p className="font-mono text-xs font-medium text-primary-strong">
                Signal AI · Search 2.0 · 2026
              </p>
              <h1 className="text-balance text-page-title-sm sm:text-page-title">
                From a customer’s question to the coverage that matters, cheaply and at scale
              </h1>
              <p className="text-base">
                Signal AI tracks news coverage for companies. I led the design of an AI assistant that
                turns a customer’s question into an AI tag: the AI reads each article and decides if it
                belongs.
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                Sole product designer · 1 PM, 3–4 engineers · Discovery through delivery
              </p>
            </div>
            <HeroPicture />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <Outcomes />
        <StepsNav />
        <div className={`${wrap} flex flex-col gap-8 pt-8`}>
          {CHAPTERS.map((chapter, i) => (
            <ChapterCard key={chapter.id} chapter={chapter} flip={i % 2 === 1} />
          ))}
        </div>
        <Screens basePath={siteBasePath} />
        <Research />
        <Learn />
      </main>

      <div className={`${wrap} pb-20`}>
        {/* ── Onward ─────────────────────────────────────────────────────────── */}
        <footer className="flex flex-col gap-6 pt-16 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`${siteBasePath}/`}
            className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-foreground transition-colors data-hovered:border-foreground/50 ${focusRing}`}
          >
            <ArrowLeft className="size-4" strokeWidth={2.25} aria-hidden="true" /> Back to portfolio
          </Link>
          <Link
            href={`${siteBasePath}/the-search-evolution`}
            className={`group flex max-w-xl items-center gap-4 rounded-card border border-line-subtle bg-card p-6 transition duration-150 data-hovered:-translate-y-0.5 data-hovered:border-line-strong data-hovered:bg-card-hover data-hovered:shadow-card-hover motion-reduce:transition-none motion-reduce:data-hovered:translate-y-0 ${focusRing}`}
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
