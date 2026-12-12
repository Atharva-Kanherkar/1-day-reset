import assert from 'node:assert/strict';
const {chromium, webkit} = await import(process.env.PW || 'playwright-core');
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const width of [320,390,768,800,1280]) {
      const page = await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
      await page.goto(process.argv[2]);
      await page.waitForSelector('#shot blockquote');
      await page.evaluate(() => document.fonts.ready);
      const quotes = new Set();
      const top = async selector => page.locator(selector).evaluate(el=>el.getBoundingClientRect().top + scrollY);
      const picker = await top('#featured');
      const tabs = await top('#tabChat');
      for (const mode of ['chat','agent']) {
        await page.click('[data-tab="'+mode+'"]');
        for (const tone of ['brutal','kind']) {
          await page.click('[data-tone="'+tone+'"]');
          quotes.add(await page.textContent('#shot blockquote'));
          assert.equal(await top('#featured'), picker);
          assert.ok(Math.abs(await top('#tabChat')-tabs)<1);
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
          assert.equal((await page.textContent('#pChat')).includes('honest but warm'),tone==='kind');
        }
      }
      assert.equal(quotes.size,4);
      await page.click('.more');
      assert.ok(await page.locator('#chatH').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
      await page.close();
    }
    console.log(engine.name(), 'all four previews passed at five widths');
  } finally {await browser.close()}
}
