import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const output = 'artifacts/visual';
const local = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';
const reference = 'https://sjoerd.dev/';
const sizes = [
  ['desktop', 1440, 1000],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
];

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

async function capture(name, url, [device, width, height]) {
  const page = await browser.newPage({ viewport: { width, height } });
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2400);
    await page.screenshot({ path: join(output, `${device}-${name}.png`) });
    const geometry = await page.evaluate(() => {
      const box = (selector) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();
        return rect && [rect.x, rect.y + scrollY, rect.width, rect.height].map(Math.round);
      };
      return {
        headline: box('h1'),
        firstHeading: box('article h2'),
        firstStat: box('article dl'),
        pageHeight: document.documentElement.scrollHeight,
        horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      };
    });

    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = height * .6; y < total; y += height * .65) {
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(125);
    }

    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(1000);
    await page.screenshot({ path: join(output, `${device}-${name}-full.png`), fullPage: true });
    return [`${device}-${name}`, geometry];
  } finally {
    await page.close();
  }
}

try {
  const targets = process.env.PORTFOLIO_CAPTURE_LOCAL_ONLY
    ? [['rebuild', local]]
    : [['reference', reference], ['rebuild', local]];
  const results = await Promise.all(sizes.flatMap((size) =>
    targets.map(([name, url]) => capture(name, url, size))));
  await writeFile(join(output, 'geometry.json'), JSON.stringify(Object.fromEntries(results), null, 2) + '\n');
} finally {
  await browser.close();
}
