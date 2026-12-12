// Render the same headline and sample as the page, sized for link previews.
const { chromium } = await import(process.env.PW || 'playwright-core');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}, colorScheme:'light'});
  await page.goto(process.argv[2]);
  await page.waitForSelector('#shot blockquote');
  await page.evaluate(() => {
    document.body.replaceChildren(document.querySelector('.hero'));
    document.querySelector('.lede').remove();
  });
  await page.addStyleTag({content:`
    .hero{height:630px;padding:54px;grid-template-columns:1.1fr 1fr;gap:32px}
    h1{font-size:66px}
    h1 span{font-size:34px;margin-bottom:24px}
    .tabs,#shot p:last-child{display:none}
    .sample header{font-size:22px;padding-bottom:18px}
    #shot p{font-size:23px}
    #shot blockquote{font-size:35px;margin:24px 0 0}
    .hero>div:after{content:"Run it with your AI ↗";display:block;font:550 29px DMSans;margin-top:36px}
  `});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'public/og.png'});
} finally { await browser.close(); }
