# Working with AI: a scene for each child page

## Intent

The five child pages of "How I work with AI" share one plain template. Lu wants each page to look as distinctive as the design system rebuild page, with a background and flow that match its topic. A reader should sense the subject before reading.

## Goals

- Each page opens with an illustrated scene, drawn in code, about its own topic.
- Each page has its own colour accent and a soft background wash in that colour.
- A sticky section menu on wide screens helps readers move through the four sections.
- The pages still read as one set, tied together by the loop ring.

## Non-goals

- No changes to the copy or the screenshots.
- No raster illustrations or new libraries. Scenes are SVG and CSS, like the design system page.

## Anti-goals

- Scenes that distract from the text, or that keep moving while someone reads.
- Text placed on a scene that fails WCAG AA contrast.
- Scene labels that read as taglines.

## Constraints

- Next.js static export, React 19, Tailwind 4. No new framework.
- Responsive from 360px. WCAG AA.
- Colours come from design tokens. A deliberate exception gets an `off-system:` comment, as the token check requires.
- Motion plays once on load. With reduced motion, the scene shows its final state.

## Approaches

- **A. A scene per topic (chosen).** Each page gets its own scene and accent, in a shared frame.
- **B. One journey.** The five pages form one landscape, with the time of day moving through the loop. Tighter as a set, but each topic is shown less directly.
- **C. Colour only.** A tint and a pattern per page, with no illustration. Cheapest, and too close to what exists now.

Lu picked A.

## The scenes (Lu's choice of direction; details are my calls)

| Page | Scene | What moves, once |
|---|---|---|
| 01 Input, Design curator | An old archive: drawers and a card of Hangul letters | One drawer opens and 3 cards rise out of it, for the 3 stories in a feed |
| 02 Review, Design QA | A lens over a wireframe grid | The lens passes across, and severity markers (S1 to S4) appear on the elements it flags |
| 03 Share, Prototype sandbox | A main branch line with prototype branches | Branches split off, each carrying a small prototype card, and merge back |
| 04 Ship, UI polish | A ruler and a baseline grid | An element nudges 2px up into line, and an action changes to a primary button |
| 05 Monitor, Daily usability scan | A radar sweep over a map of the product | The sweep passes, and one dot lights up, for one finding a day |

## Shared frame (my calls)

- **Hero:** the scene sits in a rounded card at the top, like the design system hero. The page title, stage label and status sit beside or below it, never on top of busy drawing.
- **Accent:** one colour per stage, used for the scene, the eyebrows and the menu marker.
- **Background:** a soft wash of the accent at the top of the page, fading to the normal background.
- **Section menu:** sticky on the left from `lg` up, listing the four sections with the page's accent. It is hidden on small screens.
- **Accessibility:** scenes are decorative (`aria-hidden`), because the text carries the content.

## Build order

1. Build the frame and the 01 Input scene, then show Lu.
2. Once Lu approves the look, build the other four scenes.

## Left to the builder

The exact drawing, sizes and timings of each scene, and the accent colours, within the rules above.
