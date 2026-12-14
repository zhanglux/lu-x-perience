import { projects } from './projects';
import type { ChildPageKey } from './childPages';

/** Shared copy for the homepage About section and the terminal's `about` command. */
export const aboutHeading = 'I like finding the real problem, then getting to something people can try.';

export const aboutIntro =
  'I’m curious by nature. I want to know what someone is actually trying to get done, and why it matters to the business, before I design anything. Then I move fast to something real enough to test.';

export interface AboutPoint {
  title: string;
  body: string;
  /** The case study that shows this in practice. */
  evidence: ChildPageKey;
}

export const aboutPoints: AboutPoint[] = [
  {
    title: 'I go looking for the problem.',
    body: 'Before I design anything, I find out what users need and what the business needs.',
    evidence: 'journal-onboarding',
  },
  {
    title: 'I keep learning.',
    body: 'I moved from design tools to prototyping in code because it lets me test ideas properly. I built and deployed this site with Claude Code.',
    evidence: 'the-search-evolution',
  },
  {
    title: 'I think in systems, not screens.',
    body: 'I map the service blueprint and the use cases first, so a feature fits the whole product.',
    evidence: 'question-to-system',
  },
  {
    title: 'I bring users into the room.',
    body: 'I’m usually the one pushing for research and usability testing, and sharing what we learn with the team.',
    evidence: 'nature-article-collections',
  },
];

export const aboutQuote = {
  text: 'She consistently goes after the REAL user experience problem, which changed what we built more than once, saving us from solving the wrong problem well. She is fully objective about solving a problem, and isn’t afraid to rip it up and start from scratch when new information comes in.',
  author: 'Anwen',
  role: 'Senior Product Manager at Signal AI',
};

export function evidenceProject(key: ChildPageKey) {
  const project = projects.find((p) => p.childKey === key);
  if (!project) throw new Error(`No project for ${key}`);
  return project;
}
