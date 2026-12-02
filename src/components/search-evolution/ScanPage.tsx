'use client';

// ─────────────────────────────────────────────────────────────────────────────
// THE SEARCH EVOLUTION, as one page to scan.
//
// Written for someone with two minutes: the outcome and my role first, then the
// problem, then five design shifts with one visual each, and what came next. The full story, with
// its animated demos, stays in the book (see StoryBook).
// ─────────────────────────────────────────────────────────────────────────────

import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ChevronsLeftRight, MousePointerClick } from 'lucide-react';
import { Button, ToggleButton } from 'react-aria-components';
import { ToggleGroup } from '../ToggleGroup';
import {
  AgentBuildFigure,
  AskAiqComplaints,
  AskAiqDemo,
  AskAiqUsage,
  AskTopicsDemo,
  CustomerQuote,
  CustomLogicChart,
  Shot,
} from './demos';
import { HardcoverBook } from './HardcoverBook';
import { SteamMug } from './StoryBook';

const OUTCOMES = [
  { value: '24.9k', label: 'searches built with user-defined groups since launch in March 2026' },
  { value: '21.6%', label: 'of all new searches in November 2026, up from 0.5% before launch' },
  { value: '23%', label: 'of active organisations asked Ask AIQ a question in November 2026' },
];

/** One half of the hero's before / after pair: a labelled card around a product screenshot. */
function HeroShot({
  label,
  by,
  after,
  children,
}: {
  label: string;
  by: string;
  after?: boolean;
  children: ReactNode;
}) {
  return (
    <figure
      className={`rounded-xl bg-white p-4 sm:p-5 ${
        after ? 'border-2 border-primary-strong' : 'border border-foreground/15'
      }`}
    >
      <figcaption className="mb-3 flex items-baseline justify-between gap-4 text-xs">
        <span
          className={`font-semibold uppercase tracking-[0.14em] ${
            after ? 'text-primary-strong' : 'text-[#6B5D52]'
          }`}
        >
          {label}
        </span>
        <span className="text-[#6B5D52]">{by}</span>
      </figcaption>
      {children}
    </figure>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary-strong">
      {children}
    </p>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="space-y-2">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="max-w-3xl text-xl font-semibold leading-snug text-foreground sm:text-2xl">
        {title}
      </h2>
    </div>
  );
}

/**
 * Two screenshots in one frame, with a divider to drag: the "before" shows to
 * its left, the "after" to its right. A range input does the work, so it also
 * answers to the arrow keys.
 */
function BeforeAfter({
  before,
  after,
  caption,
}: {
  before: { src: string; alt: string };
  after: { src: string; alt: string };
  caption: ReactNode;
}) {
  const [pos, setPos] = useState(50);
  const tag =
    'pointer-events-none absolute top-3 rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-opacity';
  return (
    <figure>
      <div className="relative aspect-[3/2] select-none overflow-hidden rounded-lg border border-foreground/10 bg-white">
        <img
          src={after.src}
          alt={after.alt}
          className="absolute inset-0 size-full object-contain p-3"
          draggable={false}
        />
        <div
          className="absolute inset-0 bg-[#22242E]"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img
            src={before.src}
            alt={before.alt}
            className="absolute inset-0 size-full object-contain"
            draggable={false}
          />
        </div>
        <span
          className={`${tag} left-3 bg-white text-[#22242E]`}
          style={{ opacity: pos > 14 ? 1 : 0 }}
          aria-hidden="true"
        >
          Before
        </span>
        <span
          className={`${tag} right-3 bg-[#22242E] text-white`}
          style={{ opacity: pos < 86 ? 1 : 0 }}
          aria-hidden="true"
        >
          After
        </span>
        {/* The divider and its handle. */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary-strong"
          style={{ left: `${pos}%` }}
          aria-hidden="true"
        >
          <span className="absolute left-1/2 top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary-strong text-white shadow-md">
            <ChevronsLeftRight className="size-4" strokeWidth={2.25} />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Reveal before or after. Left shows more of the after screenshot, right more of the before."
          className="peer absolute inset-0 size-full cursor-ew-resize opacity-0"
        />
        <span className="pointer-events-none absolute inset-0 rounded-lg ring-2 ring-inset ring-primary-strong opacity-0 peer-focus-visible:opacity-100" />
      </div>
      <figcaption className="mt-2 text-[12px] leading-5 text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

/**
 * Two screenshots as a pile of two cards: the "after" lies partly over the
 * "before". Clicking either card swaps which one is on top.
 */
function StackedShots({
  before,
  after,
  caption,
}: {
  before: { src: string; alt: string };
  after: { src: string; alt: string };
  caption: ReactNode;
}) {
  const [front, setFront] = useState<'before' | 'after'>('after');
  const card = (which: 'before' | 'after', shot: { src: string; alt: string }, place: string) => {
    const onTop = front === which;
    return (
      <ToggleButton
        isSelected={onTop}
        onChange={() => setFront(onTop ? (which === 'before' ? 'after' : 'before') : which)}
        aria-label={`${which === 'before' ? 'Before' : 'After'} screenshot, ${
          onTop ? 'on top' : 'underneath: bring to the top'
        }`}
        className={`group absolute cursor-pointer rounded-xl transition-[transform,filter,opacity] duration-300 ease-out data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-primary-strong motion-reduce:transition-none ${place} ${
          onTop
            ? 'z-[2] drop-shadow-[0_10px_18px_rgba(44,36,22,0.22)]'
            : 'z-[1] scale-[0.97] opacity-80 saturate-[0.7] data-hovered:opacity-100 data-hovered:saturate-100'
        }`}
      >
        <img src={shot.src} alt={shot.alt} className="block w-full" draggable={false} />
        <span
          className={`pointer-events-none absolute left-5 top-0 rounded-full px-2.5 py-1 shadow-sm text-[11px] font-medium uppercase tracking-[0.12em] ${
            which === 'before' ? 'bg-white text-[#22242E]' : 'bg-[#22242E] text-white'
          }`}
          aria-hidden="true"
        >
          {which === 'before' ? 'Before' : 'After'}
        </span>
      </ToggleButton>
    );
  };
  return (
    <figure>
      <div className="relative aspect-[10/7]">
        {card('before', before, 'left-0 top-0 w-[80%] origin-top-left')}
        {card('after', after, 'bottom-0 right-0 w-[72%] origin-bottom-right')}
      </div>
      <figcaption className="mt-2 flex items-start gap-1.5 text-[12px] leading-5 text-muted-foreground">
        <MousePointerClick className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

/**
 * One visual slot with two views: the product screenshot (shown first) and a
 * recreation the reader can try.
 */
function ShotOrDemo({ shot, demo }: { shot: ReactNode; demo: ReactNode }) {
  const [view, setView] = useState<'shot' | 'demo'>('shot');
  return (
    <div>
      {/* The quick scan has no arrow-key paging, so the group's arrow keys are safe here. */}
      <ToggleGroup
        size="sm"
        aria-label="Choose what to show"
        options={[
          { id: 'shot', label: 'Screenshot' },
          { id: 'demo', label: 'Try it' },
        ]}
        selectedKey={view}
        onSelectionChange={setView}
        className="mb-3"
      />
      {view === 'shot' ? shot : demo}
    </div>
  );
}

/** One design shift: a short text column beside one large visual. */
function ShiftRow({
  n,
  when,
  from,
  to,
  problem,
  design,
  designLabel = 'What I designed',
  extra,
  children,
}: {
  n: string;
  when: string;
  from: string;
  to: string;
  problem: string;
  design: string;
  designLabel?: string;
  /** Evidence for this shift, set full width under the text and visual. */
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="border-t border-foreground/10 pt-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
      <div>
        <p className="flex items-baseline gap-3 text-xs text-muted-foreground">
          <span className="text-2xl font-semibold tabular-nums text-primary-strong">{n}</span>
          <span className="uppercase tracking-[0.14em]">{when}</span>
        </p>
        <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground sm:text-xl">
          <span className="text-muted-foreground">From {from}</span>{' '}
          <span className="text-primary-strong" aria-hidden="true">
            →
          </span>
          <span className="sr-only"> to </span> {to}
        </h3>
        <dl className="mt-4 space-y-3 text-sm leading-6">
          <div>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Problem
            </dt>
            <dd className="mt-0.5 text-foreground/90">{problem}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {designLabel}
            </dt>
            <dd className="mt-0.5 text-foreground/90">{design}</dd>
          </div>
        </dl>
      </div>
      <div className="min-w-0">{children}</div>
      </div>
      {extra && <div className="mt-8">{extra}</div>}
    </article>
  );
}

export function ScanPage({
  basePath,
  bookLink,
  viewToggle,
}: {
  basePath: string;
  /** The Book / One page switch, shown top right. */
  viewToggle: ReactNode;
  /**
   * The way into the book: a link, or a button that switches the view in place.
   * The className styles hover with `data-hovered:`, so render a React Aria
   * Button or Link.
   */
  bookLink: (children: ReactNode, className: string) => ReactNode;
}) {
  const img = (name: string) => `${basePath}/search-2.0/${name}`;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-3.5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <nav
          aria-label="Breadcrumb"
          className="flex min-h-[30px] flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <a href={`${basePath}/`} className="transition-colors hover:text-primary-strong">
            Portfolio
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-primary-strong" aria-current="page">
            Redesigning search
          </span>
        </nav>
        {viewToggle}
      </div>

      {/* ── Hero: the outcome, my role and the before / after, in one view ──── */}
      <header className="mt-10 grid items-start gap-x-12 gap-y-10 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <p className="text-sm font-medium text-primary-strong">
            Signal AI · Search redesign · 2021–2026
          </p>
          <h1 className="mt-5 text-page-title-sm sm:text-page-title">
            Customers used to need us to set up their search. Now they ask a question.
          </h1>
          <p className="mt-6 text-base leading-7 text-foreground/80">
            For five years I was the only product designer on search. I took it from long keyword lists our own teams wrote by hand, to searches customers build themselves, to questions they ask in plain language.
          </p>
          <p className="mt-6 text-sm leading-6 text-muted-foreground">
            Only product designer · 1 product manager, 3–4 engineers · From research to launch
          </p>
        </div>

        <div>
          <HeroShot label="Before" by="Written by our services team">
            <img
              src={img('structure-before.webp')}
              alt="The old search builder: a dark wall of about forty keyword, source and list chips, such as Business Wire, PR Newswire, Benzinga and Zacks, with no grouping or labels."
              className="block w-full rounded-lg bg-[#22242E]"
              draggable={false}
            />
          </HeroShot>
          <p className="flex items-center gap-2.5 px-5 py-4 text-sm font-medium text-primary-strong">
            <ArrowDown className="size-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
            Redesigned around the question the customer is asking
          </p>
          <HeroShot after label="After" by="Asked by the customer">
            <AskAiqDemo />
          </HeroShot>
        </div>
      </header>

      <dl className="mt-10 grid gap-x-10 gap-y-6 border-t border-foreground/15 pt-8 sm:grid-cols-3">
        {OUTCOMES.map((o) => (
          <div key={o.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1.5 text-sm leading-6 text-foreground/80">{o.label}</dt>
            <dd className="text-3xl font-bold leading-tight tracking-tight text-primary-strong lg:text-4xl">
              {o.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* ── The problem ────────────────────────────────────────────────────── */}
      <section aria-labelledby="problem-h" className="mt-20 space-y-6">
        <div className="space-y-2">
          <Eyebrow>The problem</Eyebrow>
          <h2
            id="problem-h"
            className="max-w-3xl text-xl font-semibold leading-snug text-foreground sm:text-2xl"
          >
            Search was too hard for customers to run themselves. We were asking them to be search architects.
          </h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
          <div className="space-y-5">
            <div className="rounded-xl border border-border bg-white/60 p-5">
              <p className="text-4xl font-semibold leading-none tracking-tight text-primary-strong sm:text-5xl">
                7,560
              </p>
              <p className="mt-3 text-sm leading-6 text-foreground">
                hours our support and customer success teams spent logged into customer accounts in 12 months, much of it building searches for them.
              </p>
            </div>
            <ul className="space-y-3 text-sm leading-6 text-foreground/90">
              {[
                [
                  'Hundreds of keywords per search',
                  'Users typed every variation of a term so that no mention was missed.',
                ],
                [
                  'Ready-made topics went unused',
                  'Signal already had AI-trained companies and topics to search by, but they were hard to find and hard to trust.',
                ],
                [
                  'Layers of linked searches',
                  'One business question became several searches that only the person who built them understood.',
                ],
              ].map(([lead, rest]) => (
                <li key={lead} className="flex gap-3">
                  <span
                    className="mt-[9px] size-1.5 shrink-0 rounded-full bg-primary-strong"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-foreground">{lead}.</strong> {rest}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <Shot
            dark
            src={img('data-blizzard.webp')}
            alt="A dense network graph titled The Data Blizzard: clusters of red dots around the edge, labelled millions of keywords, joined by a tangle of cyan lines, labelled interconnected searches."
            caption={
              <>
                Every search in Signal. <span className="text-[#C2362F]">Red dots</span>: keywords.{' '}
                <span className="text-[#0E7C86]">Cyan lines</span>: searches that depend on other
                searches.
              </>
            }
          />
        </div>
      </section>

      {/* ── Five design shifts ─────────────────────────────────────────────── */}
      <section aria-labelledby="shifts-h" className="mt-20">
        <div className="mb-8 space-y-2">
          <Eyebrow>What I did</Eyebrow>
          <h2
            id="shifts-h"
            className="max-w-3xl text-xl font-semibold leading-snug text-foreground sm:text-2xl"
          >
            Five design shifts, each taking work off the user.
          </h2>
        </div>
        <div className="space-y-10">
          <ShiftRow
            n="01"
            when="Year 2"
            from="recall"
            to="recognition"
            problem="Signal had hundreds of ready-made companies and topics to search by, but users could only find one by typing its exact name."
            design="Users ask in their own words, such as “more topics similar to Environment”, and Signal suggests matching topics to add in one click."
          >
            <ShotOrDemo
              shot={
                <Shot
                  src={img('similar-topics.png')}
                  alt="A saved search with three companies and the topic Environment. In a side panel the user asks for more topics similar to Environment, and the product suggests Climate Action, Renewable Energy and Sustainable Living, with Yes and No buttons to add them."
                  caption="Product screenshot. Asking for topics similar to “Environment” brings back three trained topics to add."
                />
              }
              demo={<AskTopicsDemo />}
            />
          </ShiftRow>

          <ShiftRow
            n="02"
            when="Year 3"
            from="query syntax"
            to="visual structure"
            problem="A complex query was a wall of text. You could build it, but a teammate couldn’t read it back."
            design="I split the single query string into labelled rows: companies, topics and exclusions."
          >
            <BeforeAfter
              before={{
                src: img('structure-before.webp'),
                alt: 'Before: the old search builder, a dark wall of about forty keyword, source and list chips with no grouping or labels.',
              }}
              after={{
                src: img('structure-after.png'),
                alt: 'After: the same kind of search as labelled rows. Organisations, Topics, Reading Lists and Keywords each have their own colour-coded row, with a highlighted Exclude section below holding its own keywords and organisations.',
              }}
              caption="Product screenshots. Drag the divider: one unlabelled wall of terms, then the same kind of search as labelled rows."
            />
          </ShiftRow>

          <ShiftRow
            n="03"
            when="Year 4 · launched March 2026"
            from="the system’s categories"
            to="the user’s own groups"
            problem="Users could only group terms of the same type. A question like “any Mars brand, in the context of Mars Inc., in UK media” needed several searches feeding into each other, and only the person who built them could follow the logic."
            design="A feature we launched as Custom Logic. Users make their own groups, mixing companies, products, topics and sources, and choose AND, OR or NOT for each. The whole question sits in one search a teammate can read back."
            extra={
              <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
                <CustomLogicChart />
                <div className="space-y-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      What happened after launch
                    </p>
                    <ul className="mt-2 space-y-2.5 text-sm leading-6 text-foreground/90">
                      {[
                        [
                          'Adoption was immediate',
                          'Monthly creation rose about tenfold in the launch month, then held between 2,400 and 2,950 from May to October.',
                        ],
                        [
                          'It became a default',
                          'Its share of new searches has grown every month since June, to more than one in five.',
                        ],
                        [
                          'It changed how our own teams work',
                          'Customer success keep Custom Logic searches as templates, and customers ask about it by name in renewal and trial conversations.',
                        ],
                      ].map(([lead, rest]) => (
                        <li key={lead} className="flex gap-3">
                          <span
                            className="mt-[9px] size-1.5 shrink-0 rounded-full bg-primary-strong"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="font-semibold text-foreground">{lead}.</strong> {rest}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <CustomerQuote />
                </div>
              </div>
            }
          >
            <StackedShots
              before={{
                src: img('grouping-before.png'),
                alt: 'Before: three saved searches in the old dark builder, joined by red arrows. Each search pulls in other saved searches, such as Mars Food UK, which is itself built from separate Dolmio, Ben’s Original and Mars Food searches.',
              }}
              after={{
                src: img('grouping-after.png'),
                alt: 'After: one search in the new builder. A first group holds Mars, Inc., Mars Wrigley, Skittle and Mars (chocolate bar); a second group holds the sources Global Tier 1 and Premier Social. Each group has its own AND or OR switch, and a separate group lists the terms to exclude.',
              }}
              caption="Product screenshots. Click either one to bring it to the top: several linked searches, then one search with its own groups."
            />
          </ShiftRow>

          <ShiftRow
            n="04"
            when="November 2026"
            from="a UI for people"
            to="a UI agents choose too"
            problem="Colleagues built an internal tool that lets an AI agent, Claude, set up a client’s searches from a written brief. An agent can build any kind of search. Which kind would it choose, and could a person still check its work?"
            design="I designed Custom Logic for people. What makes it easy for a person to read (one search, named groups, AND and OR written out) also makes it easy for an agent to write and for a person to check. The agent now regularly chooses it over chaining several searches together, and November’s volume nearly doubled."
            designLabel="What I learned"
          >
            <AgentBuildFigure />
          </ShiftRow>

          <ShiftRow
            n="05"
            when="Since 2024 · Ask AIQ"
            from="constructing queries"
            to="asking a question"
            problem="People don’t come to Signal to build searches. They come with questions about their business."
            design="Ask AIQ, a chat assistant inside Signal. Users ask in plain language and get a researched answer drawn from their own media coverage, with the articles it is based on. They can ask once, or schedule the question to run on repeat."
            extra={<AskAiqUsage />}
          >
            <AskAiqDemo />
          </ShiftRow>
        </div>
      </section>

      {/* ── Where it ran out, and the bridge to the next case study ─────────── */}
      <section aria-labelledby="next-h" className="mt-20 space-y-6">
        <div className="space-y-2">
          <Eyebrow>What came next</Eyebrow>
          <h2
            id="next-h"
            className="max-w-3xl text-xl font-semibold leading-snug text-foreground sm:text-2xl"
          >
            Asking a question proved the demand. It also showed where a chat answer runs out.
          </h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
          <AskAiqComplaints />
          <div className="space-y-4 text-sm leading-6 text-foreground/90">
            <p>
              To find out why usage had levelled off, I read every written comment left on a “not good” rating. Almost none were about crashes. The most common complaint was an answer that came back empty, or thin, when the user knew the coverage was there.
            </p>
            <p>
              A chat answer finds what it can in the moment. When it misses, nobody can see what it searched. And a question people want answered every week gets answered from scratch every time.
            </p>
            <div className="rounded-xl border-2 border-primary-strong bg-white/60 p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary-strong">
                The bridge · Search 2.0
              </p>
              <p className="mt-2 text-base font-semibold leading-snug text-foreground">
                Keep the plain-language question. Change what stands behind it.
              </p>
              <p className="mt-2">
                Search 2.0 is designed to close that gap. The user first chooses the coverage to look at, then describes what they’re looking for, and the AI labels every matching article as it arrives. Users can always see what was searched, and the answer stays up to date.
              </p>
              <a
                href={`${basePath}/question-to-system`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                Read the case study: From a customer’s question to the coverage that matters, cheaply and at scale
                <ArrowRight className="size-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── What I learned ─────────────────────────────────────────────────── */}
      <section aria-labelledby="learned-h" className="mt-20 space-y-6">
        <div className="space-y-2">
          <Eyebrow>What I learned</Eyebrow>
          <h2
            id="learned-h"
            className="max-w-3xl text-xl font-semibold leading-snug text-foreground sm:text-2xl"
          >
            Four things I’d take to the next product.
          </h2>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2">
          {[
            [
              'Stay faithful to what the user intends, not to how the system works',
              'An experience feels intuitive when it starts from what the user is trying to do. When search mirrored how the system was built, users worked around it. When it followed their intention, they adopted it.',
            ],
            [
              'Make it readable before you make it powerful',
              'Splitting the query into labelled rows was the least exciting change. Every later step depended on it, because users can only take control of logic they can see.',
            ],
            [
              'What is clear to a person is clear to an agent',
              'I never designed Custom Logic for AI agents. A structure that a teammate can read back turned out to be one an agent can write and a person can check.',
            ],
            [
              'A healthy metric can hide an unhappy user',
              'Ask AIQ’s error rate was about 3%, and it looked fine. Reading the comments showed answers that “succeeded” while coming back empty. I now pair every number with what people say.',
            ],
          ].map(([lead, rest], i) => (
            <li key={lead} className="rounded-xl border border-border bg-white/60 p-5">
              <p className="text-2xl font-semibold tabular-nums leading-none text-primary-strong">
                {i + 1}
              </p>
              <h3 className="mt-3 text-base font-semibold leading-snug text-foreground">{lead}</h3>
              <p className="mt-1.5 text-sm leading-6 text-foreground/90">{rest}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── The way into the book ──────────────────────────────────────────── */}
      <section
        aria-labelledby="book-invite"
        className="group/invite mt-20 grid items-center gap-x-10 gap-y-6 overflow-hidden rounded-2xl border border-foreground/10 bg-gradient-to-b from-secondary to-[#F1D9C8] px-6 py-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:px-10"
      >
        <div className="mx-auto h-52 w-44 transition-transform duration-500 ease-out group-hover/invite:-translate-y-1.5 group-hover/invite:rotate-[-2deg] motion-reduce:transition-none sm:mx-0">
          <HardcoverBook className="size-full [--u:5.5px]" />
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-primary-strong">
            Got time for a coffee?
          </p>
          <h2 id="book-invite" className="mt-2 text-xl font-semibold leading-snug text-foreground">
            Want the reasoning behind each step?
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-foreground/80">
            The full story is told as a short book, with demos you can try.
          </p>
          {bookLink(
            <>
              <SteamMug steaming className="size-[18px]" />
              Read it as a book
              <ArrowRight
                className="size-4 transition-transform group-data-hovered/cta:translate-x-1 motion-reduce:transition-none"
                strokeWidth={2.25}
                aria-hidden="true"
              />
            </>,
            'group/cta mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-shadow data-hovered:shadow-lg',
          )}
        </div>
      </section>

      {/* ── The way out ────────────────────────────────────────────────────── */}
      <footer className="mt-10 border-t border-foreground/10 pt-6">
        <a
          href={`${basePath}/`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          <ArrowLeft className="size-4" strokeWidth={2.25} aria-hidden="true" /> Back to portfolio
        </a>
      </footer>
    </div>
  );
}
