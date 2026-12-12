import assert from 'node:assert/strict';
const {chromium, webkit} = await import(process.env.PW || 'playwright-core');
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({viewport:{width:320,height:640}});
    await page.goto(new URL('/?private=true#secret',process.argv[2]).href);
    await page.waitForSelector('.tile');
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', {configurable:true,value:async data => {window.payload = data}});
      Object.defineProperty(navigator, 'clipboard', {value:{writeText:async text => {window.copied = text}}});
    });
    const root = new URL('/',process.argv[2]).href;
    await page.click('#share');
    assert.equal(await page.evaluate(()=>window.payload.url),root);
    await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:undefined}));
    await page.click('#share');
    assert.equal(await page.evaluate(()=>window.copied),root);
    await page.evaluate(()=>{
      navigator.clipboard.writeText = async () => {throw Error('denied')};
      document.execCommand = () => false;
    });
    await page.click('[data-id="codex"]');
    await page.waitForSelector('dialog[open]');
    assert.equal(await page.inputValue('#manualText'),await page.textContent('#pAgent'));
    await page.keyboard.press('Escape');
    await page.focus('#tabChat');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.getAttribute('#tabAgent','aria-selected'),'true');
    await page.click('#review');
    assert.ok(await page.isVisible('#pAgent'));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
    console.log(engine.name(), 'passed');
  } finally { await browser.close(); }
}
