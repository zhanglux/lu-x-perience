# From a Question to an Intelligent System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a case study page at `/question-to-system` that follows one client question through five stages of Search 2.0, built with empty image slots until Lu's exports arrive, then listed on the homepage.

**Architecture:** One typed content file holds all copy and image slots. Four small presentational components (question card, path overview and rail, design figure, spread) are composed by one view. Only the rail and the figure are client components. The homepage card is added last, once the lead images exist.

**Tech Stack:** Next.js 15 static export, React 19, Tailwind 4 with the site's design tokens, react-aria-components, motion, lucide-react.

**Spec:** `specs/2026-11-29-question-to-system-design.md`

## Global Constraints

- No invented product UI. A missing image renders an empty framed slot showing its expected filename, never a mock-up.
- No content gated behind scroll or animation. With JavaScript off or `prefers-reduced-motion` on, the page reads the same.
- No client names and no colleague names in copy, alt text or captions. The client is "a UK retailer". Quotes are attributed by role.
- No credit, quota, seat or allowance figures. Reusable public figures, verbatim: "$1.15M of GRR influenced in Q3 2026 (beta)", "~35× cheaper per 10k articles, from ~$80 to ~$2.30", "5 → 106 clients we can confidently scale to, all $100k+ accounts".
- No claim of customer validation, accuracy, adoption or task time.
- Every figure on the question card comes from the spec's "The device" section. No illustrative numbers.
- Captions start with "Product screenshot.", "Design." or "Prototype."
- Design tokens only: the new files are not in the showcase list, so `npm run check:tokens` must pass on them without `off-system:` comments.
- British spelling; match the voice of `src/components/search-evolution/ScanPage.tsx`.
- No new dependencies.
- There is no test suite. Checks are `npm run lint`, `npx tsc --noEmit`, `npm run check:tokens` and the browser preview.
- `npm run build` rewrites `docs/`. Run it only in Task 5.
- Do not commit until Lu asks. "Commit" steps mean: stage nothing, report the task done.

## Review Focus

1. Image slot with `src: null`: the spread shows a framed slot with the filename and status, keeps its layout, and offers no enlarge button.
2. Phone width (375px): the path overview stacks, the rail is absent, the three-line row stacks, the question card and table do not cause horizontal scroll.
3. Reduced motion and no JavaScript: the rail line is fully drawn, every chapter is visible, anchor links work.
4. GitHub Pages base path: rail and overview links jump to their chapter without reloading, and image URLs carry `siteBasePath`.
5. Copy leak: no client or colleague name in any new file (checked by grep in Task 4).

---

### Task 1: Content

**Files:**
- Create: `src/components/question-to-system/content.ts`

**Interfaces:**
- Produces:
  ```ts
  export type ImageStatus = 'Product screenshot' | 'Design' | 'Prototype';
  export interface DesignImage {
    /** Filename without extension, e.g. '01-define-lead'. Shown in the empty slot. */
    slot: string;
    /** Path under public/, e.g. '/question-to-system/01-define-lead.webp'. null until Lu supplies it. */
    src: string | null;
    status: ImageStatus;
    alt: string;
    caption: string; // without the status prefix
  }
  export interface CardLayer { chapter: 0 | 1 | 2 | 3 | 4 | 5; label: string; text: string }
  export interface Chapter {
    id: 'define' | 'instruct' | 'evolve' | 'process' | 'learn';
    n: '01' | '02' | '03' | '04' | '05';
    name: string;          // 'Define'
    overview: string;      // the decision in one sentence, for the path overview
    heading: string;       // the challenge, as a sentence
    challenge?: string; constraint?: string; decision?: string; // absent on 'learn'
    body: string[];        // paragraphs, about 120 words in total
    research?: { saw: string; changed: string; quote?: { text: string; role: string } };
    lead?: DesignImage;    // absent on 'learn'
    support: DesignImage[];
    note?: string;         // chapter 04: 'Current design work, not yet live.'
  }
  export const QUESTION: string;            // 'Find coverage about our womenswear'
  export const CARD_LAYERS: CardLayer[];    // six entries, chapters 0 to 5
  export const CHAPTERS: Chapter[];         // five entries
  export const RESEARCH_ROUNDS: { when: string; who: string; what: string }[]; // two entries
  export const LEARNED: { saw: string; changed: string; chapter: Chapter['id'] }[]; // four rows
  export const NOT_PROVEN: string[];
  export const OUTCOMES: { value: string; label: string }[]; // three entries
  ```

- [ ] **Step 1: Write `content.ts`** with the types above and all copy.
  - `CARD_LAYERS`, chapter headings, the three lines per chapter, research notes, `LEARNED` rows and `OUTCOMES` come from the spec's "The device", "Chapters", "Copy" and Global Constraints, tightened for voice but not changed in fact.
  - `body` is new writing, about 120 words per chapter, using only facts stated in the spec.
  - Quote for chapter 02: "it's that kind of whole empty page thing", role "Client setup specialist, internal test, September 2026".
  - `RESEARCH_ROUNDS`: "July 2026 · six participants · first version" and "September 2026 · six participants · second version", both "internal client-facing staff".
  - Every `lead.src` and `support` starts as `null` / `[]`. `lead.status` defaults to `'Design'`. Placeholder `alt` and `caption` describe the intended screen and are replaced in Task 5.
  - Chapter 04 `note`: "Current design work, not yet live."

- [ ] **Step 2: Verify**

  Run: `npx tsc --noEmit`
  Expected: no errors.

  Run: `grep -n -i -E "m&s|marks ?(&|and) ?spencer|barclays|deloitte|mamta|fabian|credits?\b|quota" src/components/question-to-system/content.ts`
  Expected: no output.

- [ ] **Step 3: Report the task done** (no commit).

---

### Task 2: Question card, design figure, path

**Files:**
- Create: `src/components/question-to-system/QuestionCard.tsx`
- Create: `src/components/question-to-system/DesignFigure.tsx`
- Create: `src/components/question-to-system/Path.tsx`

**Interfaces:**
- Consumes: `QUESTION`, `CARD_LAYERS`, `CHAPTERS`, `DesignImage`, `Chapter` from `./content`.
- Produces:
  ```ts
  // QuestionCard.tsx (server component)
  export function QuestionCard(props: { upTo: 0 | 1 | 2 | 3 | 4 | 5 }): JSX.Element;
  // DesignFigure.tsx ('use client')
  export function DesignFigure(props: { image: DesignImage; basePath: string; lead?: boolean }): JSX.Element;
  // Path.tsx ('use client')
  export function PathOverview(): JSX.Element;  // five nodes on one line, linked to #<chapter.id>
  export function PathRail(): JSX.Element;      // sticky rail, lg and up only
  ```

- [ ] **Step 1: `QuestionCard`.** Renders the question in quotation marks, then layers 1 to `upTo` as rows of label and text. The newest layer is full strength and marked "New in this chapter" for screen readers; earlier layers use `text-muted-foreground`. It is an explanatory diagram in the site's own look (bordered card, `font-mono` labels), with an `aria-label` of "The question so far". It must not resemble a Signal AI screen.

- [ ] **Step 2: `DesignFigure`.**
  - `src` set: a `figure` with the image, and a caption reading `{status}. {caption}`. The image is a React Aria `DialogTrigger` + `Modal` that opens the full image; Escape and a close button dismiss it; the button's label is `Enlarge image: {alt}`.
  - `src` null: a dashed-border frame at 16:10, showing "Image to come" and `{slot}` in `font-mono`, with `role="img"` and `aria-label="Image to come: {alt}"`. No button.
  - `lead` gives full column width; otherwise the figure sizes to its grid cell.

- [ ] **Step 3: `PathOverview` and `PathRail`.**
  - `PathOverview`: an ordered list of the five chapters, each a link to `#<id>` showing `n`, `name` and `overview`, joined by a line. One row at `lg`, stacked below.
  - `PathRail`: `hidden lg:block`, sticky, `aria-label="Chapters"`. Five nodes linked to `#<id>`; the current one found with an `IntersectionObserver` using the same root margin as `src/components/SectionNav.tsx` and marked `aria-current="true"`.
  - The rail's line has a fill whose height follows page scroll progress, using `useScroll` and `useSpring` from `motion/react`. With `useReducedMotion()` true, the fill is static at full height.
  - Without JavaScript the rail renders all five links with the line fully drawn.

- [ ] **Step 4: Verify**

  Run: `npx tsc --noEmit && npm run lint && npm run check:tokens`
  Expected: all pass.

- [ ] **Step 5: Report the task done** (no commit).

---

### Task 3: View and route

**Files:**
- Create: `src/components/QuestionToSystemView.tsx`
- Create: `src/app/question-to-system/page.tsx`
- Modify: `src/components/childPages.ts` (add `'question-to-system'` to `ChildPageKey`)

**Interfaces:**
- Consumes: everything Task 1 and Task 2 produce.
- Produces: `export function QuestionToSystemView(props: { siteBasePath?: string }): JSX.Element`

- [ ] **Step 1: `QuestionToSystemView`**, in the spec's "Page structure" order:
  1. Breadcrumb "Portfolio / From a question to an intelligent system", as on `ScanPage`.
  2. Hero: eyebrow "Signal AI · Search 2.0 · 2026"; `h1` "From a question to an intelligent system"; one-line intro; role line "Sole product designer · 1 PM, 3–4 engineers · Discovery through delivery" (the wording `ScanPage` uses); `<QuestionCard upTo={0} />`.
  3. `<PathOverview />`.
  4. A two-column grid at `lg`: `<PathRail />` in a narrow left column, chapters in the right. One column below `lg`.
  5. Chapters 01 to 04 as `section id={chapter.id}` with `aria-labelledby`: eyebrow `{n} · {name}`, `h2` heading, `<QuestionCard upTo={i + 1} />`, lead `<DesignFigure lead />`, a three-column `dl` of Challenge / Constraint / Decision (stacked below `sm`), `body` paragraphs, the research note as an aside ("What we saw" / "What we changed", plus the quote as a `blockquote` with its role), then `support` figures in a two-column grid. Chapter 04 shows its `note` beside the eyebrow.
  6. Chapter 05 as `section id="learn"`: heading, `<QuestionCard upTo={5} />`, the two research rounds, the `LEARNED` table (three columns; the chapter cell links to `#<chapter>`), a "Not yet proven" list, then the `OUTCOMES` row as a `dl`.
  7. A link card to `${siteBasePath}/the-search-evolution`: "The five-year story: Redesigning search".
  8. "Back to portfolio" link.

  Width: `max-w-6xl`, matching `ScanPage`. Scroll margin on each section so anchors do not land under the top edge.

- [ ] **Step 2: Route.** `src/app/question-to-system/page.tsx` follows `src/app/signal-ai-innovation-week/page.tsx`. Title: "From a question to an intelligent system — Lu Zhang". Description: "Case study: one client question followed through Search 2.0 at Signal AI, from scoping coverage to instructing the AI, changing a live tag safely and paying for the processing."

- [ ] **Step 3: Add the child page key** in `childPages.ts`.

- [ ] **Step 4: Verify**

  Run: `npx tsc --noEmit && npm run lint && npm run check:tokens`
  Expected: all pass.

- [ ] **Step 5: Report the task done** (no commit).

---

### Task 4: Browser check

**Files:**
- Modify: whichever of the Task 1 to 3 files the checks show need fixing.

- [ ] **Step 1: Start the dev server** (`npm run dev`, through the preview tool) and open `/question-to-system`.

- [ ] **Step 2: Desktop, 1440px wide.** Expected: all five stages of the path overview fit the first screen with the hero; the rail stays in view and marks the current chapter while scrolling; each rail and overview link lands on its chapter heading; four empty lead slots each show their filename; no console errors.

- [ ] **Step 3: Phone, 375px wide.** Expected: no horizontal scroll; no rail; path overview, three-line rows and the table are readable stacked.

- [ ] **Step 4: Reduced motion.** With `prefers-reduced-motion: reduce` emulated, expected: the rail line is fully drawn and nothing animates.

- [ ] **Step 5: Scan test.** Read only the headings, the question cards and the three-line rows, top to bottom. Expected: the story is complete without body text. Tighten any heading or line that fails this.

- [ ] **Step 6: Copy leak check**

  Run: `grep -rn -i -E "m&s|marks ?(&|and) ?spencer|barclays|deloitte|mamta|fabian|credits?\b|quota" src/components/question-to-system src/components/QuestionToSystemView.tsx src/app/question-to-system`
  Expected: no output.

- [ ] **Step 7: Report to Lu** with screenshots at both widths, and ask for copy edits. No commit.

---

### Task 5: Images and homepage card (needs Lu)

Blocked until Lu supplies the four lead images and one line about each.

**Files:**
- Create: `public/question-to-system/*.png|webp`
- Modify: `src/components/question-to-system/content.ts` (image `src`, `status`, `alt`, `caption`)
- Modify: `src/components/projects.ts` (new entry; renumber ids; add to the `recent-work` group)

**Interfaces:**
- Consumes: `DesignImage` from Task 1; `Project` and `homeGroups` from `src/components/projects.ts`.

- [ ] **Step 1: View each supplied image** before using it. If one shows a colleague's face or name, or a workspace URL, tell Lu and do not add it.

- [ ] **Step 2: Add the images** to `public/question-to-system/` under the spec's slot filenames, and fill `src`, `status`, `alt` and `caption` in `content.ts` from Lu's line about each. Alt text describes what the screen shows and names no client.

- [ ] **Step 3: Add the project** to `projects.ts` as id `002`, after "Redesigning search", renumbering the rest so ids stay sequential. Fields from the spec's "Homepage card" section; `path: '/question-to-system'`; `childKey: 'question-to-system'`; `image` is the `card` export if supplied, else chapter 03's lead. Add `byKey('question-to-system')` second in the `recent-work` group.

- [ ] **Step 4: Verify in the browser.** Expected: no empty slots remain; each image enlarges and closes with Escape; the homepage shows the new card second and its grid is unbroken; the terminal's `projects` list opens the page.

- [ ] **Step 5: Build**

  Run: `npm run build`
  Expected: token check, lint and build pass; `docs/question-to-system.html` exists.

- [ ] **Step 6: Report the task done** and ask Lu whether to commit.
