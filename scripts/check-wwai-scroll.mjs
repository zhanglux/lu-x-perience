// Behaviour check for the scroll-through-the-loop effect on /working-with-ai.
// Run the dev preview on port 3107 first, then: node scripts/check-wwai-scroll.mjs
// Prints PASS or FAIL for each check and exits 1 if any fail.

import puppeteer from 'puppeteer';

const BASE = process.env.WWAI_BASE ?? 'http://localhost:3107/working-with-ai';
const SIZES = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 375, height: 812 },
];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;

function report(name, ok, detail = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !detail ? '' : `: ${detail}`}`);
}

/** Open the page fresh and wait for it to settle. */
async function open(browser, size, { url = BASE, reduced = false, js = true } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: size.width, height: size.height });
  await page.setJavaScriptEnabled(js);
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url, { waitUntil: 'networkidle0' });
  // Load every lazy image now, so their arrival doesn't change the page height mid-check.
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager';
        return img.decode().catch(() => {});
      }),
    ),
  );
  await wait(300);
  return page;
}

/** Scroll the whole page in small steps, so scroll handlers run as a person's would. */
async function scrollThrough(page, direction = 'down') {
  await page.evaluate(async (direction) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const step = Math.round(innerHeight / 4);
    if (direction === 'down') {
      for (let y = scrollY; y <= max + step; y += step) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
    } else {
      for (let y = scrollY; y >= -step; y -= step) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
    }
  }, direction);
  await wait(900);
}

const folds = (page) => page.$$eval('[data-fold]', (els) => els.map((el) => el.dataset.fold));

async function task1(browser) {
  for (const size of SIZES) {
    const tag = `(${size.name})`;
    const page = await open(browser, size);

    const states = await folds(page);
    report(`wrappers ${tag}`, states.length === 5, `found ${states.length}`);

    const below = await page.$$eval('[data-fold]', (els) =>
      els.map((el) => ({ below: el.getBoundingClientRect().top > innerHeight, fold: el.dataset.fold })),
    );
    report(
      `closed below ${tag}`,
      below.some((c) => c.below) && below.every((c) => (c.below ? c.fold === 'closed' : c.fold === 'open')),
      JSON.stringify(below),
    );

    const heightBefore = await page.evaluate(() => document.documentElement.scrollHeight);
    await scrollThrough(page, 'down');
    const heightAfter = await page.evaluate(() => document.documentElement.scrollHeight);
    report(`no jump ${tag}`, heightBefore === heightAfter, `${heightBefore} → ${heightAfter}`);

    await scrollThrough(page, 'up');
    const after = await folds(page);
    const firstP = await page.$eval('.wwai-seg', (el) => el.style.getPropertyValue('--p')).catch(() => 'missing');
    report(
      `opens once ${tag}`,
      after.length === 5 && after.every((f) => f === 'open') && Number(firstP) === 0 && firstP !== '',
      `folds ${after}, first --p ${firstP}`,
    );
    await page.close();
  }

  const desktop = SIZES[0];

  {
    // Put the pen halfway along card 4's line: the line is half drawn and card 4 is still closed.
    const fresh = await open(browser, desktop);
    const result = await fresh.evaluate(async () => {
      const item = document.querySelectorAll('.wwai-item')[3];
      const seg = item.querySelector('.wwai-seg');
      // Walk there in steps, as a person scrolling would.
      const segTopInPage = () => seg.getBoundingClientRect().top + scrollY;
      const goal = segTopInPage() + seg.offsetHeight / 2 - innerHeight * 0.7;
      for (let y = scrollY; y < goal; y += innerHeight / 4) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
      scrollTo(0, goal);
      await new Promise((r) => setTimeout(r, 200));
      return { p: Number(seg.style.getPropertyValue('--p')), fold: item.dataset.fold };
    });
    report('line follows pen', result.p > 0.35 && result.p < 0.65 && result.fold === 'closed', JSON.stringify(result));
    await fresh.close();
  }

  {
    const page = await browser.newPage();
    await page.setViewport({ width: desktop.width, height: desktop.height });
    await page.goto(`${BASE}#ui-polish-in-production`, { waitUntil: 'load' });
    await wait(50);
    const cards = await page.$$eval('[data-fold]', (els) =>
      els.map((el) => ({
        fold: el.dataset.fold,
        opacity: [...el.querySelectorAll('.wwai-unfold')].map((u) => getComputedStyle(u).opacity),
      })),
    );
    const ok =
      cards.length === 5 &&
      cards.slice(0, 4).every((c) => c.fold === 'open' && c.opacity.length > 0 && c.opacity.every((o) => o === '1'));
    report('hash landing', ok, JSON.stringify(cards));
    await page.close();
  }

  {
    const page = await open(browser, desktop);
    const before = (await folds(page))[4];
    await page.evaluate(() => {
      const links = document.querySelectorAll('[data-fold] a[href*="/working-with-ai/"]');
      links[links.length - 1]?.focus();
    });
    await wait(50);
    const last = await page.$$eval('[data-fold]', (els) => {
      const el = els[els.length - 1];
      return {
        fold: el?.dataset.fold,
        opacity: [...(el?.querySelectorAll('.wwai-unfold') ?? [])].map((u) => getComputedStyle(u).opacity),
      };
    });
    report(
      'focus opens',
      before === 'closed' && last.fold === 'open' && last.opacity.length > 0 && last.opacity.every((o) => o === '1'),
      `before ${before}, after ${JSON.stringify(last)}`,
    );
    await page.close();
  }

  {
    const page = await open(browser, desktop, { reduced: true });
    const states = await folds(page);
    const ps = await page.$$eval('.wwai-seg', (els) => els.map((el) => el.style.getPropertyValue('--p')));
    report(
      'reduced motion',
      states.length === 5 && states.every((f) => f === 'open') && ps.length > 0 && ps.every((p) => Number(p) === 1 && p !== ''),
      `folds ${states}, --p ${ps}`,
    );
    await page.close();
  }

  {
    const page = await open(browser, desktop, { js: false });
    const opacities = await page.$$eval('.wwai-unfold', (els) => els.map((u) => getComputedStyle(u).opacity));
    report('no-js', opacities.length === 10 && opacities.every((o) => o === '1'), `${opacities.length} blocks: ${opacities}`);
    await page.close();
  }
}

/** Scroll in steps until `y` (a page offset worked out in the page) is at the top. */
async function walkTo(page, goalFn, arg) {
  await page.evaluate(
    async (goalSrc, arg) => {
      const goal = new Function('arg', `return (${goalSrc})(arg)`)(arg);
      const step = innerHeight / 4;
      const dir = goal > scrollY ? 1 : -1;
      for (let y = scrollY; dir > 0 ? y < goal : y > goal; y += dir * step) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
      scrollTo(0, goal);
      await new Promise((r) => setTimeout(r, 400));
    },
    goalFn.toString(),
    arg,
  );
}

const tracker = (page) =>
  page.evaluate(() => {
    const el = document.querySelector('[data-loop-tracker]');
    if (!el) return null;
    const current = el.querySelector('a[aria-current="location"]');
    return {
      hidden: el.hasAttribute('inert'),
      opacity: getComputedStyle(el).opacity,
      links: el.querySelectorAll('a').length,
      currentHref: current?.getAttribute('href') ?? null,
      currentText: current?.textContent ?? null,
    };
  });

async function task2(browser) {
  for (const size of SIZES) {
    const tag = `(${size.name})`;
    const page = await open(browser, size);
    const atTop = await tracker(page);

    await walkTo(page, () => {
      const loop = document.getElementById('loop');
      return loop.getBoundingClientRect().bottom + scrollY + 10;
    });
    const pastLoop = await tracker(page);

    await walkTo(page, () => {
      const item = document.querySelectorAll('.wwai-item')[2];
      return item.getBoundingClientRect().top + scrollY - innerHeight * 0.4;
    });
    const atThree = await tracker(page);

    await walkTo(page, () => document.getElementById('whats-next').getBoundingClientRect().top + scrollY);
    const atNext = await tracker(page);

    report(
      `tracker visibility ${tag}`,
      atTop?.hidden === true && pastLoop?.hidden === false && atNext?.hidden === true,
      JSON.stringify({ atTop, pastLoop, atNext }),
    );
    report(
      `tracker current ${tag}`,
      atThree?.currentHref?.endsWith('#prototype-sandbox') && atThree.currentText.includes('03'),
      JSON.stringify(atThree),
    );
    report(`tracker keyboard ${tag}`, atTop?.links === 5 && atTop.hidden === true, JSON.stringify(atTop));
    await page.close();
  }

  {
    // Printing shows every card in full and leaves the tracker out.
    const page = await open(browser, SIZES[0]);
    await page.emulateMediaType('print');
    const printed = await page.evaluate(() => ({
      opacities: [...document.querySelectorAll('.wwai-unfold')].map((u) => getComputedStyle(u).opacity),
      tracker: getComputedStyle(document.querySelector('[data-loop-tracker]')).display,
    }));
    report(
      'print',
      printed.opacities.length === 10 && printed.opacities.every((o) => o === '1') && printed.tracker === 'none',
      JSON.stringify(printed),
    );
    await page.close();
  }

  {
    // Each tracker link reads as words: "05 Monitor", not "05Monitor".
    const page = await open(browser, SIZES[0]);
    const names = await page.$$eval('[data-loop-tracker] a', (els) => els.map((a) => a.textContent.replace(/\s+/g, ' ')));
    report('tracker link names', names.length === 5 && /^05 Monitor\b/.test(names[4] ?? ''), JSON.stringify(names));
    await page.close();
  }

  for (const size of SIZES) {
    // Jumping from the tracker lands the card below the bar, not under it.
    const page = await open(browser, size);
    await walkTo(page, () => document.getElementById('loop').getBoundingClientRect().bottom + scrollY + 10);
    await page.click('[data-loop-tracker] a[href$="#prototype-sandbox"]');
    await wait(800);
    const pos = await page.evaluate(() => ({
      card: Math.round(document.getElementById('prototype-sandbox').getBoundingClientRect().top),
      bar: Math.round(document.querySelector('[data-loop-tracker]').getBoundingClientRect().bottom),
    }));
    report(`tracker jump clears bar (${size.name})`, pos.card >= pos.bar, JSON.stringify(pos));
    await page.close();
  }

  {
    const page = await open(browser, SIZES[0], { reduced: true });
    await walkTo(page, () => {
      const item = document.querySelectorAll('.wwai-item')[2];
      return item.getBoundingClientRect().top + scrollY - innerHeight * 0.4;
    });
    const t = await tracker(page);
    report('tracker reduced motion', t?.hidden === false && t.currentHref?.endsWith('#prototype-sandbox'), JSON.stringify(t));
    await page.close();
  }
}

const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
try {
  if (!process.argv.includes('--task2-only')) await task1(browser);
  await task2(browser);
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
