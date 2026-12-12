import { chatPrompt, agentPrompt, REPO } from './prompts.js';
import { CHAT, AGENTS } from './ais.js';
import { LOGOS } from './logos.js';

const $ = (id) => document.getElementById(id);
const host = location.host;
let tone = 'brutal';

const ARROW = '<svg class="go" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const COPY = '<svg class="go" viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

const prompts = () => ({ chat: chatPrompt({ tone, host }), agent: agentPrompt({ tone, host }) });

// ---------- clipboard: start the write inside the tap, fall back for in-app browsers ----------
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

function copy(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

let toastTimer;
function toast(logo, text) {
  $('toastLogo').innerHTML = LOGOS[logo] || '';
  $('toastText').textContent = text;
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), 3400);
}

// ---------- tiles ----------
function chatTile(ai) {
  const a = document.createElement('a');
  a.className = 'tile';
  a.dataset.id = ai.id;
  a.target = '_blank';
  a.rel = 'noopener';
  a.setAttribute('aria-label', `${ai.name}: ${ai.fill ? 'opens with the prompt filled in' : 'copies the prompt and opens it'}`);
  a.innerHTML = `<span class="logo">${LOGOS[ai.logo]}</span>${ARROW}<span><span class="name">${ai.name}</span><span class="how"><i class="dot${ai.fill ? ' on' : ''}"></i>${ai.fill ? 'auto-fills' : 'copy &amp; paste'}</span></span>`;
  a.addEventListener('click', () => {
    const text = prompts().chat;
    copy(text).then((ok) => {
      if (ai.fill) toast(ai.logo, `Opening ${ai.name}. Prompt copied too, in case it's empty.`);
      else toast(ai.logo, ok ? `Copied. Paste it into ${ai.name}.` : `Couldn't copy. Use "See the exact prompts" below.`);
    });
  });
  return a;
}

function agentTile(ag) {
  const b = document.createElement('button');
  b.className = 'tile';
  b.type = 'button';
  b.dataset.id = ag.id;
  b.setAttribute('aria-label', `${ag.name}: copy the agent prompt`);
  b.innerHTML = `<span class="logo">${LOGOS[ag.logo]}</span>${COPY}<span><span class="name">${ag.name}</span><span class="how">copy prompt</span></span>`;
  b.addEventListener('click', () => {
    copy(prompts().agent).then((ok) => toast(ag.logo, ok ? `Copied. Paste it into ${ag.name}.` : `Couldn't copy. Use "See the exact prompts" below.`));
  });
  return b;
}

function refresh() {
  const p = prompts();
  document.querySelectorAll('#chatGrid .tile').forEach((t) => {
    const ai = CHAT.find((x) => x.id === t.dataset.id);
    t.href = ai.url(p.chat);
  });
  $('pChat').textContent = p.chat;
  $('pAgent').textContent = p.agent;
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
}

$('chatGrid').append(...CHAT.map(chatTile));
$('agentGrid').append(...AGENTS.map(agentTile));
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { tone = b.dataset.tone; refresh(); }));
const SKILL_CMD = `npx skills add ${REPO.replace('https://github.com/', '')}`;
$('skillAgents').innerHTML = ['claudecode', 'codex', 'cursor', 'opencode'].map((id) => `<i>${LOGOS[id]}</i>`).join('');
document.querySelectorAll('.copybtn').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.copy;
  const text = k === 'skill' ? SKILL_CMD : prompts()[k];
  copy(text).then((ok) => toast(k === 'chat' ? 'openai' : 'claudecode', ok ? (k === 'skill' ? 'Copied. Paste it in your terminal.' : 'Copied.') : 'Copy failed.'));
}));
refresh();

// ---------- example (fictional) ----------
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const kv = (rows) => rows.map(([k, v]) => `<div class="kv"><span class="k">${esc(k)}</span><span>${esc(v)}</span></div>`).join('');

const CHAT_CARD = `<div class="card"><div class="t">THE 1-DAY RESET · run on me by ChatGPT</div>${kv([
  ['you said', '"i\'ll start once work calms down" (March)'],
  ['I say', 'I want my own thing'],
  ['I do', 'optimise for never being judged'],
  ['2031', 'same desk, better excuses, 400 more saved posts'],
  ['the lie', '"I\'m just not ready yet"'],
  ['tomorrow', '6:30, write one page before opening X'],
])}<div class="d">${esc(host)}</div></div>`;

const AGENT_CARD = `<div class="term"><div class="bar"><i></i><i></i><i></i><span>claude</span></div><div class="card"><div class="d">&gt; ran the receipts script · 146 repos · 18s</div><br><div class="t">THE 1-DAY RESET · run by Claude Code on my own machine</div>${kv([
  ['receipts', '38 repos · 29 untouched 90+ days · peak commit hour 2am'],
  ['I say', 'I want to ship my own product'],
  ['I do', 'start things, polish the setup, quit at the hard middle'],
  ['2031', 'six more side projects, same job, still pushing at 2am'],
  ['the lie', '"I\'ll launch when it\'s ready"'],
  ['tomorrow', '7:00, ship the ugliest working version of one repo'],
])}<div class="d">${esc(host)}</div></div></div>`;

function showTab(which) {
  document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === which)));
  $('shot').innerHTML = which === 'chat'
    ? `<div class="bubble">Run Dan Koe's "How to fix your entire life in 1 day" on me. I bookmarked it and never did it…</div><div class="reply"><span class="logo">${LOGOS.openai}</span><div class="body"><span>You asked for honest, so here it is. Going by our chats since March…</span>${CHAT_CARD}</div></div>`
    : AGENT_CARD;
}
$('tabChat').innerHTML = `${LOGOS.openai}Chat`;
$('tabAgent').innerHTML = `${LOGOS.claudecode}Agent`;
document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
showTab('chat');
