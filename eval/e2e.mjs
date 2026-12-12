// Usage: node eval/e2e.mjs <url> <outdir>
import { chromium } from 'playwright-core';
const [url, out] = process.argv.slice(2);
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const b = await chromium.launch({ executablePath: exe });
const vps = [[320, 640, 'se'], [390, 844, 'iphone'], [844, 390, 'land'], [768, 1024, 'ipad'], [1440, 900, 'desk']];
const origin = new URL(url).origin;
for (const [w, h, name] of vps) {
  const mobile = w < 800 && h > w;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(5200);
  const res = { name, overflow: await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), errors: errs };
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  if (name === 'desk' || name === 'iphone') {
    const dec = (h) => decodeURIComponent(h.split('?q=')[1]);
    const g1 = dec(await p.getAttribute('#gpt', 'href'));
    await p.click('[data-tone="kind"]');
    const g2 = dec(await p.getAttribute('#gpt', 'href'));
    await p.click('[data-tone="brutal"]');
    res.gptBrutal = /brutally honest/.test(g1) && g1.trimEnd().endsWith(new URL(url).host);
    res.kindSwitch = /honest but warm/.test(g2);
    res.claudeHref = (await p.getAttribute('#claude', 'href')).startsWith('https://claude.ai/new?q=');
    await p.click('#agent');
    await p.waitForTimeout(300);
    const clip = await p.evaluate(() => navigator.clipboard.readText());
    res.agentCopied = clip.includes("bash <<'EOF'") && clip.includes('read-only') && clip.includes('THE 1-DAY RESET');
    res.toast = await p.textContent('#toast');
    await p.screenshot({ path: `${out}/${name}-toast.png` });
  }
  console.log(JSON.stringify(res));
  await ctx.close();
}
await b.close();
