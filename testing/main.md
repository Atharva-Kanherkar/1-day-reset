# feedit (main) - Test Contract

One static page that turns the "paste Dan Koe's 1-day reset into your AI" trend
into one tap. No backend, no sign-in, nothing stored, zero cost per visitor.

## Functional Behavior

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
