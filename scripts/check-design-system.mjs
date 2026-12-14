// Says whether the Lu-x-perience design system artifact is behind the code.
// The artifact holds a copy of design-tokens/tokens.json. Each time that copy is
// published, design-tokens/published.json records the file's hash. If the two
// differ, tokens.json has changed since the last publish.
//
// By default this only warns, so a deploy never fails over it. Pass --strict to
// fail. After publishing tokens.json to the artifact, pass --mark to record it.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const tokensPath = `${root}design-tokens/tokens.json`;
const stampPath = `${root}design-tokens/published.json`;

const hash = createHash('sha256').update(readFileSync(tokensPath)).digest('hex');
const stamp = JSON.parse(readFileSync(stampPath, 'utf8'));

if (process.argv.includes('--mark')) {
  const next = { ...stamp, tokensSha256: hash, publishedOn: new Date().toISOString().slice(0, 10) };
  writeFileSync(stampPath, `${JSON.stringify(next, null, 2)}\n`);
  console.log('check-design-system: recorded tokens.json as published.');
} else if (stamp.tokensSha256 === hash) {
  console.log(`check-design-system: the design system has the current tokens (published ${stamp.publishedOn}).`);
} else {
  console.warn(
    [
      'check-design-system: tokens.json has changed since it was last published.',
      `  Design system: ${stamp.artifact}`,
      '  Ask Claude Code to "sync the design system", or publish design-tokens/tokens.json',
      '  to the artifact as project/tokens.json. Then run: npm run check:ds -- --mark',
    ].join('\n'),
  );
  if (process.argv.includes('--strict')) process.exit(1);
}
