import { chromium } from 'playwright-core';
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const b = await chromium.launch({ executablePath: exe });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(process.argv[2], { waitUntil: 'networkidle' });
await p.evaluate(async () => {
  await document.fonts.ready;
  const rows = [['receipts', '38 repos · 29 untouched 90+ days · 2am'], ['I say', 'I want to ship my own product'], ['I do', 'start things, quit at the hard middle'], ['2031', 'six more side projects, same job'], ['the lie', '"I\'ll launch when it\'s ready"'], ['tomorrow', '7:00, ship the ugliest version']];
  document.body.innerHTML = `
  <div style="position:fixed;inset:0;background:#060606;overflow:hidden">
    <div style="position:absolute;inset:0;background:radial-gradient(45% 55% at 78% 55%,rgba(90,140,120,.2),transparent 70%),radial-gradient(35% 40% at 15% 10%,rgba(190,120,80,.12),transparent 70%)"></div>
    <div style="position:absolute;left:64px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center;gap:24px">
      <div style="font:500 14px system-ui;letter-spacing:.22em;color:rgba(244,242,238,.5)">DAN KOE'S 1-DAY RESET</div>
      <div style="font-family:'Instrument Serif',serif;font-size:70px;line-height:.98;color:#f4f2ee">You bookmarked it.<br>You never read it.<br><i style="color:rgba(244,242,238,.55)">Let your AI run it on&nbsp;you.</i></div>
      <div style="font:500 19px system-ui;color:rgba(244,242,238,.45)">ChatGPT · Claude · Claude Code · Codex</div>
    </div>
    <div style="position:absolute;right:56px;top:150px;width:500px;background:#0b0c0c;border-radius:16px;box-shadow:0 0 0 1px rgba(255,255,255,.09),0 40px 100px -20px rgba(0,0,0,.9),0 30px 90px -30px rgba(90,160,130,.45);overflow:hidden;transform:rotate(-2deg)">
      <div style="display:flex;gap:7px;padding:13px 15px;border-bottom:1px solid rgba(255,255,255,.06)"><i style="width:11px;height:11px;border-radius:50%;background:#ff5f57"></i><i style="width:11px;height:11px;border-radius:50%;background:#febc2e"></i><i style="width:11px;height:11px;border-radius:50%;background:#28c840"></i></div>
      <div style="font:400 14.5px/1.75 ui-monospace,Menlo,monospace;color:#e8e6e1;padding:16px 18px 20px">
        <div style="color:#ffc8a0">THE 1-DAY RESET · run by Claude Code</div>
        ${rows.map(([k, v]) => `<div style="display:grid;grid-template-columns:9.5ch 1fr;column-gap:1ch"><span style="color:#9fe0c8">${k}</span><span>${v}</span></div>`).join('')}
      </div>
    </div>
  </div>`;
  await new Promise((r) => setTimeout(r, 300));
});
await p.screenshot({ path: 'public/og.png' });
await b.close();
