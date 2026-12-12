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

async function copy(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* try selection */ }
  }
  if (legacyCopy(text)) return true;
  $('manualText').value = text;
  $('manual').showModal();
  $('manualText').focus();
  $('manualText').select();
  return false;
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
  a.innerHTML = `<span class="logo">${LOGOS[ai.logo]}</span>${ARROW}<span><span class="name">${ai.name}</span><span class="how">${ai.fill ? 'Auto-fill' : 'Paste in app'}</span></span>`;
  a.addEventListener('click', () => {
    const text = prompts().chat;
    copy(text).then((ok) => {
      if (!ok) return;
      if (ai.fill) toast(ai.logo, `Opening ${ai.name}. Prompt copied too, in case it's empty.`);
      else toast(ai.logo, `Copied. Paste it into ${ai.name}.`);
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
  b.innerHTML = `<span class="logo">${LOGOS[ag.logo]}</span>${COPY}<span><span class="name">${ag.name}</span><span class="how">Copy prompt</span></span>`;
  b.addEventListener('click', () => {
    copy(prompts().agent).then((ok) => ok && toast(ag.logo, `Copied. Paste it into ${ag.name}.`));
  });
  return b;
}

function refresh() {
  const p = prompts();
  document.querySelectorAll('#featured .tile, #chatGrid .tile').forEach((t) => {
    const ai = CHAT.find((x) => x.id === t.dataset.id);
    t.href = ai.url(p.chat);
  });
  $('pChat').textContent = p.chat;
  $('pAgent').textContent = p.agent;
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
}

const featured = new Set(['chatgpt', 'claude', 'gemini']);
for (const ai of CHAT) {
  const tile = chatTile(ai);
  if (featured.has(ai.id)) $('featured').insertBefore(tile, $('featured').lastElementChild);
  else $('chatGrid').append(tile);
}
$('agentGrid').append(...AGENTS.map(agentTile));
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { tone = b.dataset.tone; refresh(); showTab(activeTab); }));
const SKILL_CMD = `npx skills add ${REPO.replace('https://github.com/', '')}`;
$('skillAgents').innerHTML = ['claudecode', 'codex', 'cursor', 'opencode'].map((id) => `<i>${LOGOS[id]}</i>`).join('');
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.copy;
  const text = k === 'skill' ? SKILL_CMD : prompts()[k];
  copy(text).then((ok) => ok && toast('', k === 'skill' ? 'Copied. Paste it in your terminal.' : 'Copied.'));
}));
refresh();


// Illustrative excerpts only. Never read the visitor's AI response.
const tabs = [...document.querySelectorAll('.tabs button')];
const examples = {
  chat: {
    context: 'You said “I want to write a book.”',
    brutal: 'You’ve asked me for 14 writing routines. You’ve never sent me a paragraph.',
    kind: 'You’ve explored 14 ways to write. Let’s try one messy paragraph together.',
    action: 'Write 100 words before breakfast.'
  },
  agent: {
    context: 'Git receipts · 29 of 38 repos idle for 90 days.',
    brutal: 'You keep starting new projects to avoid showing anyone the last one.',
    kind: 'You’re good at starting. Give one project a chance to meet its first user.',
    action: 'Send a working demo to a friend.'
  }
};
let activeTab = 'chat';
function showTab(which) {
  activeTab = which;
  for (const tab of tabs) {
    const active = tab.dataset.tab === which;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active) $('shot').setAttribute('aria-labelledby', tab.id);
  }
  const example = examples[which];
  $('shot').innerHTML = `<p>${example.context}</p>
    <blockquote>“${example[tone]}”</blockquote>
    <p><strong>Tomorrow</strong> ${example.action}</p>`;
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showTab(tab.dataset.tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1-index];
    next.click();
    next.focus();
  });
});
showTab('chat');

$('review').addEventListener('click', () => { $('peek').open = true; });

$('share').addEventListener('click', async () => {
  const url = new URL('/', location.origin).href;
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  if (await copy(url)) toast('', 'Link copied.');
});
