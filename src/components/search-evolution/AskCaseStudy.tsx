'use client';

// ─────────────────────────────────────────────────────────────────────────────
// THE SEARCH EVOLUTION, opened as a search.
//
// The top of the one-page view. The reader searches the case study the way
// customers searched Signal AI: first with a keyword query, then with their own
// groups, then by asking a question. Each mode gives the same four answers, so
// the reader feels how much less work each step asks for. Under it, the story
// in order: a contents list that links to each chapter further down the page.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, Bot, Goal, IdCardLanyard, Infinity as InfinityIcon, Search, type LucideIcon } from 'lucide-react';
import { COMMAND_BUTTON_COMPACT } from '../CommandPrompt';
import { Input, Label, Link as AriaLink, TextArea, TextField, ToggleButton } from 'react-aria-components';
import { Button } from '../Button';
import { CommandOutput } from '../CommandOutput';
import { IconLink } from '../IconLink';
import { Link } from '../Link';
import { StatRow } from '../StatRow';
import { ToggleGroup } from '../ToggleGroup';
import { ArrowDownIcon } from '../ui/arrow-down';

type Mode = 'keywords' | 'groups' | 'ask';
type Topic = 'role' | 'outcome' | 'limits' | 'agents';
type ChapterId = 'problem' | 'shifts' | 'next' | 'bridge' | 'learned';

const TOPICS: { id: Topic; label: string; question: string; Icon: LucideIcon }[] = [
  { id: 'role', label: 'My role', question: 'What was your role?', Icon: IdCardLanyard },
  { id: 'outcome', label: 'Outcome', question: 'What changed for customers?', Icon: Goal },
  { id: 'limits', label: 'Limits', question: 'What didn’t work?', Icon: InfinityIcon },
  { id: 'agents', label: 'AI agents', question: 'Where do AI agents come in?', Icon: Bot },
];

const QUESTION = Object.fromEntries(TOPICS.map((t) => [t.id, t.question])) as Record<Topic, string>;

/** The keyword query that stands behind each answer, as support would have written it in 2021. */
const KEYWORDS: Record<Topic, string> = {
  role: '("role" OR "designer" OR "team" OR "responsib*") AND ("search" OR "Signal AI") NOT ("buzzword*" OR "synergy")',
  outcome:
    '("customer*" OR "outcome" OR "result*" OR "impact" OR "metric*") AND ("search" OR "Custom Logic") NOT ("vanity metric*")',
  limits:
    '("did not work" OR "fail*" OR "limit*" OR "not good" OR "rating*") AND ("Ask AIQ" OR "chat") NOT ("everything went fine")',
  agents: '("AI agent*" OR "agent*" OR "Claude" OR "LLM") AND ("search" OR "brief") NOT ("hype")',
};

/** The chapter each answer comes from. */
const CHAPTER_FOR: Record<Topic, ChapterId> = {
  role: 'problem',
  outcome: 'shifts',
  limits: 'next',
  agents: 'shifts',
};

const OUTCOMES = [
  { value: '24.8k', label: 'searches built with user-defined groups, March to November 2026' },
  { value: '21.6%', label: 'of all new searches in November 2026' },
  { value: '23%', label: 'of active organisations asked Ask AIQ a question in November 2026' },
];

/** Reads typed text and finds the answer or chapter it is about. */
function find(text: string): { q?: Topic; open: ChapterId } | null {
  const t = ` ${text.toLowerCase()} `;
  const has = (words: string[]) => words.some((w) => t.includes(w));
  if (has(['agent', ' ai ', ' ai?', 'claude', 'llm'])) return { q: 'agents', open: 'shifts' };
  if (has(['wrong', 'fail', 'didn', 'did not', 'limit', 'rating', 'not work']))
    return { q: 'limits', open: 'next' };
  if (has(['customer', 'change', 'result', 'outcome', 'impact', 'metric', 'number']))
    return { q: 'outcome', open: 'shifts' };
  if (has(['role', 'team', 'designer', 'who '])) return { q: 'role', open: 'problem' };
  if (has(['problem'])) return { open: 'problem' };
  if (has(['shift'])) return { open: 'shifts' };
  if (has(['2.0', 'bridge'])) return { open: 'bridge' };
  if (has(['learn', 'lesson', 'takeaway'])) return { open: 'learned' };
  return null;
}

// Scout's small movements. Idle: the eyes look right, left, then down. Happy: the hat
// tips. Sad: the hat slips and the glasses drop. All of it stops for readers
// who ask for less motion.
const SCOUT_CSS = `
@keyframes scout-look{0%,40%,76%,100%{transform:translateX(0)}48%,56%{transform:translateX(1.2px)}64%,70%{transform:translateX(-1.2px)}}
@keyframes scout-tip{0%,65%,100%{transform:translateY(0) rotate(0deg)}78%,88%{transform:translateY(-1.6px) rotate(-7deg)}}
@keyframes scout-eyes{0%,40%,100%{transform:translate(0,0)}48%,56%{transform:translate(1.1px,0)}64%,70%{transform:translate(-1.1px,0)}80%,92%{transform:translate(0,1.1px)}}
.scout-hat,.scout-glasses,.scout-eyes{transition:transform 200ms ease-out}
.scout-idle .scout-glasses{animation:scout-look 6s ease-in-out infinite}
.scout-idle .scout-eyes{animation:scout-eyes 6s ease-in-out infinite}
.scout-happy .scout-hat{transform-origin:12px 11px;animation:scout-tip 2.6s ease-in-out infinite}
.scout-happy .scout-eyes{transform:translate(0,-0.8px)}
.scout-sad .scout-hat{transform-origin:5px 11px;transform:rotate(-14deg)}
.scout-sad .scout-glasses{transform:translateY(1.5px)}
.scout-sad .scout-eyes{transform:translate(-0.6px,1px)}
@media (prefers-reduced-motion:reduce){.scout-idle .scout-glasses,.scout-idle .scout-eyes,.scout-happy .scout-hat{animation:none}}
`;

/** Scout, the small detective who reacts to each search. */
function Scout({ mood }: { mood: 'idle' | 'happy' | 'sad' }) {
  return (
    <svg
      role="img"
      aria-label="Scout, a small detective character in a hat and glasses"
      className={`scout-${mood} size-18 shrink-0 overflow-visible`}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="scout-hat stroke-foreground">
        <path d="m19 11-2.11-6.657a2 2 0 0 0-2.752-1.148l-1.276.61A2 2 0 0 1 12 4H8.5a2 2 0 0 0-1.925 1.456L5 11" />
        <path d="M2 11h20" />
      </g>
      <g className="scout-glasses stroke-primary-strong">
        <path d="M14 18a2 2 0 0 0-4 0" />
        <circle cx="17" cy="18" r="3" className="fill-pink-soft" />
        <circle cx="7" cy="18" r="3" className="fill-pink-soft" />
        <g className="scout-eyes fill-foreground stroke-none">
          <circle cx="17" cy="18" r="0.9" />
          <circle cx="7" cy="18" r="0.9" />
        </g>
      </g>
    </svg>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-eyebrow uppercase text-primary-strong">{children}</p>;
}

/** A word or number an answer leans on. */
function Hit({ children }: { children: ReactNode }) {
  return <mark className="rounded-chip bg-pink-soft px-1 text-primary-strong">{children}</mark>;
}

const FIELD_INPUT =
  'w-full rounded-control border border-line-strong bg-surface px-3 py-2 font-body text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground data-hovered:border-primary data-focused:border-primary-strong data-focused:outline-2 data-focused:outline-solid data-focused:-outline-offset-2 data-focused:outline-primary-strong';

/** The frame every small picture sits in. */
const THUMB = 'aspect-16/10 overflow-hidden rounded-control border border-line-subtle bg-secondary';

/** A product screenshot, cropped to its top left. */
function ShotThumb({ src, alt }: { src: string; alt: string }) {
  return (
    <div className={THUMB}>
      <img src={src} alt={alt} loading="lazy" className="size-full object-cover object-left-top" />
    </div>
  );
}

/** A two-bar picture of one number beside another. The figures are in the text beside it. */
function BarsThumb({
  bars,
}: {
  bars: { label: string; value: string; height: string; strong?: boolean }[];
}) {
  return (
    <div className={`${THUMB} flex items-end justify-center gap-4 px-4 pt-3`} aria-hidden="true">
      {bars.map((bar) => (
        <div key={bar.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span
            className={`font-mono text-2xs ${bar.strong ? 'font-semibold text-primary-strong' : 'text-muted-foreground'}`}
          >
            {bar.value}
          </span>
          <span
            className={`w-full rounded-t-chip ${bar.strong ? 'bg-primary-strong' : 'bg-muted'}`}
            style={{ height: bar.height }}
          />
          <span className="pb-2 font-mono text-2xs text-muted-foreground">{bar.label}</span>
        </div>
      ))}
    </div>
  );
}

const AGENT_BARS = [
  { label: 'Oct', value: '2,800', height: '32%' },
  { label: 'Nov', value: '5,069', height: '58%', strong: true },
];

const RATING_BARS = [
  { label: 'Too little', value: '39%', height: '58%', strong: true },
  { label: 'Misread', value: '33%', height: '49%' },
];

/** One answer: the text and its source on the left, one picture on the right. */
function Answer({ children, visual }: { children: ReactNode; visual: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-1 basis-96 flex-col gap-3 text-sm text-foreground">{children}</div>
      <div className="w-72 max-w-full shrink">{visual}</div>
    </div>
  );
}

/** Where an answer comes from: an optional note, and a link to that part of the story. */
function Source({ href, label, note }: { href: string; label: string; note?: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs leading-6 text-muted-foreground">
      {note && <span>{note} ·</span>}
      <Link href={href}>{label}</Link>
    </p>
  );
}

function GroupBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-control border border-line-strong p-4">
      <span className="font-mono text-title">{title}</span>
      {children}
    </div>
  );
}

function Operator({ children }: { children: ReactNode }) {
  return (
    <span className="self-center rounded-chip bg-foreground px-2 py-0.5 font-mono text-2xs font-semibold leading-5 text-background">
      {children}
    </span>
  );
}

function Pill({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs ${strong ? 'bg-pink-soft text-primary-strong' : 'bg-secondary text-foreground'}`}
    >
      {children}
    </span>
  );
}

/** One line of the contents list: a link that jumps to its chapter further down the page. */
function ChapterLink({
  n,
  id,
  title,
  matched,
}: {
  n: string;
  id: ChapterId;
  title: string;
  matched: boolean;
}) {
  return (
    <li
      className={`border-l-2 border-t border-t-border transition-colors motion-reduce:transition-none ${
        matched ? 'border-l-primary-strong bg-card-hover' : 'border-l-transparent'
      }`}
    >
      <AriaLink
        href={`#${id}`}
        className="group flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2 px-4 py-4 text-base text-foreground outline-none transition-colors data-hovered:bg-card-hover data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:-outline-offset-2 data-focus-visible:outline-primary motion-reduce:transition-none"
      >
        <span className={`font-mono text-sm tabular-nums ${matched ? 'text-primary-strong' : 'text-muted-foreground'}`}>
          {n}
        </span>
        <span className={`min-w-0 flex-1 basis-60 group-data-hovered:underline ${matched ? 'font-semibold' : ''}`}>
          {title}
        </span>
        {matched && (
          <span className="rounded-full bg-pink-soft px-3 py-0.5 font-mono text-2xs font-medium leading-5 text-primary-strong">
            Answers your question
          </span>
        )}
        <ArrowDown
          className="size-4 shrink-0 text-primary-strong transition-transform group-data-hovered:translate-y-0.5 motion-reduce:transition-none"
          strokeWidth={2}
          aria-hidden="true"
        />
      </AriaLink>
    </li>
  );
}

const CHAPTERS: { id: ChapterId; title: string }[] = [
  { id: 'problem', title: 'The problem: search was too hard for customers to run themselves' },
  { id: 'shifts', title: 'Five design shifts' },
  { id: 'next', title: 'What came next: where chat answers ran out' },
  { id: 'bridge', title: 'The bridge: Search 2.0' },
  { id: 'learned', title: 'What I learned: four takeaways' },
];

export function AskCaseStudy({
  basePath,
}: {
  basePath: string;
  /** The way into the book: renders a button with the given content and classes. */
}) {
  const img = (name: string) => `${basePath}/search-2.0/${name}`;

  const [mode, setMode] = useState<Mode>('keywords');
  const [topic, setTopic] = useState<Topic>('role');
  // The chapter the current search points at. It is marked in the contents list.
  const [chapterHit, setChapterHit] = useState<ChapterId>('problem');
  const [query, setQuery] = useState(QUESTION.role);
  const [keywords, setKeywords] = useState(KEYWORDS.role);
  const [problem, setProblem] = useState<'syntax' | 'none' | null>(null);
  const typing = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTyping = () => {
    if (typing.current) clearInterval(typing.current);
    typing.current = null;
  };
  useEffect(() => stopTyping, []);

  /** Shows one of the four answers and opens its chapter. */
  const show = (id: Topic) => {
    setTopic(id);
    setChapterHit(CHAPTER_FOR[id]);
    setKeywords(KEYWORDS[id]);
    setProblem(null);
  };

  const pick = (id: Topic) => {
    stopTyping();
    show(id);
    setQuery(QUESTION[id]);
  };

  /** Picks a question and types it into the field, as if the reader had. */
  const ask = (id: Topic) => {
    stopTyping();
    show(id);
    const full = QUESTION[id];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setQuery(full);
      return;
    }
    let n = 0;
    setQuery('');
    typing.current = setInterval(() => {
      n += 2;
      setQuery(full.slice(0, n));
      if (n >= full.length) stopTyping();
    }, 24);
  };

  const onQuestion = (text: string) => {
    stopTyping();
    setQuery(text);
    const match = find(text);
    if (match) {
      if (match.q) {
        setTopic(match.q);
        setKeywords(KEYWORDS[match.q]);
      }
      setChapterHit(match.open);
      setProblem(null);
    } else {
      setProblem(text.trim().length > 2 ? 'none' : null);
    }
  };

  const onKeywords = (text: string) => {
    setKeywords(text);
    const valid = /\b(AND|OR|NOT)\b/.test(text) && /"[^"]+"/.test(text);
    if (!valid) {
      setProblem(text.trim().length > 0 ? 'syntax' : null);
      return;
    }
    const match = find(text);
    if (!match) {
      setProblem('none');
      return;
    }
    if (match.q) {
      setTopic(match.q);
      setQuery(QUESTION[match.q]);
    }
    setChapterHit(match.open);
    setProblem(null);
  };

  const changeMode = (next: Mode) => {
    stopTyping();
    setMode(next);
    setKeywords(KEYWORDS[topic]);
    setQuery(QUESTION[topic]);
    setProblem(null);
  };

  const answer = problem ? null : topic;
  const matchedChapter = problem ? null : chapterHit;

  const mood = problem ? 'sad' : mode === 'ask' ? 'happy' : 'idle';
  const scoutSays =
    problem === 'syntax'
      ? 'That one has me stumped.'
      : problem === 'none'
        ? 'No leads on that.'
        : mode === 'keywords'
          ? 'Keywords and operators only.'
          : mode === 'groups'
            ? 'Three groups. Easier to follow.'
            : 'Ask me. I will find it.';

  return (
    <div className="flex flex-col gap-12">
      <style>{SCOUT_CSS}</style>

      <header className="flex max-w-4xl flex-col gap-5">
        <Eyebrow>Signal AI · Search redesign · 2021 to 2026</Eyebrow>
        <h1 className="text-page-title-sm sm:text-page-title">
          Customers used to need us to set up their search. Now they ask a question.
        </h1>
        <p className="text-base">
          Search this case study the way customers searched Signal AI. Start with keywords, then switch to see what five years of design changed.
        </p>
      </header>

      <div className="flex flex-col">
        {/* Scout sits on the panel's top edge, above the title: hat outside, glasses just inside. */}
        <div className="pointer-events-none relative z-10 -mb-7 flex items-end gap-3 pl-5 sm:pl-8">
          <Scout mood={mood} />
          <p
            aria-hidden="true"
            className="mb-10 rounded-control border border-line-subtle bg-card px-3 py-1 font-mono text-2xs leading-5 text-muted-foreground"
          >
            {scoutSays}
          </p>
        </div>

        <section
          aria-labelledby="ask-h"
          className="flex flex-col overflow-hidden rounded-panel border border-border bg-surface"
        >
          <div className="flex flex-col gap-5 px-5 pb-6 pt-8 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="ask-h" className="text-h3">
                Search this case study
              </h2>
              <ToggleGroup
                aria-label="Choose how to search: keywords, own groups or ask"
                options={[
                  { id: 'keywords', label: 'Keywords' },
                  { id: 'groups', label: 'Own groups' },
                  { id: 'ask', label: 'Ask' },
                ]}
                selectedKey={mode}
                onSelectionChange={changeMode}
              />
            </div>

            {mode === 'keywords' && (
              <div className="flex flex-col gap-4">
                <Eyebrow>How search started · 2021</Eyebrow>
                <p className="max-w-3xl text-sm">
                  Hundreds of keywords per search, written for customers by our team. Edit the query, or try typing a plain question.
                </p>
                <TextField value={keywords} onChange={onKeywords} className="flex max-w-4xl flex-col gap-1.5">
                  <Label className="text-label text-foreground">Keyword query</Label>
                  <TextArea rows={3} spellCheck={false} className={`${FIELD_INPUT} min-h-24 resize-y`} />
                </TextField>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-muted-foreground">Set up by support:</span>
                  {TOPICS.map((t) => (
                    <ToggleButton
                      key={t.id}
                      isSelected={answer === t.id}
                      onChange={() => pick(t.id)}
                      className={COMMAND_BUTTON_COMPACT}
                    >
                      <t.Icon className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      {t.label}
                    </ToggleButton>
                  ))}
                </div>
              </div>
            )}

            {mode === 'groups' && (
              <div className="flex flex-col gap-4">
                <Eyebrow>Custom Logic · Launched March 2026</Eyebrow>
                <p className="max-w-3xl text-sm">
                  Customers name their own groups and join them with AND, OR and NOT. Change the first group.
                </p>
                <div className="flex flex-wrap items-stretch gap-3">
                  <GroupBox title="Tell me about">
                    <ToggleGroup
                      size="sm"
                      aria-label="Choose what the search is about"
                      options={TOPICS.map((t) => ({ id: t.id, label: t.label }))}
                      selectedKey={topic}
                      onSelectionChange={pick}
                      className="flex-wrap rounded-panel"
                    />
                  </GroupBox>
                  <Operator>AND</Operator>
                  <GroupBox title="With evidence">
                    <div className="flex flex-wrap gap-2">
                      <Pill strong>Numbers</Pill>
                      <Pill strong>Screenshots</Pill>
                    </div>
                  </GroupBox>
                  <Operator>NOT</Operator>
                  <GroupBox title="Leave out">
                    <div className="flex flex-wrap gap-2">
                      <Pill>Buzzwords</Pill>
                    </div>
                  </GroupBox>
                </div>
              </div>
            )}

            {mode === 'ask' && (
              <div className="flex flex-col gap-4">
                <Eyebrow>Ask AIQ · Since 2024</Eyebrow>
                <p className="max-w-3xl text-sm">
                  A plain question, answered with the evidence beside it. Type one, or pick one.
                </p>
                <TextField value={query} onChange={onQuestion} className="flex max-w-3xl flex-col gap-1.5">
                  <Label className="text-label text-foreground">Your question</Label>
                  <Input placeholder="Try: what was your role?" className={`${FIELD_INPUT} min-h-10`} />
                </TextField>
                <div className="flex flex-wrap gap-3">
                  {TOPICS.map((t) => (
                    <Button
                      key={t.id}
                      variant={answer === t.id ? 'primary' : 'secondary'}
                      size="sm"
                      aria-pressed={answer === t.id}
                      onPress={() => ask(t.id)}
                    >
                      <Search className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      {t.question}
                    </Button>
                  ))}
                </div>
              </div>
            )}

          </div>

          {answer === 'role' && (
            <CommandOutput command="role">
              <Answer
                visual={
                  <ShotThumb
                    src={img('data-blizzard.webp')}
                    alt="A dense graph of every search in Signal: red keyword dots joined by a tangle of cyan lines."
                  />
                }
              >
                <p className="max-w-3xl">
                  I was the <Hit>only product designer</Hit> on search for <Hit>five years</Hit>, working with 1 PM and 3 to 4 engineers. I took each step from research to launch.
                </p>
                <Source href="#problem" label="Start at the problem" note="Signal AI · 2021 to 2026" />
              </Answer>
            </CommandOutput>
          )}

          {answer === 'outcome' && (
            <CommandOutput command="outcome">
              <Answer
                visual={
                  <ShotThumb
                    src={img('grouping-after.png')}
                    alt="A Custom Logic search: two groups of companies and sources, each with its own AND or OR switch."
                  />
                }
              >
                <p className="max-w-3xl">
                  Customers build their own searches. Before launch, support and sales spent <Hit>7,560 hours</Hit> in customer accounts in 12 months.
                </p>
                <StatRow className="max-w-3xl" stats={OUTCOMES} />
                <Source href="#shifts" label="See the five design shifts" />
              </Answer>
            </CommandOutput>
          )}

          {answer === 'limits' && (
            <CommandOutput command="limits">
              <Answer visual={<BarsThumb bars={RATING_BARS} />}>
                <p className="max-w-3xl">
                  Chat answers ran out. Of about 95 “not good” comments on Ask AIQ, <Hit>about 39%</Hit> said nothing or too little came back and <Hit>about 33%</Hit> said the question was misread. It is a small, self-selected sample, and it shaped Search 2.0.
                </p>
                <Source href="#next" label="See what came next" />
              </Answer>
            </CommandOutput>
          )}

          {answer === 'agents' && (
            <CommandOutput command="agents">
              <Answer visual={<BarsThumb bars={AGENT_BARS} />}>
                <p className="max-w-3xl">
                  In November 2026 a colleague’s <Hit>AI agent</Hit> started building client searches from a brief, using Custom Logic. Monthly volume went from <Hit>2,800</Hit> in October to <Hit>5,069</Hit> in November. What is clear to a person is clear to an agent.
                </p>
                <Source href="#agents" label="See how the agent builds a search" />
              </Answer>
            </CommandOutput>
          )}

          {problem === 'syntax' && (
            <CommandOutput command="syntax error">
              <div className="flex flex-col items-start gap-4 text-sm text-foreground">
                <p className="max-w-3xl">
                  Expected quoted keywords joined by AND, OR or NOT. In 2021 this is where a customer emailed us. Support and sales spent <Hit>7,560 hours</Hit> in customer accounts in the 12 months before launch.
                </p>
                <Button variant="primary" size="sm" onPress={() => changeMode('ask')}>
                  Ask a question instead
                  <ArrowRight className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </Button>
              </div>
            </CommandOutput>
          )}

          {problem === 'none' && (
            <CommandOutput command="no match">
              <p className="max-w-3xl text-sm text-foreground">
                Nothing matches that yet. Try <Hit>role</Hit>, <Hit>customers</Hit>, <Hit>agents</Hit> or <Hit>lessons</Hit>, or pick a question above.
              </p>
            </CommandOutput>
          )}
        </section>
      </div>

      <section aria-labelledby="order-h" className="flex max-w-4xl flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="order-h" className="text-h3">
            The story in order
          </h2>
          <p className="font-mono text-xs text-muted-foreground">Each line jumps to its chapter.</p>
        </div>

        <ol className="border-b border-border">
          {CHAPTERS.map((c, i) => (
            <ChapterLink key={c.id} n={`0${i + 1}`} id={c.id} title={c.title} matched={matchedChapter === c.id} />
          ))}
        </ol>

        <div className="flex flex-wrap gap-3 pt-2">
          <IconLink href="#story" label="Read the full story" Icon={ArrowDownIcon} variant="primary" iconAfter />
        </div>
      </section>
    </div>
  );
}
