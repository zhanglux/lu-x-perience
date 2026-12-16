'use client';

// ─────────────────────────────────────────────────────────────────────────────
// THE SEARCH EVOLUTION, told as a storybook.
//
// Each chapter is one or two spreads: the story on the left page, an
// illustration on the right. The illustrations are either real product
// screenshots or small interactive recreations (see search-evolution/demos).
// The book itself (page turning, one-page mode) lives in StoryBook.
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button, Link } from 'react-aria-components';
import { Button as SiteButton } from './Button';
import { siteBasePath as defaultBasePath } from '@/lib/siteBasePath';
import {
  BOOK_CSS,
  StoryBook,
  type ChapterMarker,
  type Spread,
} from './search-evolution/StoryBook';
import {
  AgentBuildFigure,
  AskAiqComplaints,
  AskAiqDemo,
  ChapterArrival,
  CustomLogicImpact,
  LogicDemo,
  QuestionDemo,
  RoleAndCost,
  Shot,
  StructureDemo,
  SuggestDemo,
} from './search-evolution/demos';
import {
  BOOK_SUBTITLE,
  BOOK_TITLE,
  CoverArt,
  HardcoverBook,
} from './search-evolution/HardcoverBook';
import { ScanPage } from './search-evolution/ScanPage';

interface SearchEvolutionViewProps {
  siteBasePath?: string;
}

// ── Page furniture ───────────────────────────────────────────────────────────

function ChapterHead({ n, title, meta }: { n: string; title: string; meta?: string }) {
  return (
    <header className="mb-4">
      <p className="text-2xs font-medium uppercase tracking-caps text-primary-strong">{n}</p>
      <h2 className="mt-2 text-book-title font-semibold leading-[1.2] tracking-tight text-foreground">
        {title}
      </h2>
      {meta && <p className="mt-3 text-xs text-muted-foreground">{meta}</p>}
    </header>
  );
}

function P({ children, gap }: { children: ReactNode; gap?: boolean }) {
  return (
    <p
      className={`mb-3 text-book-body leading-[1.8] text-foreground/90 ${
        gap ? 'mt-5' : ''
      }`}
    >
      {children}
    </p>
  );
}

/** A line the story leans on, set larger. */
function Pull({ children }: { children: ReactNode }) {
  return (
    <p className="my-4 border-l-2 border-primary-strong pl-4 text-base font-medium leading-[1.6] text-foreground">
      {children}
    </p>
  );
}

// A bridge is the question that carries the story from one chapter into the
// next. It opens the page above the new chapter's heading, separated by a rule,
// and is set larger than body text but smaller than a chapter title.
function BridgeLead({ children, after }: { children: ReactNode; after?: boolean }) {
  return (
    <p className={`text-base leading-[1.7] text-foreground ${after ? 'mt-5' : ''}`}>
      {children}
    </p>
  );
}

function BridgeQuestion({ children }: { children: ReactNode }) {
  return (
    <p className="mt-5 border-l-2 border-primary-strong pl-4 text-xl font-medium leading-[1.4] text-foreground">
      {children}
    </p>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 mt-5 text-2xs font-medium uppercase tracking-caps text-muted-foreground first:mt-0">
      {children}
    </p>
  );
}

/**
 * Opens the "design shift" part of a chapter. Same label style as the UX shift
 * box it leads up to, but with a rule instead of a filled panel.
 */
function DesignShiftLabel() {
  return (
    <p className="mb-2.5 mt-5 flex items-center gap-3 text-2xs font-medium uppercase tracking-caps text-primary-strong first:mt-0">
      The design shift
      <span className="h-px flex-1 bg-primary-strong/30" aria-hidden="true" />
    </p>
  );
}

function Shift({ from, to }: { from: string; to: string }) {
  return (
    <div className="mt-5 rounded-control bg-secondary px-4 py-3.5">
      <p className="text-2xs font-medium uppercase tracking-caps text-primary-strong">
        The UX shift
      </p>
      <p className="mt-1 text-book-lede font-medium leading-snug text-foreground">
        From {from} <span aria-hidden="true">→</span>
        <span className="sr-only"> to </span> {to}.
      </p>
    </div>
  );
}

function Bullets({ items }: { items: { lead: string; rest: string }[] }) {
  return (
    <ul className="mb-3 space-y-2">
      {items.map((item) => (
        <li
          key={item.lead}
          className="flex gap-3 text-book-body leading-[1.8] text-foreground/90"
        >
          <span
            className="mt-2 size-1.5 shrink-0 rounded-full bg-primary-strong"
            aria-hidden="true"
          />
          <span>
            <strong className="font-semibold text-foreground">{item.lead}:</strong> {item.rest}
          </span>
        </li>
      ))}
    </ul>
  );
}

// ── The book's contents ──────────────────────────────────────────────────────

const CHAPTERS: ChapterMarker[] = [
  { label: 'Intro', title: 'How search changed over five years', spread: 1 },
  {
    label: '1 · Keywords',
    title: 'Where we started: search only experts could use',
    spread: 2,
  },
  { label: '2 · Recognition', title: 'Suggesting terms so users don’t have to remember them', spread: 5 },
  { label: '3 · Structure', title: 'Breaking one giant query into smaller parts', spread: 6 },
  { label: '4 · Grouping', title: 'Letting users group terms their own way', spread: 7 },
  { label: '5 · Agents', title: 'A UI built for people, chosen by agents', spread: 10 },
  {
    label: '6 · Questions',
    title: 'Asking a question instead of building a search',
    spread: 11,
  },
  { label: '7 · Limits', title: 'Where a chat answer runs out', spread: 13 },
  { label: 'What’s next', title: 'Results, and what’s next', spread: 14 },
];

function buildSpreads(basePath: string, go: (spread: number) => void): Spread[] {
  const img = (name: string) => `${basePath}/search-2.0/${name}`;

  return [
    // ── Cover ────────────────────────────────────────────────────────────────
    {
      id: 'cover',
      chapter: 0,
      right: (
        <CoverArt
          heading
          /* off-system: the cover’s type scales in em from this size, like a printed jacket. */
          className="text-[17px]"
          action={
            <Button
              onPress={() => go(1)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-background px-4 py-2 text-sm font-medium text-foreground transition-transform data-hovered:translate-x-0.5"
            >
              Start reading <ArrowRight className="size-4" strokeWidth={2.25} aria-hidden="true" />
            </Button>
          }
        />
      ),
      // One-page mode: the closed book beside its title.
      flat: (
        <div className="grid items-center gap-2 bg-gradient-to-b from-secondary to-tint px-6 py-8 sm:grid-cols-2 sm:px-10">
          <HardcoverBook className="h-[250px] [--u:7px] sm:h-[340px] sm:[--u:9.5px]" />
          <div>
            <p className="text-2xs uppercase tracking-caps text-muted-foreground">
              Case study · Signal AI · 2021 – present
            </p>
            <h1 className="mt-3 text-foreground text-page-title-sm sm:text-page-title">
              {BOOK_TITLE}
            </h1>
            <p className="mt-3 text-base leading-snug text-foreground/80">{BOOK_SUBTITLE}</p>
            <p className="mt-4 text-xs text-muted-foreground">Lu Zhang · Product designer</p>
            <Button
              onPress={() => go(1)}
              className="mt-5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
            >
              Start reading <ArrowDown className="size-4" strokeWidth={2.25} aria-hidden="true" />
            </Button>
          </div>
        </div>
      ),
    },

    // ── Introduction ─────────────────────────────────────────────────────────
    {
      id: 'intro',
      chapter: 0,
      left: (
        <>
          <ChapterHead n="Introduction" title="How search changed over five years" />
          <P>
            Search has always been at the heart of Signal. But for a long time, getting meaningful
            results meant understanding how to work around the system.
          </P>
          <P>
            Users had to know which keywords to use, remember the exact names of Signal’s ready-made topics, write complicated AND/OR queries and sometimes chain several searches together, all to answer one business question.
          </P>
          <P>
            Meanwhile, our own teams were spending a lot of time doing that work for customers.
          </P>
          <P>
            Over five years, as the only product designer on the team, I redesigned that experience step by step: from a search only experts could build, to one customers build themselves, to simply asking a question.
          </P>
          <Pull>This is the story of those steps, and what I learned at each one.</Pull>
        </>
      ),
      right: (
        <>
          <Label>Contents</Label>
          <ol className="mt-3">
            {CHAPTERS.slice(1).map((c, i) => (
              <li key={c.label} className="border-t border-line-subtle last:border-b">
                <Button
                  onPress={() => go(c.spread)}
                  className="group flex w-full items-baseline gap-4 py-3.5 text-left"
                >
                  <span className="text-xs tabular-nums text-primary-strong">0{i + 1}</span>
                  <span className="flex-1 text-book-item leading-snug text-foreground group-data-hovered:underline">
                    {c.title}
                  </span>
                  <ArrowRight
                    className="size-[18px] shrink-0 self-center text-primary-strong transition-transform group-data-hovered:translate-x-1"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                </Button>
              </li>
            ))}
          </ol>
        </>
      ),
    },

    // ── Chapter 1 ────────────────────────────────────────────────────────────
    {
      id: 'ch1-team',
      chapter: 1,
      left: (
        <>
          <ChapterHead
            n="Chapter 1"
            title="Where we started: search only experts could use"
            meta="Year 1–3 · Signal Web App"
          />
          <P>
            I joined the Signal Web App team as its only product designer, working with one product manager and three to four engineers.
          </P>
          <P>
            I covered the whole design process: research with the product manager, talking to users, exploring and testing ideas, and working with engineers until each change shipped.
          </P>
          <P>Our first problem was a basic one:</P>
          <Pull>Users couldn’t easily manage their own searches.</Pull>
          <P>
            The system was rigid and complicated, and our own teams often had to step in and do the work for customers.
          </P>
        </>
      ),
      right: <RoleAndCost />,
    },
    {
      id: 'ch1-keywords',
      chapter: 1,
      left: (
        <>
          <Label>Problem 01</Label>
          <h3 className="mb-3 text-lg font-semibold leading-snug text-foreground">
            Why were users still relying on hundreds of keywords?
          </h3>
          <P>
            From day one, Signal had AI-trained companies and topics that users could search by, in place of long hand-written keyword queries. In practice, users still reached for keywords first. Why?
          </P>
          <Bullets
            items={[
              {
                lead: 'Hard to discover',
                rest: 'Users couldn’t easily find the right company or topic in the interface.',
              },
              {
                lead: 'Hard to trust',
                rest: 'A trained topic didn’t always match exactly what the user had in mind.',
              },
            ]}
          />
          <P>So users fell back on what they understood: keywords.</P>
        </>
      ),
      right: (
        <div className="flex h-full flex-col justify-center gap-6">
          <Shot
            dark
            src={img('keywords-soup.png')}
            alt="The old search bar holding one statistic typed out as many separate keywords: 83 percent, eighty-three percent, 83%, and so on."
            caption="Product screenshot. A user typing out every variation of one term, so that no mention is missed."
          />
          <Shot
            dark
            src={img('search-builder-v1.png')}
            alt="The old search builder filled with dozens of hand-entered keywords and sources."
            caption="Product screenshot. A single search built from dozens of hand-entered keywords and sources."
          />
        </div>
      ),
    },
    {
      id: 'ch1-figure',
      chapter: 1,
      left: (
        <>
          <P>
            The graph illustrates the scale of this behaviour. The red dots represent millions of
            keywords used across Signal searches.
          </P>
          <P>This created two problems.</P>
          <P>
            First, users were afraid of missing coverage. They tried to predict every way something could be mentioned, which led to huge keyword lists that were hard to maintain and costly to run.
          </P>
          <P>
            Second, harder business questions often turned into layers of searches that depended on each other. The cyan lines in Figure 1 show those links.
          </P>
          <P>
            The person who built them might understand the logic. It was rarely obvious to anyone else.
          </P>
          <Pull>
            We weren’t just asking users to search. We were asking them to become search
            architects.
          </Pull>
        </>
      ),
      right: (
        <div className="flex h-full flex-col justify-center">
          <Shot
            dark
            src={img('figure-1-keyword-graph.webp')}
            alt="A dense network graph: clusters of red dots around the edge joined by a tangle of cyan lines."
            caption={
              <>
                <strong className="font-medium text-foreground">Figure 1.</strong>{' '}
                <span /* off-system: matches the dot colour in the Figure 1 image */ className="text-[#C2362F]">Red dots</span>: keywords used across Signal
                searches. <span /* off-system: matches the line colour in the Figure 1 image */ className="text-[#0E7C86]">Cyan lines</span>: the relationships
                between searches.
              </>
            }
          />
        </div>
      ),
    },

    // ── Chapter 2 ────────────────────────────────────────────────────────────
    {
      id: 'ch2',
      chapter: 2,
      left: (
        <>
          <ChapterHead
            n="Chapter 2"
            title="Suggesting terms so users don’t have to remember them"
            meta="Year 2 · Helping users find what Signal already had"
          />
          <P>
            We already had hundreds of well-trained companies and topics. The problem was that users could only find them if they knew exactly what to look for.
          </P>
          <P>
            Unless you remembered that “Climate Change” existed in the catalogue, you’d probably go
            back to building your own keyword list.
          </P>
          <P>
            The opportunity was to connect the words users naturally use with what Signal already knew.
          </P>
          <DesignShiftLabel />
          <P>
            I stopped asking users to remember exact names, and let them search in their own words.
          </P>
          <P>
            Type something familiar, like “environment”, and the system understands what you mean and suggests trained topics such as Climate Change, Eco Energy and Sustainability. No exact name needed.
          </P>
        </>
      ),
      right: (
        <>
          <SuggestDemo />
          <Shift from="recall" to="recognition" />
          <P gap>
            A hard memory task became a simple choice. Users could find what Signal already had, using words they already knew.
          </P>
          <P>
            It was a small change to the interaction, but an important step in making Signal’s AI usable by more people.
          </P>
        </>
      ),
    },

    // ── Chapter 3 ────────────────────────────────────────────────────────────
    {
      id: 'ch3',
      chapter: 3,
      left: (
        <>
          <ChapterHead
            n="Chapter 3"
            title="Breaking one giant query into smaller parts"
            meta="Year 3 · Making complex searches understandable"
          />
          <P>Finding the right terms was one problem. Understanding a finished search was another.</P>
          <P>
            Even when users had replaced hundreds of keywords with trained companies and topics, their searches were still hard to read.
          </P>
          <P>
            A complex query was essentially a wall of text. You could build it, but could you read
            it back and confidently explain what it was doing? Could a teammate understand it?
          </P>
          <P>I needed to change how users saw the logic behind a search.</P>
          <DesignShiftLabel />
          <P>
            I broke the single, intimidating query into clearly labelled rows: companies, topics and exclusions.
          </P>
          <P>
            Users no longer scanned a wall of terms. They could see each part and what it added to the search.
          </P>
          <P>
            A search became something closer to a document: structured, readable and easier for a
            teammate to audit.
          </P>
        </>
      ),
      right: (
        <>
          <StructureDemo />
          <Shift from="query syntax" to="visual structure" />
          <P gap>
            This was the quietest step, and perhaps the most important. Once users could see the logic, they could understand it, manage it and, later, take control of it.
          </P>
        </>
      ),
    },

    // ── Chapter 4 ────────────────────────────────────────────────────────────
    {
      id: 'ch4-problem',
      chapter: 4,
      left: (
        <>
          <BridgeLead>
            But a new question emerged. We had reduced the number of keywords. We had made searches
            easier to read.
          </BridgeLead>
          <BridgeQuestion>
            So why were users still building multiple interconnected searches?
          </BridgeQuestion>
          <BridgeLead after>
            Because being able to see the structure didn’t make it flexible enough.
          </BridgeLead>
          <div className="mt-8 border-t border-border pt-8">
            <ChapterHead
              n="Chapter 4"
              title="Letting users group terms their own way"
              meta="Year 4 · Letting users define what belongs together"
            />
          </div>
          <P>
            The new layout made searches easier to read, but one limit remained: users could only group terms of the same type.
          </P>
          <P>Real business questions don’t follow those categories.</P>
        </>
      ),
      right: (
        <div className="flex h-full flex-col justify-center">
          <P>Consider a user who wants to track Mars Inc. and its products across UK media:</P>
          <p className="mb-5 mt-1 text-base font-medium leading-[1.6] text-foreground">
            (Mars Food <span className="text-primary-strong">OR</span> M&amp;M’s Chocolate{' '}
            <span className="text-primary-strong">OR</span> Skittles{' '}
            <span className="text-primary-strong">OR</span> Galaxy){' '}
            <span className="text-primary-strong">AND</span> Mars Inc.{' '}
            <span className="text-primary-strong">AND</span> UK media list
          </p>
          <P>
            From a business perspective, these brands and products belong together. The user wants
            to capture coverage mentioning any of them, within the context of Mars Inc. and UK
            media.
          </P>
          <P>
            But our system kept organisations, products and other types in separate categories. Users couldn’t put them in one group and say “any of these”.
          </P>
          <Pull>
            The system thought in types. Users thought in business relationships. The two didn’t always line up.
          </Pull>
        </div>
      ),
    },
    {
      id: 'ch4-shift',
      chapter: 4,
      left: (
        <>
          <DesignShiftLabel />
          <P>
            I designed flexible groups. Users can mix companies, products, topics and sources in one group, then choose how the groups relate with AND, OR and NOT.
          </P>
          <P>
            Users could finally organise a search around their business question, not around the system’s categories.
          </P>
          <Shift from="the system’s categories" to="the user’s own groups" />
          <div className="mt-5">
            <Shot
              crop
              src={img('Categorized-Clarity.png')}
              alt="The new search builder: two groups of entities and sources, each with its own AND or OR switch, and a separate exclusion group."
              caption="Product screenshot. Groups mix companies, products and sources, each with its own AND / OR switch."
            />
          </div>
        </>
      ),
      right: (
        <>
          <LogicDemo />
          <P gap>
            Users could now express the relationships they cared about in one search, without splitting the logic across several.
          </P>
        </>
      ),
    },

    {
      id: 'ch4-impact',
      chapter: 4,
      left: (
        <>
          <Label>After launch</Label>
          <h3 className="mb-3 text-lg font-semibold leading-snug text-foreground">
            Within nine months, one in five new searches was built this way.
          </h3>
          <P>
            We shipped it to every customer in March 2026 as Custom Logic. I expected it to matter
            most to the handful of power users who had asked for it.
          </P>
          <P>
            It went further than that. More than 1,500 were created in the launch month, and creation
            held steady through the summer. Its share of all new searches has grown every month
            since June.
          </P>
          <Bullets
            items={[
              {
                lead: 'For customers',
                rest: 'One search replaces the layers of linked searches and exclusions that complex monitoring used to need.',
              },
              {
                lead: 'For our teams',
                rest: 'Customer success keep Custom Logic searches as templates and copy them to set up new ones.',
              },
              {
                lead: 'For the business',
                rest: 'Customers ask about it by name in renewal and trial conversations, and it is now part of customer training.',
              },
            ]}
          />
          <Pull>
            One search type can now express what the other three can, and combinations they can’t.
          </Pull>
        </>
      ),
      right: <CustomLogicImpact />,
    },

    // ── Chapter 5 ────────────────────────────────────────────────────────────
    {
      id: 'ch5-agents',
      chapter: 5,
      left: (
        <>
          <BridgeLead>Then, in November, the numbers nearly doubled in a single month.</BridgeLead>
          <BridgeQuestion>Who was building all these searches?</BridgeQuestion>
          <div className="mt-8 border-t border-border pt-8">
            <ChapterHead
              n="Chapter 5"
              title="A UI built for people, chosen by agents"
              meta="Year 5 · An AI agent starts building searches"
            />
          </div>
          <P>
            Colleagues had built an internal tool that lets an AI agent, Claude, set up a client’s searches from a written brief. Where the brief needs mixed AND and OR logic, the agent now regularly chooses Custom Logic, where it would once have chained several searches together.
          </P>
          <P>
            I didn’t design Custom Logic for agents. But what makes it easy for a person to read (one search, named groups, AND and OR written out) also makes it easy for an agent to write and for a person to check.
          </P>
          <P>
            Most of November’s jump came from searches created in our own internal accounts. In customer accounts, creation rose by about a third. I can’t separate the timing from other causes, so I take it as evidence, not proof.
          </P>
        </>
      ),
      right: (
        <>
          <AgentBuildFigure />
          <Shift from="a UI for people" to="a UI agents choose too" />
        </>
      ),
    },

    // ── Chapter 6 ────────────────────────────────────────────────────────────
    {
      id: 'ch6-question',
      chapter: 6,
      left: (
        <>
          <BridgeLead>
            But there was still a fundamental assumption underneath everything we’d built: that
            someone, a person or an agent, has to build a search.
          </BridgeLead>
          <BridgeQuestion>What if that assumption was wrong?</BridgeQuestion>
          <ChapterArrival>
            <ChapterHead
              n="Chapter 6"
              title="Asking a question instead of building a search"
              meta="Since 2024 · Ask AIQ"
            />
          </ChapterArrival>
          <P>People don’t come to Signal because they want to build searches.</P>
          <P>They come with questions about their business.</P>
          <P>
            That’s the job they want done. They don’t care how many keywords, groups or operators it takes to get there.
          </P>
          <P>
            We had been testing this in parallel with the search builder since 2024, with a
            completely different kind of interface.
          </P>
        </>
      ),
      right: <QuestionDemo />,
    },
    {
      id: 'ch6-shift',
      chapter: 6,
      left: (
        <>
          <DesignShiftLabel />
          <P>
            Ask AIQ is a chat assistant inside Signal. Users type a question in plain language and get a researched answer drawn from their own media coverage, with the articles it is based on.
          </P>
          <P>
            There are no topics to find, no groups to arrange and no AND or OR to choose. A question can be asked once, or scheduled to run on repeat.
          </P>
          <Bullets
            items={[
              {
                lead: 'Adoption',
                rest: '23% of active organisations asked a question in November 2026, up from 15% in January.',
              },
              {
                lead: 'Volume',
                rest: 'Conversations grew about four times over in spring 2025 and have held at roughly 2,200 to 4,400 a month since.',
              },
              {
                lead: 'Repeat use',
                rest: 'Scheduled runs now make up 42% of messages. People want the same question answered again and again.',
              },
            ]}
          />
          <Shift from="constructing queries" to="asking a question" />
        </>
      ),
      right: (
        <>
          <AskAiqDemo />
          <P gap>
            This changes what users have to do. They no longer translate a business question into search logic. They just ask it.
          </P>
        </>
      ),
    },

    // ── Chapter 7 ────────────────────────────────────────────────────────────
    {
      id: 'ch7-limits',
      chapter: 7,
      left: (
        <>
          <ChapterHead
            n="Chapter 7"
            title="Where a chat answer runs out"
            meta="What the feedback said"
          />
          <P>
            Usage was steady, but it had stopped growing, and only about half of the answers users
            rated were rated “good”. I wanted to know why.
          </P>
          <P>
            I read every written comment left on a “not good” rating, next to the question that
            had been asked.
          </P>
          <P>
            Almost none were crashes. The most common complaint was an answer that came back
            empty, or thin, for coverage the user knew was in the platform. The next was a
            question that had been misread.
          </P>
          <Pull>
            To the system these answers were a success. To the user they were a failure nobody
            could see.
          </Pull>
          <P>
            A chat answer finds what it can in the moment. When it misses, the user can’t see what it searched. And a question people want answered every week gets answered from scratch every time.
          </P>
        </>
      ),
      right: (
        <div className="flex h-full flex-col justify-center">
          <AskAiqComplaints />
        </div>
      ),
    },

    // ── The bridge, and what's next ──────────────────────────────────────────────
    {
      id: 'next',
      chapter: 8,
      left: (
        <>
          <Label>The bridge</Label>
          <h3 className="mb-3 text-lg font-semibold leading-snug text-foreground">
            Keep the plain-language question. Change what stands behind it.
          </h3>
          <P>
            That is the idea behind Search 2.0. It is designed to close the gap Ask AIQ exposed,
            and it splits the job in two:
          </P>
          <P>
            <strong className="font-semibold text-foreground">1. Choose the coverage.</strong> The user sets which coverage to look at, so they can always see what was searched.
          </P>
          <P>
            <strong className="font-semibold text-foreground">
              2. Describe what you’re looking for.
            </strong>{' '}
            The user writes it in plain language, and the AI labels every matching article as it arrives, so the answer stays up to date.
          </P>
          <div className="mt-4">
            <Shot
              crop
              src={img('ai-tags-in-search.png')}
              alt="An advanced search called Acme Corp Tier 1. Articles carry AI tags such as Cost of living, a panel on the right lists AI tags to filter by, and a pop-up shows which tags an article matched."
              caption="Product screenshot. AI tags in an advanced search: applied to incoming coverage and used as filters."
            />
          </div>
          <Link
            href={`${basePath}/question-to-system`}
            className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
          >
            Read that story: From a customer’s question to the coverage that matters, cheaply and at scale
            <ArrowRight className="size-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
          </Link>
        </>
      ),
      right: (
        <div className="flex h-full flex-col justify-center">
          <ChapterHead n="What’s next?" title="Search still has further to go." />
          <P>
            What started as helping customers manage their own searches has grown into something bigger: rethinking how people get answers from information, and how much of the hard work the product should do for them.
          </P>
          <ul className="my-3 border-y border-line-subtle">
            {[
              ['keywords', 'intelligence'],
              ['rigid structures', 'flexible logic'],
              ['a UI for people', 'a UI for people and agents'],
              ['query building', 'asking a question'],
            ].map(([from, to]) => (
              <li
                key={from}
                className="flex items-baseline gap-3 border-t border-line-subtle py-2.5 text-book-item first:border-t-0"
              >
                <span className="flex-1 text-muted-foreground">{from}</span>
                <span className="text-primary-strong" aria-hidden="true">
                  →
                </span>
                <span className="sr-only">to</span>
                <span className="flex-1 text-foreground">{to}</span>
              </li>
            ))}
          </ul>
          <P>The next chapter is still being written.</P>
          <P>
            The direction remains the same: less effort spent telling the system how to work, and
            more time spent understanding what matters.
          </P>
          <Link
            href={`${basePath}/`}
            className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-foreground transition-colors data-hovered:border-foreground/50"
          >
            <ArrowLeft className="size-4" strokeWidth={2.25} aria-hidden="true" /> Back to portfolio
          </Link>
        </div>
      ),
    },
  ];
}

// ── Page ─────────────────────────────────────────────────────────────────────

export function SearchEvolutionView({
  siteBasePath = defaultBasePath,
}: SearchEvolutionViewProps) {
  const build = useCallback(
    (go: (spread: number) => void) => buildSpreads(siteBasePath, go),
    [siteBasePath]
  );

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <style>{BOOK_CSS}</style>

      <main id="main" tabIndex={-1}>
        <StoryBook
          build={build}
          chapters={CHAPTERS}
          title="Redesigning search"
          scan={(openBook, viewToggle) => (
            <ScanPage
              basePath={siteBasePath}
              viewToggle={viewToggle}
              chapters={CHAPTERS.slice(1).map((c) => c.title)}
              bookLink={(children, variant) => (
                <SiteButton variant={variant} onPress={openBook}>
                  {children}
                </SiteButton>
              )}
            />
          )}
          breadcrumb={
            <>
              <a href={`${siteBasePath}/`} className="transition-colors hover:text-primary-strong">
                Portfolio
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-primary-strong" aria-current="page">
                Redesigning search
              </span>
            </>
          }
        />
      </main>
    </div>
  );
}
