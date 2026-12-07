# Working with AI scroll-through-the-loop: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** as you scroll the "How I work with AI" page, a dashed line draws from card to card, each card's contents unfold once, and a pinned loop tracker lights up the current stage.

**Architecture:** one client component, `LoopScroll`, wraps the five server-rendered `StageCard`s. It draws the line, decides which cards are open, and renders the `LoopTracker`. Open and closed are a `data-fold` attribute on each card's wrapper; CSS in one file does the unfolding. Cards render open in the HTML, and JavaScript closes only cards below the screen.

**Tech stack:** Next.js 15 static export, React 19, Tailwind 4, `motion` (already installed) for `useReducedMotion`. Puppeteer (already installed) for the behaviour check. No new dependencies.

**Spec:** `specs/2026-12-07-working-with-ai-scroll-design.md`

## Global constraints

- Cards keep their full height from the start. Unfolding never changes page height.
- Closed contents use `clip-path` and `opacity`, never `display: none` or `hidden`.
- Each card unfolds once and stays open. The line rewinds when you scroll back; cards don't.
- Unfold takes about 0.7 seconds. No scroll hijacking.
- `prefers-reduced-motion: reduce`: every card open, every line drawn, nothing moves.
- Colours and spacing from design tokens only (`node scripts/check-tokens.mjs` must pass). Line and dots use `primary-strong`.
- Responsive from 360px. WCAG AA. Copy follows the plain-language rules in CLAUDE.md.

## Review focus

- **Landing on `#ui-polish-in-production` (or any card):** that card and every card above it are open on arrival, with no animation. Test: `hash landing` in Task 1's check.
- **Tab into a closed card:** the card opens at once and focus is visible. Test: `focus opens` in Task 1's check.
- **Page height:** height is the same before and after every card has unfolded. Test: `no jump` in Task 1's check.
- **No JavaScript:** all five cards are fully visible. Test: `no-js` in Task 1's check.
- **Two loops at once:** the tracker is hidden while the hero loop diagram is on screen and after "What's next" starts. Test: `tracker visibility` in Task 2's check.

## Files

- Create `src/components/working-with-ai/LoopScroll.tsx` (client): `LoopScroll({ stages, children }: { stages: StageId[]; children: React.ReactNode[] })`. Renders the gutter line, one segment per gap, a dot per card, a `data-fold` wrapper per child, and `<LoopTracker />`.
- Create `src/components/working-with-ai/LoopTracker.tsx` (client): `LoopTracker({ current, visible }: { current: number; visible: boolean })`.
- Create `src/components/working-with-ai/loop-scroll.css`: fold and unfold styles, line segments, reduced motion.
- Modify `src/components/working-with-ai/StageCard.tsx`: add class `wwai-unfold` to the figure and to the block from the problem text down. The stage label, title and badge stay outside it.
- Modify `src/components/WorkingWithAiView.tsx`: wrap the cards in `<LoopScroll>`, drop `space-y-8` (LoopScroll owns the gaps).
- Create `scripts/check-wwai-scroll.mjs`: Puppeteer behaviour check against the dev server at `http://localhost:3107`.

## Task 1: line and unfolding cards

**Interfaces:**
- Produces: `LoopScroll` as above. Each wrapper is `<div data-fold="open|closed" data-stage={id}>`. Exports `type FoldState = 'open' | 'closed'`.
- Produces: CSS hooks `.wwai-unfold` (inside a card), `[data-fold="closed"] .wwai-unfold` (hidden state), `.wwai-seg` with custom property `--p` from 0 to 1 (line progress).

- [ ] **Step 1: Write the failing check.** `scripts/check-wwai-scroll.mjs` loads `/working-with-ai` at 1280×800 and 375×812 and asserts, printing `PASS <name>` or `FAIL <name>` and exiting 1 on any failure:
  - `wrappers`: 5 elements match `[data-fold]`.
  - `closed below`: on load at the top, cards whose top is below the viewport have `data-fold="closed"`.
  - `opens once`: scroll to the bottom, then back to the top; all 5 are `open`, and the first segment's `--p` is `0`.
  - `no jump`: `document.documentElement.scrollHeight` is the same on load and after scrolling to the bottom.
  - `hash landing`: load `/working-with-ai#ui-polish-in-production`; cards 1 to 4 are `open` straight away (checked before 100 ms).
  - `focus opens`: from the top, focus the "Read the full story" link of card 5 with `el.focus()`; card 5 is `open`.
  - `reduced motion`: with `page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])`, all 5 are `open` on load and every `.wwai-seg` has `--p` of `1`.
  - `no-js`: with `page.setJavaScriptEnabled(false)`, every `.wwai-unfold` has computed `opacity` `1`.
- [ ] **Step 2: Run it and see it fail.** Start the `dev` preview, then `node scripts/check-wwai-scroll.mjs`. Expected: `FAIL wrappers`.
- [ ] **Step 3: Build `LoopScroll`, `loop-scroll.css` and the `StageCard` and `WorkingWithAiView` changes.**
  - Server HTML has `data-fold="open"` on every wrapper. On mount, close only wrappers whose top is below `window.innerHeight`, unless reduced motion is on, or the URL hash names that card or one below it.
  - The "pen" is 70% down the viewport. A segment's `--p` is how far the pen has moved through its gap (clamped 0 to 1). When it reaches 1, the next card opens and its dot fills. Update on scroll inside `requestAnimationFrame`.
  - `focusin` on a closed wrapper opens it with no transition (add `data-instant` for one frame).
  - Gutter from `md` up: cards move right by `2.5rem`; the line sits in that gutter. Below `md`: a centred segment in a `4rem` gap, no gutter.
  - Unfold: `.wwai-unfold` goes from `clip-path: inset(0 0 100% 0); opacity: 0` to `inset(0); opacity: 1` over 700 ms with `cubic-bezier(.2,.7,.2,1)`; the image also moves from `translateY(-0.875rem)`.
- [ ] **Step 4: Run the check and see it pass.** `node scripts/check-wwai-scroll.mjs`. Expected: 8 `PASS` lines and exit 0. Also `npx tsc --noEmit` prints nothing and `node scripts/check-tokens.mjs` passes.
- [ ] **Step 5: Show Lu** the page in the preview at 1280px and 375px, in light and dark. Stop until Lu approves the look.

## Task 2: loop tracker

**Interfaces:**
- Consumes: `LoopScroll`'s current stage index (the last card whose dot has filled, or -1).
- Produces: `LoopTracker` as above. It reuses `MiniRing` from `StageCard.tsx` and `STAGES` from `content.ts`.

- [ ] **Step 1: Add failing checks** to `scripts/check-wwai-scroll.mjs`:
  - `tracker visibility`: at the top, `[data-loop-tracker]` is not visible. After scrolling `#loop` fully out of view it is visible. With `#whats-next` at the top of the viewport it is not visible.
  - `tracker current`: scrolled to card 3, the tracker's link with `aria-current="location"` has `href="#prototype-sandbox"` and its text includes `03`.
  - `tracker keyboard`: the tracker has 5 links, and when hidden they are not focusable (`inert` set).
- [ ] **Step 2: Run the check and see the new lines fail.**
- [ ] **Step 3: Build `LoopTracker` and wire it into `LoopScroll`.** It is a `<nav aria-label="Where you are in the loop">` with an ordered list of 5 stage links and the current stage's number and name shown beside the ring. Visibility uses an `IntersectionObserver` on `#loop` and `#whats-next`; when hidden, set `inert` and fade it out (no fade under reduced motion). Placement: fixed top left from `lg` up; a thin full-width bar at the top below `lg`. Focus ring uses the shared `focusRing` classes.
- [ ] **Step 4: Run the check and see it pass.** All lines `PASS`; `npx tsc --noEmit` and `node scripts/check-tokens.mjs` clean.
- [ ] **Step 5: Show Lu.** Stop until Lu approves.

## Task 3: ship

- [ ] **Step 1:** `npm run build`. Expected: "Build complete!". Then restart the `dev` preview (the build breaks the running dev server's styles).
- [ ] **Step 2:** Run `node scripts/check-wwai-scroll.mjs` once more against the restarted preview. Expected: all `PASS`.
- [ ] **Step 3:** Commit only when Lu asks.
