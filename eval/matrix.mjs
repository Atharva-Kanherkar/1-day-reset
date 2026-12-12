// Usage: PW=<path to playwright-core> node eval/matrix.mjs <url> <outdir>
const { chromium, webkit } = await import(process.env.PW || 'playwright-core');
const [url, out] = process.argv.slice(2);
const origin = new URL(url).origin;
const host = new URL(url).host;
const { CHAT, AGENTS } = await import(new URL('../public/ais.js', import.meta.url));
const { chatPrompt, agentPrompt } = await import(new URL('../public/prompts.js', import.meta.url));
const SIZES = [[320, 640], [360, 760], [375, 667], [390, 844], [412, 915], [430, 932], [667, 375], [844, 390], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const fails = [];
for (const [ename, engine] of [['chromium', chromium], ['webkit', webkit]]) {
  const b = await engine.launch();
  for (const scheme of ['light', 'dark']) {
    for (const [w, h] of SIZES) {
      const mobile = w < 800;
      const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: mobile, isMobile: ename === 'chromium' && mobile, deviceScaleFactor: 2 });
      const p = await ctx.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      await p.goto(url, { waitUntil: 'networkidle' });
      const r = await p.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        tiles: document.querySelectorAll('.tile').length,
        badLogos: [...document.querySelectorAll('.tile .logo svg')].filter((s) => { const b = s.getBoundingClientRect(); return b.width < 10 || b.height < 10; }).length,
        clipped: [...document.querySelectorAll('.tile')].filter((t) => t.scrollWidth > t.clientWidth + 1).length,
      }));
      const tag = `${ename} ${scheme} ${w}x${h}`;
      if (r.overflow > 0 || r.tiles !== CHAT.length + AGENTS.length || r.badLogos || r.clipped || errs.length) fails.push({ tag, ...r, errs });
      if ([390, 360, 844, 1440].includes(w)) await p.screenshot({ path: `${out}/${ename}-${scheme}-${w}.png`, fullPage: true });
      await ctx.close();
    }
  }
  // functional checks
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 });
    if (ename === 'chromium') await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    await ctx.route((u) => !u.href.startsWith(origin), (route) => route.abort());
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'networkidle' });
    const chat = chatPrompt({ tone: 'brutal', host });
    for (const ai of CHAT) {
      const href = await p.getAttribute(`.tile[data-id="${ai.id}"]`, 'href');
      if (href !== ai.url(chat)) fails.push({ tag: `${ename} href ${ai.id}`, href: href.slice(0, 80) });
    }
    for (const id of ['gemini', 'chatgpt']) {
      const [pop] = await Promise.all([ctx.waitForEvent('page'), p.click(`.tile[data-id="${id}"]`)]);
      await pop.close();
      await p.waitForTimeout(250);
      const t = await p.textContent('#toastText');
      if (!/Copied|Opening/.test(t)) fails.push({ tag: `${ename} toast ${id}`, t });
      if (ename === 'chromium') {
        const clip = await p.evaluate(() => navigator.clipboard.readText());
        if (clip !== chat) fails.push({ tag: `${ename} clipboard ${id}` });
      }
    }
    await p.click('.tile[data-id="claudecode"]');
    await p.waitForTimeout(250);
    const t2 = await p.textContent('#toastText');
    if (!/Copied\. Paste it into Claude Code/.test(t2)) fails.push({ tag: `${ename} agent toast`, t2 });
    if (ename === 'chromium') {
      const clip = await p.evaluate(() => navigator.clipboard.readText());
      if (clip !== agentPrompt({ tone: 'brutal', host })) fails.push({ tag: `${ename} agent clipboard` });
    }
    await p.click('.copybtn[data-copy="skill"]');
    await p.waitForTimeout(250);
    if (!/Paste it in your terminal/.test(await p.textContent('#toastText'))) fails.push({ tag: `${ename} skill toast` });
    if (ename === 'chromium' && (await p.evaluate(() => navigator.clipboard.readText())) !== 'npx skills add Atharva-Kanherkar/1-day-reset') fails.push({ tag: `${ename} skill clipboard` });
    if ((await p.getAttribute('#repoLink', 'href')) !== 'https://github.com/Atharva-Kanherkar/1-day-reset') fails.push({ tag: `${ename} repo link` });
    if (!/Dan Koe's\s*How to fix your entire life in 1\s*day/.test(await p.textContent('h1'))) fails.push({ tag: `${ename} h1`, h1: await p.textContent('h1') });
    await p.click('[data-tone="kind"]');
    const kind = await p.getAttribute('.tile[data-id="chatgpt"]', 'href');
    if (!decodeURIComponent(kind).includes('honest but warm')) fails.push({ tag: `${ename} kind toggle` });
    await p.click('[data-tab="agent"]');
    if (!(await p.textContent('#shot')).includes('receipts')) fails.push({ tag: `${ename} agent tab` });
    await ctx.close();
  }
  await b.close();
}
console.log(`checked ${2 * 2 * SIZES.length} layouts + functional; failures: ${fails.length}`);
for (const f of fails) console.log(JSON.stringify(f));
