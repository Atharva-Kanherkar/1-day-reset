// Render the same headline and sample as the page, sized for link previews.
const { chromium } = await import(process.env.PW || 'playwright-core');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}, colorScheme:'dark', reducedMotion:'reduce'});
  await page.goto(process.argv[2]);
  await page.waitForSelector('#shot blockquote');
  await page.evaluate(() => {
    document.body.replaceChildren(document.querySelector('.hero'));
    document.querySelector('.lede').remove();
    document.querySelector('.picker').remove();
  });
  await page.addStyleTag({content:`
    .hero{height:630px;padding:60px;grid-template-columns:1.1fr 1fr;gap:24px;align-items:center}
    h1{font-size:68px}
    h1 span{font-size:32px;margin-bottom:22px}
    .tabs{display:none}
    .sample{max-width:none;width:95%;transform:rotate(3deg)}
    .sample header{padding:6px 0 18px}
    .sample header span,#shot strong,.ticket-foot{font-size:15px}
    #shot p{font-size:20px}
    #shot blockquote{font-size:35px;margin:18px 0 26px}
    .hero>div:first-child:after{content:"Run it with your AI ↗";display:block;font:550 29px DMSans;margin-top:36px}
  `});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'public/og.png'});
} finally { await browser.close(); }
