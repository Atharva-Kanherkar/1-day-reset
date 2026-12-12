import { chatPrompt, agentPrompt, chatgptUrl, claudeUrl } from './prompts.js';

const $ = (id) => document.getElementById(id);
const host = location.host;
let tone = 'brutal';

function refresh() {
  const p = chatPrompt({ tone, host });
  $('gpt').href = chatgptUrl(p);
  $('claude').href = claudeUrl(p);
  $('prompt').textContent = p;
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
}

let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { tone = b.dataset.tone; refresh(); }));
$('gpt').addEventListener('click', () => { copy(chatPrompt({ tone, host })); });
$('claude').addEventListener('click', () => {
  copy(chatPrompt({ tone, host }));
  toast('Opening Claude. Prompt copied too, paste it if the box is empty.');
});
$('agent').addEventListener('click', async () => {
  const ok = await copy(agentPrompt({ tone, host }));
  toast(ok ? 'Copied. Paste it into Claude Code, Codex or Cursor.' : 'Copy failed. Open "see the exact prompt".');
});
$('other').addEventListener('click', async () => {
  const ok = await copy(chatPrompt({ tone, host }));
  toast(ok ? 'Copied. Paste it into Gemini, Grok, anything with memory.' : 'Copy failed.');
});
refresh();

// Example output, typed out. Fictional numbers.
const SAMPLE = [
  ['dim', '> run the 1-day reset on me'],
  ['dim', '  ran the receipts script · 146 repos scanned · 18s'],
  ['', ''],
  ['hi', 'THE 1-DAY RESET · run by Claude Code on my own machine'],
  ['key', 'receipts     ', '38 repos · 29 untouched 90+ days · peak commit hour 2am'],
  ['key', 'I say        ', 'I want to ship my own product'],
  ['key', 'I do         ', 'start things, polish the setup, quit at the hard middle'],
  ['key', '2031         ', 'six more side projects, same job, still pushing at 2am'],
  ['key', 'the lie      ', '"I\'ll launch when it\'s ready"'],
  ['key', 'tomorrow     ', '7:00, ship the ugliest working version of one repo'],
  ['dim', host],
];

function esc(s) {
  return s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
}

function lineHtml([cls, a, b], upto) {
  const full = a + (b || '');
  const n = upto === undefined ? full.length : upto;
  if (cls === 'key') {
    const k = a.trimEnd();
    const shown = full.slice(0, n);
    return `<div class="ln kv"><span class="key">${esc(shown.slice(0, k.length))}</span><span>${esc(shown.slice(a.length))}</span></div>`;
  }
  return `<div class="ln"><span class="${cls}">${esc(full.slice(0, n))}</span></div>`;
}

function render(done, current, upto) {
  const parts = done.map((l) => lineHtml(l));
  if (current) parts.push(lineHtml(current, upto));
  $('out').innerHTML = parts.join('');
  const last = $('out').lastElementChild;
  if (last) (last.lastElementChild || last).insertAdjacentHTML('beforeend', '<span class="cur"></span>');
}

async function typeOut() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { render(SAMPLE); return; }
  const done = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(500);
  for (const line of SAMPLE) {
    const full = line[1] + (line[2] || '');
    const speed = line[0] === 'dim' && done.length < 2 ? 22 : 9;
    for (let i = 1; i <= full.length; i += 2) { render(done, line, i); await wait(speed); }
    done.push(line);
    render(done);
    await wait(done.length === 1 ? 500 : done.length === 2 ? 700 : 90);
  }
}
typeOut();
