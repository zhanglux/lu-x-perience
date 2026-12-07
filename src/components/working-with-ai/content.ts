// ─────────────────────────────────────────────────────────────────────────────
// HOW I WORK WITH AI AS A SOLO DESIGNER: all the copy for the case study and
// its five deep-dive pages.
//
// Anything not supplied yet is a `placeholder` string. The pages render each one
// as a visible [PLACEHOLDER: …] chip, so nothing invented can slip through. To
// fill one in, replace the placeholder field with the real value (see the
// comments on each type).
//
// Copy rules for this file: no dashes used as punctuation, British spelling,
// noun-phrase headings, no numbers or quotes that Lu hasn't supplied.
// Confidentiality: no client names, data or live internal URLs.
// ─────────────────────────────────────────────────────────────────────────────

export type StageId = 'input' | 'review' | 'share' | 'ship' | 'monitor';

export interface Stage {
  id: StageId;
  /** Position in the loop, as shown: 01 to 05. */
  n: string;
  label: string;
  /** Slug of the card (and deep-dive page) that belongs to this stage. */
  slug: string;
  /** Short name of that card, shown in the centre of the loop diagram. */
  tool: string;
}

/** The loop, in order. Monitor leads back to Input. */
export const STAGES: Stage[] = [
  { id: 'input', n: '01', label: 'Input', slug: 'design-curator', tool: 'Design curator' },
  { id: 'review', n: '02', label: 'Review', slug: 'design-qa-skill', tool: 'Design QA checks' },
  { id: 'share', n: '03', label: 'Share', slug: 'prototype-sandbox', tool: 'Prototype sandbox' },
  { id: 'ship', n: '04', label: 'Ship', slug: 'ui-polish-in-production', tool: 'UI polish in code' },
  { id: 'monitor', n: '05', label: 'Monitor', slug: 'daily-usability-scan', tool: 'Daily usability scan' },
];

export const stageOf = (id: StageId) => STAGES.find((s) => s.id === id)!;

/** One headline piece of evidence. Give `value` once the real figure exists; until then, `placeholder`. */
export interface EvidenceItem {
  /** Plain words before the value, such as "Used on". */
  prefix?: string;
  value?: string;
  placeholder?: string;
}

/**
 * One block of a deep-dive section: a paragraph, or a small headed list. A list
 * item may start with a bold label, such as "Read-only".
 */
export type BodyBlock = string | { heading: string; items: { label?: string; text: string }[] };

/** The card's image or clip. Add `src` and `alt` (and `kind: 'clip'` for a video) when the asset exists. */
export interface Media {
  /** Path under public/, relative to the site base path. */
  src?: string;
  alt?: string;
  /**
   * The image's real width in pixels. Smaller copies sit beside it as
   * `<name>-640.png`, `-960.png` and `-1280.png` (only those narrower than this),
   * so a standard-resolution screen gets one close to its drawn size and stays sharp.
   */
  width?: number;
  kind?: 'image' | 'clip';
  /** 'contain' shows a wide image whole on a plain ground instead of cropping it to fill. */
  fit?: 'cover' | 'contain';
  /** A very wide image: the card shows it across its full width, above the text. */
  wide?: boolean;
  /** A short line under the image, for anything the picture could be misread as saying. */
  caption?: string;
  /** What the asset should be, shown until `src` is set. */
  placeholder: string;
}

export interface StoryCard {
  slug: string;
  stage: StageId;
  group: 'daily' | 'experiment';
  /** Small tag beside the stage: how far along this piece of work is. */
  status: string;
  heading: string;
  /** A second line under the heading, set in code type. */
  subheading?: string;
  problem: string;
  built: string;
  evidence: EvidenceItem[];
  /** Shown on the deep-dive page, under "What happened". */
  table?: { caption: string; columns: string[]; rows: string[][] };
  /** Evidence kept off the card to hold it near 100 words. Shown on the deep-dive page under "What happened". */
  notes?: (string | { placeholder: string })[];
  /** Draft notes for the deep-dive page's "What I'd change" section. */
  changeNotes?: string[];
  /** Written content for the deep-dive page, by section. A section without it shows a placeholder. */
  body?: Partial<Record<(typeof DEEP_DIVE_SECTIONS)[number]['id'], BodyBlock[]>>;
  /** Images for the deep-dive page, by section. */
  deepMedia?: Partial<Record<'what-i-built' | 'what-happened' | 'what-id-change', Media>>;
  media: Media;
  /** Leave undefined until written: the card then shows a placeholder. */
  learned?: string;
  /** A link shown on the deep-dive page. `href` stays undefined until the URL exists. */
  resource?: { label: string; href?: string };
}

export const HERO = {
  eyebrow: 'Signal AI · 2025 to 2026',
  title: 'How I work with AI as a solo designer',
  intro:
    'AI made it fast to produce UI, so the slow parts of my work moved to judgement, review and handoff. Since January 2025, I’ve run a set of experiments in working with AI. Some became part of how the team worked and some are still version 1.',
  role: 'Sole product designer · Team with no frontend specialist',
};

export const GROUPS: { id: StoryCard['group']; anchor: string; heading: string; intro: string }[] = [
  { id: 'daily', anchor: 'in-daily-use', heading: 'In daily use', intro: 'Work the team relied on.' },
  { id: 'experiment', anchor: 'experiments', heading: 'Experiments', intro: 'Tools that are still early versions.' },
];

export const CARDS: StoryCard[] = [
  {
    slug: 'prototype-sandbox',
    stage: 'share',
    group: 'daily',
    status: 'In daily use',
    heading: 'Prototype sandbox',
    problem: 'Our prototyping tools either couldn’t use our code or shared ideas through public links.',
    built:
      'I set up an internal sandbox, behind company sign-in, where the team builds prototypes from our own design systems.',
    evidence: [
      { value: '89 prototypes across 19 projects since January 2025' },
      { value: 'Fabian, the PM, joined in and started prototyping ideas too' },
    ],
    body: {
      'what-happened': [
        'Since January 2025 I have built 89 prototypes in the sandbox, across 19 projects. Each project has its own folder, so the sandbox also became a store of the team’s work that anyone could open.',
        'Fabian, the PM, started prototyping ideas too, and added 3 prototypes alongside mine. Engineers contributed to the sandbox as well: of the repository’s 216 commits, 150 are mine and the rest are theirs.',
        'As the collection grew, I improved the sandbox itself, building on the Arla design system. I added search, pinning, folder navigation, file status, and UX tips.',
      ],
      'what-id-change': [
        'The technical setup is still a barrier for other designers and PMs. I’d make that onboarding step easier, so they can start prototyping without help.',
        'I’d also make the sandbox more collaborative by connecting it, through MCP, to the tools the team already uses, such as Slack, so prototypes can be shared and discussed where the team already talks.',
      ],
      situation: [
        'Figma was where our designs went once they were polished and ready for engineers. It suited handoff, but it was slow for early ideas and for working through them with other people.',
        'AI prototyping tools such as Figma Make and Lovable were quicker, but they couldn’t see our codebase, so anything built there had to be rebuilt for production. Their share links were also public, which put product ideas at risk before we were ready to show them.',
        'We needed a sandbox that designers, PMs and engineers could all work in, with access kept inside the company.',
      ],
      'what-i-built': [
        'With help from an SRE engineer, I set up an internal sandbox for prototypes. When I build one, I ask Claude to use either of our design systems, Trion or the newer Arla, so prototypes are made from the same components as the product.',
        {
          heading: 'How it works',
          items: [
            {
              text: 'Each prototype is built in its own Git worktree, goes through a pull request, and is merged to main, so several ideas can be in progress at once without getting in each other’s way.',
            },
            { text: 'Prototypes live in their own repository, separate from production code, and are deployed from there.' },
            { text: 'The sandbox sits behind the company’s JumpCloud sign-in, so only the team can open a prototype.' },
          ],
        },
        {
          heading: 'What it makes possible',
          items: [
            { text: 'Designers, PMs and engineers can open, share and build on each other’s early ideas.' },
            { text: 'The team can iterate as often as they like, using the same components and behaviour as the product.' },
          ],
        },
      ],
    },
    deepMedia: {
      'what-i-built': {
        src: '/working-with-ai/prototype-sandbox.webp',
        width: 2000,
        alt: 'The prototype sandbox home page: a sidebar of project folders with prototype counts, a search field, recently edited prototypes shown as cards, a sticky note with a UX tip, and two top-level spaces, one for my designs and one for Fabian’s.',
        caption: 'The sandbox home page. Each folder in the sidebar is a project.',
        placeholder: 'sandbox home page screenshot',
      },
    },
    media: {
      src: '/working-with-ai/prototype-sandbox.webp',
      width: 2000,
      alt: 'The prototype sandbox home page: a sidebar of project folders with prototype counts, a search field, recently edited prototypes shown as cards, a sticky note with a UX tip, and two top-level spaces, one for my designs and one for Fabian’s. Each folder in the sidebar is a project.',
      caption:
        'Each folder in the sidebar is a project. The two top-level spaces separate my prototypes from Fabian’s.',
      placeholder: 'sandbox home page screenshot',
    },
    learned:
      'It became a safe place to try ideas early, and a store of every project that the rest of the team could open.',
  },
  {
    slug: 'ui-polish-in-production',
    stage: 'ship',
    group: 'daily',
    status: 'In daily use',
    heading: 'UI polish in production code',
    problem:
      'The team had no frontend specialist, so pixel-level feedback went through repeated rounds.',
    built: 'I took on UI polish myself and worked directly in the production codebase.',
    evidence: [{ value: '14 PRs merged from July to November 2026' }],
    body: {
      situation: [
        'The team had no frontend specialist, and our AI engineers were drawn to the problems that sat deep in the system. Pixel-level feedback came last on their list, and fair enough.',
        'So UI polish became a long conversation, usually over several rounds. Each round meant explaining a detail the engineer had never seen as a problem: that an element needed to move 2px to line up with the top, or that an action should use the primary button.',
        'Those details still shape how the product feels to use, so they mattered to the people using it.',
      ],
      'what-i-built': [
        'An SRE engineer helped me get started. With Claude’s help, I followed an engineering guide to set up the access I needed, which let me take on UI polish myself and work directly in the production codebase.',
        {
          heading: 'What I set up',
          items: [
            { text: 'VPN access to the company network.' },
            { text: 'The production codebase, on my own machine.' },
            { text: 'CircleCI, which builds and checks each change.' },
          ],
        },
        {
          heading: 'How I worked',
          items: [
            {
              label: 'Small PRs',
              text: 'each one touched only UI and UX copy, so any problem was easy to trace and roll back.',
            },
            {
              label: 'Told engineers first',
              text: 'I explained what I planned to change before I started, and followed up after opening each PR.',
            },
          ],
        },
      ],
      'what-happened': [
        'From July to November 2026, 14 of my PRs were merged into the production UI. Details that used to take several rounds of feedback, I could now fix myself.',
        {
          heading: 'What the PRs changed',
          items: [
            {
              label: 'Copy',
              text: 'a copy pass across the wizards, and a key message step updated to match the Figma design.',
            },
            { label: 'Consistency', text: 'one trash button everywhere, with a tooltip.' },
            {
              label: 'Design system',
              text: '2 PRs changed it in code: danger variants on Button, and tooltip placement.',
            },
            { label: 'Motion', text: 'an animation for the screen that builds the content universe.' },
            {
              label: 'Guidelines for Claude',
              text: 'a UI and UX section in the repository’s CLAUDE.md file, so Claude Code works from the Figma design or screenshots and flags anything unclear. 02 Review covers this in more detail.',
            },
          ],
        },
        'Engineers were wary at first of a designer working in the production codebase. I moved slowly, and their trust grew over the following months.',
      ],
      'what-id-change': [
        'Working in production code is still new to me, and I want each PR to need less of the engineers’ time to review.',
        {
          heading: 'What I still need to learn',
          items: [
            { label: 'Conventions', text: 'how the codebase is organised and how the team names and structures things.' },
            { label: 'Checks', text: 'what to test and confirm before I open a PR.' },
            { label: 'Prompting', text: 'better ways to ask Claude for changes to production code.' },
          ],
        },
      ],
    },
    deepMedia: {
      'what-i-built': {
        src: '/working-with-ai/ui-polish-prs.png',
        width: 780,
        alt: 'Three of my merged pull requests in the production UI repo: matching the Advanced Search key message step to Figma, adding UI and UX change guidelines to CLAUDE.md, and correcting a comment about the trash button.',
        caption: 'Three of my 14 merged PRs, from September and October 2026.',
        placeholder: 'list of merged PRs',
      },
    },
    media: {
      src: '/working-with-ai/ui-polish-prs.png',
      width: 780,
      alt: 'Three of my merged pull requests in the production UI repo: matching the Advanced Search key message step to Figma, adding UI and UX change guidelines to CLAUDE.md, and correcting a comment about the trash button.',
      caption: 'Three of my 14 merged PRs, from September and October 2026.',
      placeholder: 'list of merged PRs',
    },
    learned:
      'Small PRs that touched only UI and copy saved engineers time, and any problem was easy to trace and roll back. Engineers were wary at first, so I explained each change before and after opening the PR, and earned their trust over time.',
  },
  {
    slug: 'design-qa-skill',
    stage: 'review',
    group: 'experiment',
    status: 'Experiment · v1',
    heading: 'Design QA before handoff',
    subheading: '/laws-of-ux-audit and other checks',
    problem: 'Designs I made with Claude had promising ideas, but the UI often felt like something was missing.',
    built:
      'I set up checks for what AI makes. The main one is a Claude skill that audits a design against the Laws of UX and ranks what it finds by severity.',
    evidence: [
      { value: '9 issues found in one review of an Advanced Search error screen' },
      { prefix: 'Used on', value: 'Search 2.0 and the prototype sandbox' },
    ],
    body: {
      situation: [
        'When I co-designed with Claude, the ideas were often promising, but the UI felt like something was missing.',
        'I also worried about my own bias. I couldn’t always trace a design decision back to a principle. And designing with AI made it easy to add generic details nobody had asked for, often called AI slop.',
        'I wanted checks before handoff that judged each design against named principles and what users need to get done.',
      ],
      'what-i-built': [
        'I set up checks at each point where AI touches my design work. The main one is a Claude skill that reviews a screen, a flow or a built interface against the Laws of UX. These are design principles drawn from psychology research, such as Hick’s Law: the more options people see, the longer they take to decide.',
        'The skill grew out of reviews I first ran by hand. In January 2026 I wrote UX evaluations of a search builder with Claude, with each issue ranked by severity and given a fix.',
        {
          heading: 'The Laws of UX audit',
          items: [
            {
              label: 'Tuned for our product',
              text: 'where PR and Risk professionals use news and social posts as evidence.',
            },
            {
              label: 'Picks the laws that matter',
              text: 'it names the surface, such as a feed or an alert, then applies 5 to 8 of the 28 laws and says which it set aside.',
            },
            {
              label: 'Checks the evidence risks',
              text: '8 problems specific to evidence products, such as an AI summary that isn’t clearly tied to its source.',
            },
            {
              label: 'Stress-tests the design',
              text: 'for example with 400 items in place of 8, or a user who comes back after an interruption.',
            },
            {
              label: 'Ranks what it finds',
              text: 'at most ten findings, from S1 (evidence integrity) to S4 (polish). Each names the law, the element, what happens to the user, the smallest fix and how confident it is.',
            },
            {
              label: 'No guessing',
              text: 'it never describes an element it can’t see, and says what it would need to check.',
            },
          ],
        },
        {
          heading: 'The other checks',
          items: [
            {
              label: 'User jobs',
              text: 'a pair of skills. One turns research into 5 to 7 job stories. The other scores a design against them, with a priority table and an accessibility check.',
            },
            {
              label: 'Copy',
              text: 'two UX copy skills for interface text, and a plain-language rule for everything Claude writes for me.',
            },
            {
              label: 'Prototypes',
              text: 'rules in the prototype sandbox tell Claude to build from our design system, match the Figma design and ask before guessing. When it finishes, it tells me what it guessed.',
            },
            {
              label: 'Production code',
              text: 'rules in the product’s code tell Claude Code to use design tokens, cover every state and meet WCAG AA. Before a PR, it compares a screenshot with the design.',
            },
          ],
        },
        'The daily usability scan in 05 Monitor reuses the audit skill to check one area of the product each day.',
      ],
      'what-happened': [
        'I used the audit on Search 2.0 and on prototypes in the sandbox.',
        'In one review, it checked the error screen Advanced Search shows when a query is too broad. It found 9 issues, from S2 (could cause a real signal to be missed) to S4 (polish). None was S1, the level for evidence integrity.',
        'The top finding was a status badge. While the data was still refreshing, it said “Up to date” with the last updated time, so users couldn’t tell whether results were current. We then mapped every system state and designed a badge for each.',
        'The rules for production code went to the engineers first. On 27 October 2026 I shared the new UI and UX section of CLAUDE.md on Slack. An engineer had pointed out that this file shapes every Claude Code session on the project, so I asked the team whether the section belonged there. The PR merged the next day.',
      ],
      'what-id-change': [
        'An AI researcher on the team posted a tip on Slack: run a /doctor prompt audit, so Claude checks whether your skills and prompts still suit the latest models.',
        'I ran it on my audit skill, and it found 7 issues. The analysis held up, and most of the problems sat just before or just after it.',
        {
          heading: 'Fixes to the skill',
          items: [
            {
              label: 'Gather the design first',
              text: 'add a step that gets the design material in front of the skill before the review starts.',
            },
            {
              label: 'Fit the lens to the surface',
              text: 'stop applying the evidence-product lens to every surface, including ones it doesn’t fit.',
            },
          ],
        },
        {
          heading: 'Changes to how I use it',
          items: [
            {
              label: 'Keep a record',
              text: 'I ran it by hand and it left no record, so I couldn’t measure its impact. The next version should log every audit.',
            },
            {
              label: 'Run it automatically',
              text: 'the daily usability scan in 05 Monitor is a first step towards this.',
            },
          ],
        },
      ],
    },
    media: {
      src: '/working-with-ai/design-qa-before-after.png',
      width: 1711,
      alt: 'Before and after. Before: a search page shows a green “Up to date, last updated 6 minutes ago” badge while the data is still refreshing, so the empty results read as a failed search. After: a system states map pairing each backend step with its own badge, from “Gathering articles” and “Building content 64%, about 30 minutes left” to “Last updated today at 5:55am (UTC)”, “Labelling articles 120 of 7,000” and an error message as the fallback.',
      caption: 'Before: “Up to date” showed while the data was refreshing. After: a badge for each system state.',
      wide: true,
      placeholder: 'before and after',
    },
    deepMedia: {
      'what-i-built': {
        src: '/working-with-ai/design-qa-skill-overview.png',
        width: 1550,
        alt: 'The plugin page for laws-of-ux-audit in Claude, marked “By you”, version 1. Its description: evaluate and stress-test UI designs against the Laws of UX, tuned for evidence-based B2B intelligence products used by PR and Risk professionals, producing a ranked, severity-scored findings list. It holds one skill file and only adds instructions for Claude.',
        caption: 'The skill’s plugin page in Claude.',
        placeholder: 'skill overview page',
      },
      'what-happened': {
        src: '/working-with-ai/design-qa-claude-md-slack.png',
        width: 638,
        alt: 'My Slack post to the engineers on 27 October. It says I added a small UI and UX Changes section to CLAUDE.md so Claude follows consistent design practices, and lists what it covers: working from Figma or screenshots, planning bigger changes, using design system components and tokens, covering interaction states and WCAG 2.1 AA, checking changes against the design, and small iterations with before and after screenshots. It asks whether the top-level file is the right place for it. The post has 4 replies.',
        caption: 'Asking the engineers before changing a file that every Claude Code session reads. I blurred the PR link and colleagues’ photos.',
        placeholder: 'Slack post to the engineers',
      },
      'what-id-change': {
        src: '/working-with-ai/design-qa-skill-audit.png',
        width: 1640,
        alt: 'Claude’s review of the audit skill. The verdict says the analysis is strong and most problems sit just before and after it. Issue 1: there is no step for getting the design in front of it. Issue 2: it applies the evidence-product lens to every surface, including ones it doesn’t fit.',
        caption: 'Reviewing the skill itself: the verdict and the two biggest of its 7 issues.',
        placeholder: 'review of the skill',
      },
    },
    learned:
      'It ran only by hand and left no record, so I couldn’t measure its impact. The next version should log every audit and run automatically.',
  },
  {
    slug: 'design-curator',
    stage: 'input',
    group: 'experiment',
    status: 'Experiment · v2',
    heading: 'Design curator',
    problem:
      'My feeds filled up with AI-made design, and designing mostly with AI risks narrowing my references.',
    built:
      'I set up a scheduled agent that publishes a short feed of design work, designers and ideas three times a week, and explains how each one connects to the way I design digital products.',
    evidence: [
      { value: '18 feeds from 4 September to 14 October 2026' },
      {
        value:
          'Led to an AI tag redesign: one long prompt became the user’s key message plus their own tag and don’t-tag rules',
      },
    ],
    table: {
      caption: 'Design curator, version 1 compared with version 2',
      columns: ['', 'v1', 'v2'],
      rows: [
        ['Stories per feed', '5', '3, with topics rotated'],
        ['Memory stored', 'Whole articles', 'Headline and metadata'],
        ['Duplicate check', 'Slow, compared full text', 'Fast, compares metadata'],
      ],
    },
    body: {
      'what-happened': [
        'From 4 September to 14 October 2026, the curator published 18 feeds, each as its own page.',
        'Issue 3 changed a design I was working on. It covered Hangul, the Korean script published in 1446 with a commentary on why each letter has its shape. Its lesson was that people should be able to work a system out for themselves, with the reasoning kept alongside the thing it explains.',
        'I applied that lesson to how users refine an AI tag. They used to edit one long, unformatted prompt. In the redesign, they keep their key message word for word. Each change becomes a rule, such as tag this or don’t tag that, suggested from questions they answered. They add or discard each rule, so the tag now carries the reasoning behind its results.',
        'v1 also showed its limits. Each feed had 5 stories, and the run log stored whole articles, so it reached about 44 KB of its 49 KB cap. In v2, I cut each feed to 3 stories with rotating topics and stored only headlines and metadata. Checking for repeats became faster too.',
      ],
      'what-id-change': [
        'Even with v2’s 3 stories, 3 days a week, I can’t keep up. The feeds are interesting, but they are heavy on text.',
        'Next, I want to make each feed easier to take in. There is a lot of room to improve, and these are the ideas I’d try first.',
        {
          heading: 'Ideas to try',
          items: [
            { label: 'More visual', text: 'more images of the work itself, with less text around them.' },
            { label: 'Audio', text: 'a version of each feed I can listen to.' },
            { label: 'Easier to share', text: 'so I can pass a good find on to other people.' },
          ],
        },
      ],
      situation: [
        'My social feeds filled up with AI-made designs, animations and ideas. After a while, I felt drained and overwhelmed by them.',
        'Designing mostly with AI also risks narrowing my references.',
        'I wanted to look further back for inspiration, to the hidden gems and old ideas that rarely show up in a feed.',
      ],
      'what-i-built': [
        'I set up a scheduled agent that helps me see design differently. Every Monday, Wednesday and Friday, it picks a small selection of design work, designers, ideas, artefacts and experiments. It introduces work I may not have come across, explains why it is interesting, and connects it to the way I design digital products. Each feed is published as a page.',
        {
          heading: 'How it’s set up',
          items: [
            {
              label: 'Its role',
              text: 'it thinks like a design editor, a researcher and a mentor combined.',
            },
            {
              label: 'Its guiding principle',
              text: 'show what is worth noticing, whether or not it is popular.',
            },
            {
              label: 'It reads its log first',
              text: 'before searching, it reads my brief and a log of every creator and work it has already shown. It then steers away from disciplines, regions and eras that came up recently.',
            },
            {
              label: 'It runs in the cloud',
              text: 'on Claude Opus 5, so my computer doesn’t need to be on.',
            },
          ],
        },
        {
          heading: 'How it chooses',
          items: [
            {
              label: 'Selection',
              text: 'it judges each candidate on design quality, originality, learning value, relevance, surprise and evidence. Popularity doesn’t count.',
            },
            {
              label: 'Diversity',
              text: 'over time it rotates across eras, regions, people, disciplines and media. It looks well beyond the US, the UK and Western Europe.',
            },
            {
              label: 'Freshness',
              text: 'new work has to be recent, from the last 7 days up to the last 12 months. Historical work has no age limit. A new project with little substance loses to a 30-year-old one with a powerful idea.',
            },
          ],
        },
        {
          heading: 'Rotation rules',
          items: [
            { text: 'It checks the log for the categories used in the last two feeds.' },
            { text: 'Any category left out of the last feed goes into this one.' },
            { text: 'It never repeats the last feed’s exact set of 3 categories.' },
            { text: 'The order of the category list carries no weight.' },
            { text: 'It records this feed’s 3 categories in the log, so the next run can rotate.' },
          ],
        },
        {
          heading: 'Variety',
          items: [
            {
              label: 'Theme feeds',
              text: 'now and then, a whole feed on one theme, such as designing for uncertainty or the history of search.',
            },
            {
              label: 'Formats',
              text: 'now and then, a different format, such as “One Thing”, a single piece explored in depth, or “Design Time Machine”, a historical work paired with a modern one.',
            },
          ],
        },
      ],
    },
    media: {
      src: '/working-with-ai/design-curator-feed.png',
      width: 1720,
      alt: 'One entry from issue 3 of the feed, headed “The design system that shipped with its own reasoning”, with “One morning, for a wise man” in the margin. It describes how the 1446 Korean script Hangul was published with a commentary explaining why each letter looks the way it does. Its lesson: a system people can derive beats one they must look up, and the reasoning belongs in the same document as the thing itself.',
      caption: 'Issue 3, from v1: a 1446 Korean script that shipped with the reasoning behind every letter.',
      placeholder: 'screenshot of one feed',
    },
    deepMedia: {
      'what-i-built': {
        src: '/working-with-ai/design-curator-instructions.png',
        width: 1454,
        alt: 'The scheduled task “Design Curator, Mon/Wed/Fri feed”, set to run in the cloud on a custom schedule with Opus 5. Its instructions open: you are Lu’s personal design curator; produce today’s feed and publish it as an artifact page. Its role is to help me see design differently, introducing work I may not have encountered, explaining why it is interesting and connecting it to how I design digital products. The guiding principle: don’t show what is popular, show what is worth noticing. Step 1 is to read the brief and the log of everything already shown, and to steer away from disciplines, regions and eras that appeared recently.',
        caption: 'The scheduled task: its role, its guiding principle, and a first step that reads the log so nothing repeats.',
        placeholder: 'scheduled task instructions',
      },
      'what-happened': {
        src: '/working-with-ai/design-curator-ai-tag.png',
        width: 1400,
        alt: 'Before and after of refining an AI tag. Before: an “Adjust prompt” dialog with one long paragraph of instructions, a box to describe what to change, and a Re-run preview button. After: the tag “AI in the Workforce” with the user’s key message kept word for word, and a suggested rule based on 3 questions they answered, listing what to tag (articles about AI-driven job cuts) and what not to tag (articles that only say who already has access), with Discard and Add rule buttons.',
        caption: 'Refining an AI tag, before and after: the long prompt gave way to the user’s key message and the rules they chose.',
        placeholder: 'AI tag before and after',
      },
    },
    learned:
      'v1 was long and used a lot of memory. Treating my own tool like a product made v2 cheaper to run and quicker to read, but it’s still heavy on text.',
  },
  {
    slug: 'daily-usability-scan',
    stage: 'monitor',
    group: 'experiment',
    status: 'Experiment · v2',
    heading: 'Daily usability scan',
    problem: 'Nobody had time to audit the live product regularly.',
    built:
      'I set up a scheduled agent that reviews the live product against the Laws of UX and posts one usability finding a day to Slack.',
    evidence: [
      { value: 'One UX finding a day, posted to the team’s Slack channel' },
      { value: 'Paused after a few days by access problems, and rebuilt in December 2026' },
    ],
    body: {
      situation: ['Nobody had time to audit the live product regularly, and my design QA skill only ran when I started it.'],
      'what-i-built': [
        'I set up a scheduled agent that reviews the live product, using the audit skill from 02 Review, and posts one verified usability finding a day to Slack.',
        {
          heading: 'How it runs',
          items: [
            { text: 'Every weekday at lunchtime.' },
            {
              text: 'It opens the product in the browser built into the Claude desktop app, which keeps its sign-in, and falls back to Chrome.',
            },
          ],
        },
        {
          heading: 'What each post contains',
          items: [
            {
              text: 'A title, where the issue happens, what happens, why it matters, the Law of UX it breaks, a severity rating, a suggested fix, and steps to reproduce.',
            },
          ],
        },
        {
          heading: 'Guardrails',
          items: [
            { label: 'Read-only', text: 'it never saves, creates or changes anything in the product.' },
            {
              label: 'No credentials',
              text: 'if the sign-in has expired, it never types a password. It posts “scan skipped, sign-in needed” instead of failing silently.',
            },
            {
              label: 'No repeats',
              text: 'it reads the channel’s recent posts first, and moves to a different area of the app each time.',
            },
          ],
        },
      ],
      'what-happened': [
        'I limited it to one finding a day on purpose. That kept the Slack channel from filling up with UX bugs, and gave me time to understand each issue and work out a fix.',
        'Finding #1 was rated S1, evidence integrity. In an AI summary’s source drawer, six numbered citations all resolved to a single article, and two of them quoted the same sentence. A reader would take three markers after a claim as three sources agreeing, when there was only one.',
        'The first version stopped after a few days, because it needed my JumpCloud login and an open Chrome window. In December 2026 I rebuilt it to use the browser built into the Claude desktop app, which keeps its sign-in, and to post “scan skipped, sign-in needed” when a session has expired. Its first run is on 8 December 2026.',
      ],
      'what-id-change': [
        'Finish solving access. The rebuild still needs my computer on and the desktop app open, so the next step is a staging environment or a service account.',
        'Then make it more agentic. With clear criteria and guardrails, the agent would find an issue, prepare a fix, and send it to me or an engineer to approve.',
      ],
    },
    media: {
      src: '/working-with-ai/daily-usability-scan.png',
      width: 704,
      alt: 'A Slack post titled “Signal AI, daily usability finding #1”, with a small screenshot of the product above it. Surface: Ask AIQ, sentiment analysis, the Source content drawer. Heading: S1, evidence integrity: six numbered citations all resolve to a single article. Under “What happens”, it explains that the summary’s inline markers 1 to 5 all lead to excerpts from one news article, and that markers 1 and 5 quote the same sentence, verified in the page’s code. The post goes on to explain why it is rated S1.',
      caption: 'Finding #1, as posted to Slack: six citations that all pointed to one article.',
      placeholder: 'redacted Slack post',
    },
    deepMedia: {
      'what-i-built': {
        src: '/working-with-ai/daily-usability-scan-task.png',
        width: 1452,
        alt: 'The scheduled task “Signal AI daily UX finding”, set to run on weekdays at 12:07 with Opus 5.5 on my computer. Its instructions say: each run, find one real, verified UX issue in the Signal AI web app and post it to my Slack channel. Step 1 reads at least the last 30 messages in the channel, skips anything already reported, and rotates across areas of the product, from Home and Ask AIQ to filters, tables, onboarding and error states. Step 2 opens the app in the built-in browser, falling back to Chrome. If it lands on a sign-in, SSO or JumpCloud page, it must not type any credentials, and posts that the scan was skipped. The channel ID, workspace address and computer name are blurred.',
        caption: 'The rebuilt task: it checks what has been reported, rotates across the product, and never types credentials. Internal IDs are blurred.',
        placeholder: 'scheduled task',
      },
      'what-happened': {
        src: '/working-with-ai/daily-usability-scan.png',
        width: 704,
        alt: 'A Slack post titled “Signal AI, daily usability finding #1”, with a small screenshot of the product above it. Surface: Ask AIQ, sentiment analysis, the Source content drawer. Heading: S1, evidence integrity: six numbered citations all resolve to a single article. Under “What happens”, it explains that the summary’s inline markers 1 to 5 all lead to excerpts from one news article, and that markers 1 and 5 quote the same sentence, verified in the page’s code. The post goes on to explain why it is rated S1.',
        caption: 'What the agent posted: finding #1, with the surface, a severity rating, and what happens.',
        placeholder: 'Slack post',
      },
    },
    learned:
      'It worked when it could get in, but it depended on my JumpCloud login and an open Chrome window. Agents need access set up for them, such as a staging environment or a service account.',
  },
];

export const cardBySlug = (slug: string) => CARDS.find((c) => c.slug === slug);

export const NEXT = {
  heading: 'What’s next',
  intro: 'The guardrails have started. These are the pieces in place and the pieces still to build.',
  startedHeading: 'Work already started',
  started: [
    'Design rules for Claude in the CLAUDE.md files of the production and prototype repos, so any agent working on the UI follows them. 02 Review covers these.',
    'Design tokens used outside the screen: for a Search 2.0 command-line tool I mapped the tokens to terminal colours, paired every colour with a symbol, and moved to a lighter violet because the darker one failed contrast on dark backgrounds.',
  ],
  itemsHeading: 'Next steps',
  items: [
    'Design tokens that both people and agents can use: semantic names with written usage rules, stored in a machine-readable format (W3C DTCG) and linked to code.',
    'Component guidance written as constraints an agent can follow.',
    'Guardrails that run automatically: the UX audit and a token check run when a prototype is published or a PR preview is built, and I review only the exceptions.',
    'A shared workflow where PMs and engineers prototype on the design system and the guardrails catch common issues, so design isn’t the bottleneck.',
  ],
};

/** One closing line at the foot of the main page. */
export const COLOPHON =
  'This site was built the same way: with Claude Code, on my own small design system, over 9 merged PRs.';

/** The four sections every deep-dive page has. Lu writes the content. */
export const DEEP_DIVE_SECTIONS = [
  { id: 'situation', heading: 'Situation' },
  { id: 'what-i-built', heading: 'What I built', media: true },
  { id: 'what-happened', heading: 'What happened', note: 'Evidence' },
  { id: 'what-id-change', heading: 'What I’d change' },
] as const;

export const BASE_PATH = '/working-with-ai';
