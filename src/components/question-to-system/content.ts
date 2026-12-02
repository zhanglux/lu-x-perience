// All the copy for "From a customer’s question to the coverage that matters, cheaply and at scale".
//
// Written to be scanned: each chapter is one problem, the design that answered
// it, and what research taught me next. Product detail that isn't public stays
// out; the demos beside each chapter use made-up Acme data.

export interface Chapter {
  id: 'define' | 'instruct' | 'evolve' | 'process';
  n: '01' | '02' | '03' | '04';
  name: string;
  /** The chapter in one plain sentence. */
  heading: string;
  /** The UX skills this chapter shows, as short chips. */
  skills: string[];
  problem: string;
  solution: string;
  /** What research showed next, in one or two sentences. */
  learning: string;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'define',
    n: '01',
    name: 'Define',
    heading: 'First, say where to look. Then say what you mean.',
    skills: ['Workflow redesign', 'Information architecture', 'Content design'],
    problem:
      'People came with a business question and were handed a keyword builder. One real search needed 38 keywords, guessed and kept up by hand.',
    solution: 'I split setup into two steps: where to look, then a plain description of what counts.',
    learning:
      '“What’s a universe?” Testers couldn’t tell our new terms from the searches they already used. We renamed everything in plain words.',
  },
  {
    id: 'instruct',
    n: '02',
    name: 'Instruct',
    heading: 'People know what they want. They can’t write it as instructions for an AI.',
    skills: ['AI interaction design', 'Designing for trust', 'Prototyping'],
    problem:
      'The AI needs exact instructions. When results looked wrong, people couldn’t tell what to change.',
    solution:
      'Start with one sentence. Then show real articles the AI would tag, each with its reason, before anything is created.',
    learning:
      'Testers struggled to improve results by rewriting text. They wanted to fix the tag from the articles themselves.',
  },
  {
    id: 'evolve',
    n: '03',
    name: 'Evolve',
    heading: 'Fix the grey areas by answering questions, not by editing instructions.',
    skills: ['AI interaction design', 'Designing for uncertainty', 'Research synthesis'],
    problem:
      'The AI tagged grey-area articles both ways, and no one dared edit its instructions.',
    solution:
      'The AI finds the articles it’s unsure about and asks. Each answer becomes a saved decision that refines the tag.',
    learning:
      'In the next round, an empty description box still stopped people. So the newest prototype starts from words they already have.',
  },
  {
    id: 'process',
    n: '04',
    name: 'Process',
    heading: 'Show the cost before people commit.',
    skills: ['Designing for cost', 'System states', 'Coded prototype'],
    problem: 'Every tag costs money and time to run, and people couldn’t see either.',
    solution:
      'What a choice will use is shown before each commitment. Progress is a count that climbs.',
    learning:
      'A tag that was still loading showed “0 results”, and people thought it had failed. Now the screen says what is happening.',
  },
];

/** Where the principles came from, in one line. */
export const LEARN_METHOD = 'From two rounds of moderated usability testing, and the synthesis after each.';

/** What the project taught me that carries to the next one, each with what I saw. */
export const PRINCIPLES: { title: string; evidence: string }[] = [
  {
    title: 'A blank box is a test. Give people something to react to.',
    evidence:
      'In both rounds, people froze when asked to describe what they wanted. Some wrote it in another AI tool first.',
  },
  {
    title: 'Get the words right before the screens.',
    evidence: 'Our own terms stopped people before they reached the feature.',
  },
  {
    title: 'People trust an AI change they can see and undo.',
    evidence:
      'No one dared edit a live tag. They asked to see what an edit would change before making it.',
  },
  {
    title: 'Silence looks like failure. Say what is happening.',
    evidence:
      'We showed 0 results while a new request was still processing, and people read it as a failure.',
  },
];

export const OUTCOMES = [
  { value: '$1.15M', label: 'of renewal revenue influenced in Q3 2026, in beta' },
  { value: '~35× cheaper', label: 'to run per 10k articles, from ~$80 to ~$2.30' },
  {
    value: '5 → 106',
    label: 'clients: a beta with the 5 hardest use cases, now ready to roll out to all 106 accounts worth $100k+',
  },
];
