## Writing style: plain language (ISO 24495-1)

All copy I write must be in plain language. This covers UI text, page copy, docs, commit messages, PR descriptions and replies to you.

- Know the reader. Write for someone smart who is new to the topic.
- Put the main point first. Then give details.
- Use short sentences: 20 words or fewer when you can. One idea per sentence.
- Use common, everyday words. Avoid jargon, buzzwords and marketing language. If you must use a technical term, explain it once.
- Use active voice: "We built X", not "X was built".
- Talk to the reader as "you".
- Be specific. Prefer concrete examples and numbers to abstract claims.
- Use headings, short paragraphs and lists so readers can scan.
- Cut filler such as "leverage", "seamless", "robust", "in order to", "it's worth noting".
- Before you finish, reread the text. Would the reader find what they need, understand it the first time and know what to do?

## Style with tokens only

`design-tokens/tokens.json` is the only place a raw style value lives. Never add a one-off value in code.

- Colour, type size, letter-spacing, radius, shadow and font: use a token class (`bg-primary`, `text-sm`, `rounded-card`, `shadow-panel`).
- Spacing: use the spacing scale (`p-4`, `gap-6`), which steps in 4px. No `p-[7px]`.
- Lines: use `border`, `border-2`, `ring-2` or `outline-2`. No `border-[1.5px]`.
- Hover zoom: the system has one, `scale-[1.03]`.
- No hex, `rgb()` or named colour in a class, a `style` prop or a CSS file.

If a design needs a value that no token has, stop and ask. Don't invent a value, and don't add an `off-system:` comment to get past the check. The user decides whether to change a token or add one.

`npm run check:tokens` fails the build on a value that breaks these rules. Pages that show another product's look are listed in `scripts/check-tokens.mjs` and are exempt.

## Update the design system when a token changes

The Lu-x-perience design system is an artifact: https://claude.ai/code/artifact/c115e73c-dccc-4020-8c68-1b9a37baccb3. Its `project/tokens.json` must be identical to `design-tokens/tokens.json`.

The trigger is one thing: `design-tokens/tokens.json` changed. That means a raw value, a new or removed token, or a usage note. Sync in the same session, before you say the work is done. A code change that only uses existing tokens needs no sync.

Before you publish, check every new colour pair against WCAG AA (4.5:1 for text) in both themes. If a value fails, don't publish it. Say so and ask.

How to sync:

1. Read the design system's `SKILL.md` first, then read each file you will change. Never work from an old copy.
2. Publish `design-tokens/tokens.json` to the artifact as `project/tokens.json`.
3. Correct any words that give or describe the old value: `project/README.md`, a component's `README.md`, and `project/components/bundle.css` if it hard-codes the value.
4. Set `lastChange` in `project/design-system.json`, in the last publish.
5. Run `npm run check:ds -- --mark` to record that the tokens are published.
6. Tell the user what you changed in the design system.

`npm run check:ds` warns when `tokens.json` has changed since the last publish. The build runs it.

## Playground apps

`playground/<app>/` holds standalone apps, such as interview prototypes. Each one has its own `package.json` and builds to `docs/playground/<app>/`. See `playground/README.md`.

The token rules above cover the portfolio site, not these apps: an app shows another product's look, like the showcase pages. The list page at `src/app/playground/` is part of the site, so it follows the token rules.
