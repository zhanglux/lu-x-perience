# From a question to an intelligent system: page design

Date: 2026-11-29. Status: draft for Lu's approval. Nothing is built yet.

## Intent

Add one case study to the portfolio that follows a single user's question through Search 2.0 (Advanced Search with AI tags) at Signal AI, from the moment it is asked to the system needed to answer it.

**Why:** the existing "Redesigning search" page tells five years of breadth and ends where AI tags begin. It does not show what it took to make "ask a question" work: scoping coverage, writing an instruction an LLM can follow, changing a live instruction safely, paying for the processing, and learning from users. That is the most senior work in the project, and it is where design decisions met AI behaviour and system constraints.

**Reader:** a design manager assessing a candidate, with two to three minutes. Lu's own design manager feedback on the book view (Nov 2026) is the brief: they scan, they do not read; text volume and animation slow them down; they need to see the whole case study in one go.

**What the reader should leave with:** Lu can take a vague user intention and design the product behaviour, the AI behaviour and the limits around it, and can say honestly what is proven and what is not.

## Goals

- One user's question is visible in every chapter, and visibly gains something in each.
- The five-stage path is the page's identity and is fully readable in the first screen.
- Each chapter is an editorial spread led by one large piece of Lu's real design work.
- Each chapter's challenge and decision can be read from its heading and three short lines, without body text.
- Research appears where it changed a decision, not only at the end.
- Looks and behaves like the other case-study pages on the site, and passes `npm run check:tokens`.

## Non-goals

- Not a retelling of the five-year story. Link to `/the-search-evolution` for that.
- No book view, no view toggle, no interactive demos rebuilt in code.
- No new design tokens unless a chapter cannot be built without one.

## Anti-goals

- **No invented product UI.** Every product image is a live screenshot, a Figma design or a capture of one of Lu's prototypes, and its caption says which.
- **No content gated behind scroll or animation.** With JavaScript off or reduced motion on, the page reads the same.
- **No claims the evidence does not support.** All research participants were internal client-facing staff, so no "customer validation". There are no accuracy, adoption or task-time figures, so none appear.
- **No client names in the copy.** The thread's client is "a UK retailer". No colleague names; quotes are attributed by role.
- **No unreleased pricing.** Credit, quota, seat and allowance figures stay out. The cost figures already public on `/the-search-evolution` may be reused.

## Approaches considered

- **A. Static spine, editorial spreads.** Chosen by Lu. The path is a summary at the top and a rail down the page; each chapter is a spread. Keeps the thread on every screen and gives the designs full width. Less cinematic than B.
- **B. Sticky, scroll-driven path.** The path and question pinned on the left, transforming as chapters scroll past. Most memorable, but it is the pattern the design manager said slowed them down, it is awkward on phones, and it halves the width for designs.
- **C. Journey map poster, then plain sections.** Fastest to scan, but the thread disappears after the first screen and the page reads as five features.

## The thread (decided with Lu)

One real question, followed through all five chapters.

- **Who:** an account manager turning a client's brief into a working setup. This is who took part in the research and who uses the setup flow today. (My call, from the evidence; Lu did not object.)
- **The client:** "a UK retailer" with several divisions (corporate, fashion, food) whose coverage bleeds into each other.
- **The question:** "Find coverage about our womenswear."
- **Real details to use**, from the prompt iteration log and the September sessions:
  - jewellery was ruled in scope, as an accessory like bags and scarves
  - articles that name the retailer only as a cheaper alternative to another brand's product were being tagged inconsistently (6 flips)
  - mentions that sit only in "read more" links and related-article teasers were being tagged inconsistently (2 flips)
  - the client's real brief arrived as phrases and key messages, not definitions

## The device: the question card

A card showing the question, repeated at the head of each chapter with one new layer. It is the engaging element and it is static: each state is fully drawn in place.

```
Hero  "Find coverage about our womenswear"
01    + where to look: the retailer · UK sources · excluding food
02    + a definition: Coverage of… Includes… Excludes…
03    + first review: 1 ruling, 4 rules approved · 11 inconsistent articles settled
04    + 7 days of past coverage processed, then every new article
05    + tested in two rounds · 4 changes made
```

The layer text is a draft for Lu to edit. Every figure on the card comes from a real source: layer 03 from the retailer's prompt iteration log (1 ruling, 4 approved suggestions, 11 flips in total), layer 04 from the 7-day lookback confirmed in the September sessions, layer 05 from the count of rows in chapter 05's table. No illustrative numbers. (My call.) Earlier layers stay visible but quieter, so the card grows down the page. The card is built in HTML and CSS in the site's own look. It is an explanatory diagram, not product UI, and must not be styled to look like a Signal AI screen.

## Page structure

Name: **From a question to an intelligent system**. Route: `/question-to-system` (my call). Homepage card sits second, directly after "Redesigning search" (my call).

```
Portfolio / From a question to an intelligent system
Eyebrow: Signal AI · Search 2.0 · 2026
H1 + one-line intro + role line
[question card, hero state]
[path overview: five nodes on one line, each with its name and its decision in one sentence]

── rail (desktop: sticky in the left margin; five nodes, current one marked) ──

01 Define    spread
02 Instruct  spread
03 Evolve    spread
04 Process   spread
05 Learn     spread (different shape, see below)

Link card: the five-year story → /the-search-evolution
← Back to portfolio
```

### Spread anatomy (chapters 01 to 04)

```
[rail node]  01 · Define
             H2: the challenge, as a sentence
             [question card, this chapter's state]

             ┌──────────── lead design, full width ────────────┐
             │  caption: Live product | Design | Prototype      │
             └──────────────────────────────────────────────────┘

             Challenge      Constraint       Decision
             one line       one line         one line

             [research note: what we saw → what changed, with a role-attributed quote where one exists]
             [optional: one or two smaller supporting designs]
```

Body copy per spread: about 120 words outside the three lines. The three lines carry the story for a scanning reader.

### Chapters

Headings and lines below are drafts for Lu to edit. The facts in them come from Lu's specs, prototypes and research material.

**01 · Define. "Before anything can be answered, someone has to say where to look."**
- Challenge: users arrived with a business question and were handed a search builder.
- Constraint: nothing can be tagged until coverage is scoped, and there is a daily volume limit; every tag is checked against every company, so prompts multiply.
- Decision: split the setup in two. Companies and sources decide what comes in; AI tags decide what it is about. Start from intent (filter, track messages, compare share of voice) and settle coverage first.
- Research note: in July, six participants could not say what a "universe", "label" or "document" was. The product was renamed to "advanced search" and "AI tags".
- Lead design: the intent-first landing or the create-search step with its volume estimate.

**02 · Instruct. "People arrive with a phrase, not a definition."**
- Challenge: the blank definition field was the main blocker. Users had a phrase or a quote from the client, not a description.
- Constraint: the model needs scope, inclusions and exclusions to tag consistently; a phrase gives it none of these.
- Decision: call the field a "definition", and offer "Help me write it": three questions (what to include, in what context, what to leave out) that draft a definition in a fixed shape, "Coverage of… Includes… Excludes…". Precise users can still paste their own.
- Research note: September sessions. Quote, client setup specialist: "it's that kind of whole empty page thing".
- Lead design: theme definition with "Help me write it", or the key message input.

**03 · Evolve. "A definition is never right the first time."**
- Challenge: the first version tags borderline articles both ways, and users cannot tell what a reworded prompt will do.
- Constraint: the tag is live. Changing it re-tags coverage other people are already using.
- Decision: do not ask users to write better prompts. Ask them about real borderline articles (Tag / Don't tag), turn their answers into a rule in plain words, and show what will change before applying it. Edits sit in an "edited" state with a discard control until they are applied.
- Evidence: the retailer log. Jewellery ruled in; price-comparison mentions and "read more" links ruled out.
- Research note: in September, the live/edited state and discard were what made a participant feel safe to edit.
- Lead design: the questions step or the review-and-apply step of prompt iteration.

**04 · Process. "Every answer costs something."**
- Challenge: a new or edited tag has to be run across past coverage, which takes time and money, and users were left watching a misleading loading state.
- Constraint: each tag decision on each article is a unit of cost; history is processed for a fixed window (7 days at the time of testing); usage is metered.
- Decision: show the cost before the search is created, in two parts (every month, and once for setup). While processing, show a climbing count, never a percentage, and tell users they need not wait. At a limit, say so in the user's terms and always name a way forward. "Paused" is reserved for the hard limit; recovery shows as "Catching up" and is automatic.
- Research note: July sessions showed misleading loading states and limits that surprised people; September participants expected a timeframe control.
- Lead design: the cost estimate step, or paused and catching-up searches.
- Status note: this chapter is current design work. Its captions say "Design" and the body says it is not yet live, unless Lu says otherwise.

**05 · Learn. "What we know, and what we don't yet."**
A different shape: no lead design.
- A short account of the two rounds: July 2026, six participants on the first version; September 2026, six participants on the second. All internal client-facing staff.
- A "what we saw → what we changed" table of four or five rows, each pointing back to its chapter.
- "Not yet proven": no direct customer testing, no measured accuracy or adoption. Said plainly.
- Outcome row, shown once on the page, here, reusing the figures already public on `/the-search-evolution`: $1.15M of GRR influenced in Q3 2026 (beta); about 35× cheaper per 10k articles; 5 → 106 clients the team can scale to.

## Copy

I draft all copy (body text, research notes, the path overview's one-sentence decisions, the chapter 05 table) from Lu's source material, which sits outside this repo and which I have read: the prompt iteration log, the two September session transcripts, the workshop wrap-up, and the specs in the `design-prototypes` repo. Lu edits. (My call.)

Chapter 05's table, drafted:

| What we saw | What we changed | Chapter |
|---|---|---|
| People could not explain "universe", "label" or "document" | Renamed to "advanced search" and "AI tags"; one vocabulary across the flow | 01 |
| People froze at the blank definition field | "Help me write it", and a fixed shape for definitions | 02 |
| Viewing a prompt meant entering edit mode, which worried cautious users | An "edited" state with discard; changes previewed before they apply | 03 |
| Loading states misled, and limits surprised people | A climbing count, "you need not wait", limits named with a way forward | 04 |

## Homepage card

Sits second. Ids in `projects.ts` are renumbered so they stay sequential. Draft, for Lu to edit (my call):

- Name: From a question to an intelligent system
- Description: One client question followed through Search 2.0: scoping coverage, instructing the AI, changing a live tag safely, and paying for the processing.
- Company: Signal AI. Year: 2026. Status: In progress.
- Tags: Product Design, AI/LLM, User Research
- Image: chapter 03's lead design.

## Images

One lead image per chapter 01 to 04, plus up to two supporting images each, in `public/question-to-system/`.

- **Source:** Lu exports them from Figma or the live product (decided 2026-11-29). Lu chooses the frame for each slot, and with it whether brand names show and whether chapter 04 shows figures.
- **Slots and filenames** (PNG or WebP, at least 2400px wide for lead images):
  - `01-define-lead`, `02-instruct-lead`, `03-evolve-lead`, `04-process-lead`
  - optional: `0N-<chapter>-support-1`, `0N-<chapter>-support-2`
  - `card` for the homepage card (defaults to `03-evolve-lead` if not supplied)
- **Until an image arrives,** the page is built with an empty framed slot showing the filename it expects. Never a mock-up standing in for the design. The page is not published until every lead slot is filled.
- **Each export comes with one line from Lu:** what the screen is, and whether it is live or a design. Captions and alt text are written from that.
- **Captions:** every image starts with its status: "Product screenshot." (the wording the existing pages use), "Design." or "Prototype."
- **Alt text:** describes what the screen shows, in the style of the existing pages.
- **Brand names inside images** follow Lu's decision (see questions). The copy never names a client.

## Motion

- The rail's line fills to match how far down the page the reader is, as a progress indicator, using `motion`, which the site already has. It affects the rail only; no content moves, fades or waits on it.
- The current chapter's node is marked.
- Nothing else animates. Under `prefers-reduced-motion` the line is simply drawn.

## Left to the builder

- Component breakdown, following the existing pattern: a route in `src/app/question-to-system/`, a view component, an entry in `projects.ts` and `childPages.ts`, and whatever the terminal views need for the new child page.
- Whether to reuse `SectionNav` for the rail or write a small one.
- The rail on small screens. My suggestion: drop the sticky rail and keep the chapter number and name as each spread's eyebrow.
- Exact type sizes and spacing, within the tokens.
- Open Graph and page metadata, following the other pages.

## Done means

- `npm run build` passes, including `check:tokens` and lint.
- The page has been viewed in a browser at desktop and phone widths, with reduced motion on and off.
- Every image has a status caption and alt text, and no copy names a client or a colleague.
- The homepage card and the terminal's project list both open the page.
