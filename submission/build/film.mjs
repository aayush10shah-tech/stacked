// One 1920x1080 screenshot of the live app per narration line, with the line as a caption. node film.mjs after tts.py.
import { chromium } from '../../../twenty-minutes/node_modules/playwright-core/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const tl = JSON.parse(readFileSync('work/timeline.json', 'utf8'));
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, bypassCSP: true })).newPage();
await p.goto('https://aayush10shah-tech.github.io/stacked/'); await p.evaluate(() => document.fonts.ready);
await p.addStyleTag({ content: 'main{padding-bottom:600px} #cap{position:fixed;left:0;right:0;bottom:0;min-height:96px;display:flex;align-items:center;justify-content:center;padding:10px 90px;background:#1d241f;color:#f3efe4;font:20px/1.4 "IBM Plex Mono",monospace;text-align:center;z-index:9}' });
await p.evaluate(() => document.body.appendChild(Object.assign(document.createElement('div'), { id: 'cap' })));
const to = (sel, off = 20) => p.evaluate(([s, o]) => window.scrollTo(0, s ? document.querySelector(s).getBoundingClientRect().top + scrollY - o : 0), [sel, off]);
const box = (name) => p.getByRole('checkbox', { name });
const acts = {
  intro: () => to(null), chart: () => to('.verdict'), plans: () => to('.plans', 80),
  off: async () => { await box('Winter coat').uncheck(); await to('.verdict'); },
  more: async () => { await p.getByLabel('Price of the next thing').fill('90'); await to('.one-more', 120); },
  order: async () => { await box('Winter coat').check(); await to('.grid', 90); },
  register: () => to('table', 130), end: () => to(null),
};
let list = '', prev = 0, i = 0;
const lines = tl.scenes.flatMap((s) => s.lines.map((l, j) => ({ ...l, act: j === 0 ? s.scene : null })));
for (const l of lines) {
  if (l.act) await acts[l.act]();
  await p.evaluate((t) => { document.getElementById('cap').textContent = t; }, l.text);
  await p.mouse.move(2, 2); await p.waitForTimeout(250);
  await p.screenshot({ path: `work/${i}.png` });
  const next = lines[i + 1]?.start ?? tl.duration;
  list += `file '${i}.png'\nduration ${(next - prev).toFixed(3)}\n`; prev = next; i++;
}
list += `file '${i - 1}.png'\n`;
writeFileSync('work/list.txt', list);
console.log(await p.locator('.one-more p').innerText());
await b.close();
