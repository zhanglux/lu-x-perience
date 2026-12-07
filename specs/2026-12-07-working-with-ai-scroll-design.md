# How I work with AI: scrolling through the loop

Size: a small change to one page. Short design.

## Why

On the "How I work with AI" page, the five cards follow the design loop: 01 Input, 02 Review, 03 Share, 04 Ship, 05 Monitor. As you scroll, the page should show how Lu's work moves through that loop. It should feel interesting, and it must stay accessible.

## Goals

- A dashed line draws down the page as you scroll, from one card to the next.
- When the line reaches a card, the card's contents unfold. Each card unfolds once and then stays open.
- A small loop tracker, pinned to the top of the screen, lights up the stage you're on.

## Non-goals

- No changes to the copy, the order of the cards, or the detail pages.
- No scroll hijacking: the page scrolls at its normal speed.

## Anti-goals (failure even if it works)

- The page jumps or changes height as cards unfold.
- A link to a card (from the loop diagram or a detail page) lands on a closed or half-open card.
- Content is hidden from keyboard, screen reader, find-in-page or no-JavaScript users.
- Motion for people who turned on "reduce motion".

## Approaches considered

- **A. Thread, open once:** the line draws and cards unfold once. Simple and calm, but it doesn't say where you are in the loop.
- **B. Pull open, reversible:** card contents open and close in step with scroll. Closest to the "pulling open" feel, but cards are half open while you read and text closes above you.
- **C. Thread plus loop tracker (picked):** A, plus a small pinned loop that lights up the current stage. Lu picked this because it shows the loop most clearly.

## Design

**Line.** From `md` up, the cards move right to make a narrow left gutter. A dashed plum line runs down that gutter, with a dot beside each card's stage label. The line between two cards draws as you scroll through the space between them, and rewinds if you scroll back. The dot fills when the line reaches it. On phones there's no gutter: a short dashed line, centred, runs in the gap between cards.

**Unfold.** Each card keeps its full height from the start. Only its contents unfold: the image slides down slightly and the text block opens from the top, over about 0.7 seconds. The stage label, title and badge are always visible. A card unfolds once, when the line reaches it, and stays open.

**Tracker.** A small version of the loop ring (the same as the cards' `MiniRing`), with the current stage's number and name beside it. It appears once the hero loop diagram has scrolled out of view, so there are never two loops on screen, and it hides again at "What's next". It is a list of links: each stage jumps to its card, has a visible focus ring, and the current one has `aria-current`. Placement: top left on desktop, a thin bar at the top on phones.

**Safe by default.**
- Cards render open in the HTML. JavaScript closes only cards that are below the screen when the page loads. So with no JavaScript, everything is visible.
- Arriving by a link to a card opens that card and every card above it at once, with no animation.
- Moving keyboard focus into a card opens it at once.
- Under "reduce motion": every card is open, every line is drawn, nothing moves. The tracker still works, without its transition.
- Closed contents use `clip-path` and `opacity`, not `display: none`, so screen readers and find-in-page still reach them.

## Built with

- Lu's call: option C.
- Claude's call: the `motion` library the site already uses, for scroll progress and reduced motion. New pieces live in `src/components/working-with-ai/`. Colours and spacing come from the existing design tokens.

## Left to the builder

- Exact timings and easing, within the 0.7-second feel above.
- The exact gutter width and how the line meets each dot.
