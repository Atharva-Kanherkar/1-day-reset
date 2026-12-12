import { chromium } from 'playwright-core';
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const b = await chromium.launch({ executablePath: exe });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(process.argv[2], { waitUntil: 'networkidle' });
await p.evaluate(async () => {
  const { LOGOS } = await import('/logos.js');
  const ids = ['openai', 'claude', 'gemini', 'grok', 'perplexity', 'copilot', 'metaai', 'deepseek', 'claudecode', 'codex'];
  const rows = [['you said', '"i\'ll start once work calms down"'], ['I say', 'I want my own thing'], ['I do', 'optimise for never being judged'], ['2031', 'same desk, better excuses'], ['the lie', '"I\'m just not ready yet"'], ['tomorrow', '6:30, one page before X']];
  document.documentElement.style.colorScheme = 'light';
  document.body.innerHTML = `
  <div style="position:fixed;inset:0;background:#f6f6f3;overflow:hidden;font-family:system-ui,-apple-system,sans-serif;color:#111">
    <div style="position:absolute;left:64px;top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center;gap:26px">
      <div style="align-self:flex-start;font:500 17px system-ui;color:#444;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:999px;padding:8px 16px">You bookmarked it. Let your AI run it on you.</div>
      <div style="font:800 64px/1.02 system-ui;letter-spacing:-.045em"><span style="display:block;color:#8a8a86;font-size:40px;letter-spacing:-.035em;margin-bottom:6px">Dan Koe's</span>How to fix your<br>entire life in 1&nbsp;day</div>
      <div style="display:flex;gap:10px">${ids.map((id) => `<div style="width:48px;height:48px;border-radius:13px;background:#fff;border:1px solid rgba(0,0,0,.08);display:grid;place-items:center;color:#111"><div style="width:26px;height:26px">${LOGOS[id].replace('<svg', '<svg width="26" height="26"')}</div></div>`).join('')}</div>
    </div>
    <div style="position:absolute;right:44px;top:150px;width:460px;background:#111;border-radius:18px;box-shadow:0 40px 80px -30px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.1);overflow:hidden;transform:rotate(2deg)">
      <div style="display:flex;gap:7px;padding:13px 15px;border-bottom:1px solid rgba(255,255,255,.08)"><i style="width:11px;height:11px;border-radius:50%;background:#ff5f57"></i><i style="width:11px;height:11px;border-radius:50%;background:#febc2e"></i><i style="width:11px;height:11px;border-radius:50%;background:#28c840"></i></div>
      <div style="font:400 15px/1.8 ui-monospace,Menlo,monospace;color:#ecebe7;padding:16px 20px 22px">
        <div style="color:#f5b88a">THE 1-DAY RESET · run on me by ChatGPT</div>
        ${rows.map(([k, v]) => `<div style="display:grid;grid-template-columns:9.5ch 1fr;column-gap:1ch"><span style="color:#8fd9bd">${k}</span><span>${v}</span></div>`).join('')}
      </div>
    </div>
  </div>`;
  await new Promise((r) => setTimeout(r, 300));
});
await p.screenshot({ path: 'public/og.png' });
await b.close();
