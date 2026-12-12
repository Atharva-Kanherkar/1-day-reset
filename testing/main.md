# 1-Day Reset (main) - Test Contract

One static page that turns the "paste Dan Koe's 1-day reset into your AI" trend
into one tap. No backend, no sign-in, nothing stored, zero cost per visitor.

## Functional Behavior

### v3.1 (user: remove the pills and the icon)

- No pills or tags anywhere: no hero pill above the h1, no RECEIPTS or
  OPEN SOURCE tags, no bookmark icon. The brand is the text "1-Day Reset"
  only. The OG image has no pill either.

### v3 (name, Dan Koe's title as the headline, open-source repo + skill, Vercel)

- Name: **1-Day Reset**. Repo `github.com/Atharva-Kanherkar/1-day-reset`
  (public, MIT). Hosted on Vercel at `https://1-day-reset.vercel.app`
  (static, output directory `public/`); Cloudflare is no longer the host.
- Headline banks on Dan Koe: h1 is his exact title, "Dan Koe's / How to fix
  your entire life in 1 day". "You bookmarked it" moves to the lede.
  `<title>` and the OG image carry the same title.
- Header: name + GitHub link to the repo + "Read the essay".
- New "Install it as a skill" section: copy button for
  `npx skills add Atharva-Kanherkar/1-day-reset` (copies exactly that),
  works for Claude Code, Codex, Cursor, OpenCode and other agents, plus a
  "View on GitHub" link to the repo.
- Footer: "Unofficial. Not affiliated with Dan Koe." and the repo link.
- Skill at `skills/1-day-reset/`: `SKILL.md` (frontmatter `name: 1-day-reset`,
  description under 1024 chars naming the trigger phrases) and
  `scripts/receipts.sh`. Both are GENERATED from `public/prompts.js` by
  `scripts/build-skill.mjs`, so the page and the skill never drift.
  `SKILL.md` has the same rules, sections, tones (brutal default, kind on
  request) and card as the agent prompt, points at `scripts/receipts.sh`
  instead of inlining it, and falls back to memory + 5 questions when the
  agent cannot run shell commands. Card's last line is the site host.
- Repo also ships `install.sh` (claude/codex/cursor/opencode skill dirs,
  `--agent`, `--dir`), README and LICENSE.

### v2 (redesign after user feedback: not responsive enough, too few AIs, UI not good)

- New light UI with automatic dark mode (prefers-color-scheme). Clean
  share-sheet layout: header, centered hero, honesty toggle, a grid of AI
  tiles with their real logos (lobe-icons 1.107.0, MIT), an agents grid, an
  example result with Chat / Agent tabs, the exact prompt, credit.
- Chat AIs (12): ChatGPT, Claude, Gemini, Grok, Perplexity, Copilot, Meta AI,
  DeepSeek, Le Chat, Qwen, Kimi, Poe. 6 columns on desktop (two even rows). Every tap copies the chat prompt AND opens the AI.
  Tiles say "auto-fills" only where a logged-out probe showed the `?q=`
  prefill working (ChatGPT, Perplexity, Grok, Le Chat) plus Claude (`?q=`,
  unverifiable behind a bot wall); all others say "copy & paste" and open
  the plain site.
- Agents (6): Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf.
  Tap copies the agent prompt; nothing opens.
- Responsive with no horizontal overflow at 320, 360, 375, 390, 412, 430,
  768, 1024, 1280, 1440, 1920 wide, 667x375 and 844x390 landscape, light and
  dark, in Chromium AND WebKit (Safari engine). Every tile's logo renders
  with a non-zero box.

### v1

- Hero: "You bookmarked it. You never read it. Let your AI run it on you."
- Honesty toggle: `Brutal` (default) | `Kind`. Changes the prompt tone only.
- **Open in ChatGPT:** link to `https://chatgpt.com/?q=<chat prompt>` (verified:
  logged-out ChatGPT fills and sends it). Also copies the prompt.
- **Open in Claude:** link to `https://claude.ai/new?q=<chat prompt>`, and copies
  the prompt to the clipboard as a fallback (prefill unverified: bot wall).
- **Copy for your agent:** copies the agent prompt for Claude Code, Codex,
  Cursor or OpenCode. It embeds a read-only bash script that prints receipts:
  repos with my commits, how many idle 90+ days, how many abandoned within 14
  days, commit-hour histogram for the last year, shell
  history size, top first-words, shell hour histogram, browser bookmark counts.
- **Copy for any other AI:** copies the chat prompt.
- Both prompts: link to the essay, use what the AI already knows about me,
  sections (what I say vs what I do, anti-vision Tuesday 2031, vision, the lie,
  1-year goal / 1-month project / daily levers / rules, tomorrow's first hour),
  and end with a screenshot card in a code block whose last line is the site
  host. Agent card uses counts only: no repo names, paths or emails.
- Sample output card on the page (fictional), typed out on load.
- "See the exact prompt" reveals the current prompt text.
- Credit and link to Dan Koe's essay. No analytics, no cookies.

## Unit Tests (`node --test`)

- `skill.sync` - committed `SKILL.md` and `receipts.sh` equal a fresh build
  from `prompts.js`; `receipts.sh` equals the script inside the agent prompt.
- `skill.frontmatter` - name matches the folder, lowercase/hyphens, description
  under 1024 chars, body references `scripts/receipts.sh`, contains the card
  with the site host.
- `prompts.chat` - contains essay link, card, host; brutal and kind differ.
- `prompts.urls` - ChatGPT/Claude URLs decode back to the exact prompt;
  encoded length under 6,000.
- `prompts.agent` - contains the script, the read-only rules, the card with
  host, and forbids names/paths in the card.
- `prompts.script.readonly` - script has no `rm`, `mv`, `cp`, `>`/`>>` file
  redirection (besides `2>/dev/null`), `curl`, `wget`, `git push|commit|
  checkout|reset|config <set>`, `sudo`.

## Integration Tests

- Run the script under bash with a scratch `HOME` holding fixture repos (one
  active with 2am commits, one abandoned after 3 days, one with someone
  else's commits only, one under node_modules) and a zsh history containing
  `TOKEN=supersecret curl ...`:
  - totals line is right (2 repos with my commits, 1 abandoned in 14 days)
  - finishes in under 20 s on a real 146-repo machine (TODO counting was
    dropped: git grep alone cost ~40 s there)
  - hour histogram includes 02
  - output never contains `supersecret`, `TOKEN=` or the fixture email
  - the scratch HOME file tree is byte-identical before and after.

## Smoke Tests (live)

- v3: on `https://1-day-reset.vercel.app`: `/`, `/ais.js`, `/logos.js`,
  `/og.png` 200; `/package.json`, `/skills/1-day-reset/SKILL.md`, `/test/...`,
  `/testing/main.md` 404. Matrix rerun live: 0 failures, plus the skill copy
  button and repo link checks.
- v3: `npx skills add Atharva-Kanherkar/1-day-reset` into a scratch HOME
  installs `SKILL.md` and `scripts/receipts.sh`.
- `GET /` 200 with the headline; `/prompts.js`, `/og.png` 200.
- `/wrangler.jsonc`, `/package.json`, `/test/prompts.test.mjs` 404.

## E2E Tests (Playwright, Chromium and WebKit)

- v2: every chat tile has the right href (prefill URL or plain site), a
  click copies the chat prompt (clipboard read) and shows a toast; every
  agent tile copies the agent prompt; the matrix above has no overflow, no
  console errors and visible logos.

- ChatGPT button href decodes to the brutal chat prompt; toggling Kind
  updates it.
- Agent button copies a prompt that contains the script (clipboard read).
- No horizontal overflow and no console errors at 320, 390, 844x390, 768,
  1440 wide.

## Manual

- Paste the agent prompt into a real agent and screenshot the card.
