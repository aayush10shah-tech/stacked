import { chromium } from '../../../twenty-minutes/node_modules/playwright-core/index.mjs';
const base = process.env.BASE ?? 'http://localhost:4188/';
const b = await chromium.launch({ channel: 'chrome' });
const errs = [];
async function page(opts) { const c = await b.newContext(opts); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); await p.goto(base); await p.evaluate(() => document.fonts.ready); return p; }
const p = await page({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1.5 });
const shot = async (n, sel) => { if (sel) await p.locator(sel).evaluate((e) => e.scrollIntoView()); await p.waitForTimeout(200); await p.screenshot({ path: `submission/screenshots/${n}.png` }); };
await shot('01-verdict');
await shot('02-plans', '.plans');
await shot('03-one-more', '.one-more');
await shot('04-register', 'table');
const m = await page({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true });
await m.screenshot({ path: 'submission/screenshots/05-phone.png' });
console.log('overflow', await m.evaluate(() => document.body.scrollWidth - innerWidth), 'errors', errs);
console.log(await p.locator('.verdict').innerText(), '|', await p.locator('.one-more p').innerText());
await b.close();
