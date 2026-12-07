# Working with AI scenes: implementation plan

**Goal:** give each "How I work with AI" child page its own illustrated scene, accent colour, background wash and section menu.

**Architecture:** a stage theme (CSS custom properties per stage, light and dark) wraps each page. `DeepDiveView` gets a hero card with a scene slot and a sticky section menu from `xl` up. Each scene is an SVG component that animates once with CSS and shows its final state under reduced motion.

**Tech stack:** Next.js 15 static export, React 19, Tailwind 4. No new dependencies.

**Spec:** `specs/2026-12-07-working-with-ai-scenes-design.md`

## Global constraints

- Responsive from 360px. WCAG AA for all text.
- Colours from tokens; stage accents live in one CSS file with a comment saying why they are off-system.
- Scenes are `aria-hidden`. Motion plays once; `prefers-reduced-motion: reduce` shows the final state.
- No copy or screenshot changes.

## Review focus

- Dark mode: the accents and washes need dark values with AA contrast.
- 360px width: the hero must stack, with the scene above the title and no sideways scroll.
- Reduced motion: every animated part must be visible in its final place with animation off.
- Pages whose scene isn't built yet: they need a fallback drawing, not an empty card.
- The section menu must mark the section in view and work with the keyboard.

## Files

- Create `src/components/working-with-ai/scenes/scenes.css`: stage accents (`--stage`, `--stage-mid`, `--stage-soft`), the page wash, and the shared keyframes.
- Create `src/components/working-with-ai/scenes/StageScene.tsx`: `StageScene({ stage }: { stage: StageId })` picks the scene, with a loop-ring fallback. Exports `stageClass(stage: StageId): string`.
- Create `src/components/working-with-ai/scenes/InputScene.tsx`: the archive scene.
- Create `src/components/working-with-ai/SectionMenu.tsx` (client): `SectionMenu({ sections }: { sections: readonly { id: string; heading: string }[] })`.
- Modify `src/components/working-with-ai/DeepDiveView.tsx`: stage class and wash, hero card, section menu, accent colour for eyebrows and bullets.

## Task 1: frame and 01 Input scene

1. Write `scenes.css`, `StageScene.tsx` and `InputScene.tsx`.
2. Write `SectionMenu.tsx`.
3. Update `DeepDiveView.tsx`.
4. Check: `npx tsc --noEmit` prints nothing; `node scripts/check-tokens.mjs` passes.
5. Check in the preview: `/working-with-ai/design-curator` at 1280px, 375px and in dark mode, with and without reduced motion. The other four pages show the fallback.
6. Show Lu. Stop until Lu approves the look.

## Task 2: the other four scenes

One component each (`ReviewScene`, `ShareScene`, `ShipScene`, `MonitorScene`), added to `StageScene`, then checked the same way as Task 1.
