import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readdirSync, statSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chatPrompt, agentPrompt, SCRIPT, ESSAY, chatgptUrl, claudeUrl } from '../public/prompts.js';

const host = 'feedit.test';

test('prompts.chat: link, card, host; tones differ', () => {
  const b = chatPrompt({ tone: 'brutal', host });
  const k = chatPrompt({ tone: 'kind', host });
  for (const p of [b, k]) {
    assert.ok(p.includes(ESSAY));
    assert.ok(p.includes('THE 1-DAY RESET'));
    assert.ok(p.trimEnd().endsWith(host));
    assert.ok(p.includes('everything you already know about me'));
  }
  assert.match(b, /brutally honest/);
  assert.match(k, /honest but warm/);
  assert.notEqual(b, k);
});

test('prompts.urls: decode to the exact prompt, under 6000 chars', () => {
  const p = chatPrompt({ tone: 'brutal', host });
  for (const [u, base] of [[chatgptUrl(p), 'https://chatgpt.com/?q='], [claudeUrl(p), 'https://claude.ai/new?q=']]) {
    assert.ok(u.startsWith(base));
    assert.equal(decodeURIComponent(u.slice(base.length)), p);
    assert.ok(u.length < 6000, String(u.length));
  }
});

test('prompts.agent: script, read-only rules, counts-only card', () => {
  const p = agentPrompt({ tone: 'brutal', host });
  assert.ok(p.includes(SCRIPT));
  assert.match(p, /read-only/);
  assert.match(p, /no network calls/);
  assert.match(p, /no repo names, paths, people or emails/);
  assert.ok(p.trimEnd().endsWith(host));
  assert.ok(!p.includes('${'), 'no leaked template syntax');
});

test('prompts.script.readonly: no writes, deletes, network or privilege', () => {
  const body = SCRIPT.replace(/2?>\/dev\/null/g, '').replace(/<<'EOF'/, '').replace(/<<< "\$repos"/g, '');
  for (const bad of [/\brm\b/, /\bmv\b/, /\bcp\b/, /[^<2]>{1,2}\s*[\w"$~/]/, /\bcurl\b/, /\bwget\b/, /\bsudo\b/, /git[^\n|]*\b(push|commit|checkout|reset|add|stash|config\s+(?!--global user\.email))/, /\btee\b/, /\bdd\b/, /\bchmod\b/]) {
    assert.ok(!bad.test(body), `script matches ${bad}`);
  }
});

function tree(dir) {
  const h = createHash('sha256');
  const walk = (d) => {
    for (const n of readdirSync(d).sort()) {
      const p = join(d, n);
      const s = statSync(p);
      h.update(p + ':' + s.size + ':' + s.mtimeMs + '\n');
      if (s.isDirectory()) walk(p); else h.update(readFileSync(p));
    }
  };
  walk(dir);
  return h.digest('hex');
}

test('script integration: right totals, no secrets, HOME untouched', () => {
  const home = mkdtempSync(join(tmpdir(), 'feedit-home-'));
  const env = { PATH: process.env.PATH, HOME: home, TZ: 'UTC', GIT_CONFIG_NOSYSTEM: '1' };
  const git = (cwd, args, extra = {}) => execFileSync('git', args, { cwd, env: { ...env, ...extra }, stdio: 'pipe' });
  writeFileSync(join(home, '.gitconfig'), '[user]\n\temail = me@fixture.test\n\tname = Me\n');
  const day = 86400;
  const now = Math.floor(Date.now() / 1000);
  const mk = (name, commits, email = 'me@fixture.test') => {
    const d = join(home, ...name.split('/'));
    mkdirSync(d, { recursive: true });
    git(d, ['init', '-q']);
    commits.forEach((t, i) => {
      writeFileSync(join(d, 'f.txt'), `// TODO thing ${i}\n`);
      git(d, ['add', '.']);
      const date = `@${t} +0000`;
      git(d, ['-c', `user.email=${email}`, '-c', 'user.name=X', 'commit', '-qm', `c${i}`],
        { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date, GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_EMAIL: email });
    });
  };
  const at2am = (daysAgo) => Math.floor((now - daysAgo * day) / day) * day + 2 * 3600;
  mk('code/active', [at2am(40), at2am(20), at2am(2)]);
  mk('code/abandoned', [at2am(400), at2am(398)]);
  mk('code/theirs', [at2am(10)], 'someone@else.test');
  mk('code/app/node_modules/dep', [at2am(5)]);
  writeFileSync(join(home, '.zsh_history'), `: ${now - 3600}:0;git status\n: ${now - 3000}:0;TOKEN=supersecret curl https://x.test\n: ${now}:0;npm run dev\n`);
  const before = tree(home);
  const out = execFileSync('bash', ['-c', SCRIPT], { env, encoding: 'utf8' });
  const after = tree(home);
  assert.equal(after, before, 'HOME changed');
  assert.match(out, /## totals: 2 repos, 1 untouched 90\+ days, 1 abandoned within 14 days$/m);
  assert.match(out, /^\s+\d+ 02$/m);
  assert.ok(!out.includes('supersecret') && !out.includes('TOKEN=') && !out.includes('fixture.test'), out);
  assert.match(out, /active \| 3 \|/);
  assert.ok(!/\bdep \|/.test(out) && !/\btheirs \|/.test(out), out);
});

test('skill.sync', async () => {
  const { readFileSync } = await import('node:fs');
  const { buildSkill, SKILL_DIR } = await import('../scripts/build-skill.mjs');
  const { RECEIPTS, SCRIPT } = await import('../public/prompts.js');
  const { skill, receipts } = buildSkill();
  assert.equal(readFileSync(SKILL_DIR + 'SKILL.md', 'utf8'), skill, 'SKILL.md is stale: run node scripts/build-skill.mjs');
  assert.equal(readFileSync(SKILL_DIR + 'scripts/receipts.sh', 'utf8'), receipts, 'receipts.sh is stale');
  assert.ok(receipts.includes(RECEIPTS) && SCRIPT.includes(RECEIPTS));
});

test('skill.frontmatter', async () => {
  const { buildSkill } = await import('../scripts/build-skill.mjs');
  const { skill } = buildSkill();
  const m = skill.match(/^---\nname: (.+)\ndescription: (.+)\n---\n/);
  assert.ok(m, 'frontmatter');
  assert.equal(m[1], '1-day-reset');
  assert.match(m[1], /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(m[2].length < 1024, String(m[2].length));
  assert.match(skill, /scripts\/receipts\.sh/);
  assert.match(skill, /THE 1-DAY RESET[\s\S]*\n1-day-reset\.vercel\.app\n```/);
  assert.match(skill, /Read-only\./);
});
