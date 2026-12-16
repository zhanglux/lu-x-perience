// Builds every app in playground/ and copies it to docs/playground/<app>/,
// so GitHub Pages serves it at /lu-x-perience/playground/<app>/.
// Runs after the main site build. An app that fails to build is skipped
// with a warning: it never stops the main site from building.
//
// Build one app only: node scripts/build-playground.mjs boltz-lab
// Build into another folder (Vercel uses out/): PLAYGROUND_SITE_DIR=out node scripts/build-playground.mjs

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const playground = join(root, 'playground');
const siteDir = join(root, process.env.PLAYGROUND_SITE_DIR || 'docs');
const out = join(siteDir, 'playground');

const only = process.argv[2];
const apps = readdirSync(playground, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(playground, d.name, 'package.json')))
  .map((d) => d.name)
  .filter((name) => !only || name === only);

const failed = [];
for (const app of apps) {
  const dir = join(playground, app);
  console.log(`\nPlayground: building ${app}`);
  try {
    const install = existsSync(join(dir, 'package-lock.json')) ? 'npm ci' : 'npm install';
    execSync(install, { cwd: dir, stdio: 'inherit' });
    execSync('npm run build', { cwd: dir, stdio: 'inherit' });
    rmSync(join(out, app), { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    cpSync(join(dir, 'dist'), join(out, app), { recursive: true });
    console.log(`Playground: ${app} is in ${join(siteDir, 'playground', app)}/`);
  } catch {
    failed.push(app);
  }
}

// The list page is built by Next.js as docs/playground.html. Copy it to
// docs/playground/index.html so /playground/ works as well as /playground.
const listPage = join(siteDir, 'playground.html');
if (existsSync(listPage)) {
  mkdirSync(out, { recursive: true });
  cpSync(listPage, join(out, 'index.html'));
}

if (failed.length) {
  console.warn(`\nPlayground: these apps failed to build and are not published: ${failed.join(', ')}`);
  console.warn('The main site built fine. Fix the app, then run: npm run build:playground');
}
