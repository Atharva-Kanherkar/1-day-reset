# 1-Day Reset

Dan Koe's [How to fix your entire life in 1 day](https://letters.thedankoe.com/p/how-to-fix-your-entire-life-in-1), run on you by your own AI.

You bookmarked it. You never did it. Tap your AI and it runs the whole thing on you, using what it already remembers about you.

**Site:** https://1-day-reset.vercel.app

![1-Day Reset](public/og.png)

## Three ways to run it

**1. Any chat AI.** Pick ChatGPT, Claude, Gemini, Grok, Perplexity, Copilot, Meta AI, DeepSeek, Le Chat, Qwen, Kimi or Poe on the site. Every tile copies the prompt; ChatGPT, Perplexity, Grok and Le Chat also open with it filled in.

**2. A coding agent, with receipts.** Copy the agent prompt into Claude Code, Codex, Cursor, Gemini CLI, OpenCode or Windsurf. It runs a read-only script first (repos you abandoned, the hours you commit, your top shell commands, how many bookmarks you hoard) and judges you with numbers.

**3. As a skill.**

```bash
npx skills add Atharva-Kanherkar/1-day-reset
```

or

```bash
curl -fsSL https://raw.githubusercontent.com/Atharva-Kanherkar/1-day-reset/main/install.sh | bash
```

Then start a new session and say "run the 1-day reset". Say "kind" if you want it gentle.

## What comes back

A full reset (what you say vs what you do, an anti-vision Tuesday in 2031, the vision, the lie you keep telling yourself, the game, tomorrow's first hour) and a card made to be screenshotted:

```
THE 1-DAY RESET · run by Claude Code on my own machine
receipts     38 repos · 29 untouched 90+ days · peak commit hour 2am
I say        I want to ship my own product
I do         start things, quit at the hard middle
2031         six more side projects, same job
the lie      "I'll launch when it's ready"
tomorrow     7:00, ship the ugliest version
1-day-reset.vercel.app
```

## Privacy

The site has no backend, no sign-in, no analytics and no cookies. It never sees your answers; it only opens your AI with a prompt. The receipts script ([skills/1-day-reset/scripts/receipts.sh](skills/1-day-reset/scripts/receipts.sh)) is read-only, makes no network calls, and prints counts, hours and repo names only. The card shows counts only.

## Develop

```bash
npm test                         # prompt, URL, skill-sync and receipts-script tests
node scripts/build-skill.mjs     # regenerate the skill from public/prompts.js
python3 -m http.server 8822 --directory public
```

`public/prompts.js` is the single source of truth. The skill is generated from it, and a test fails if they drift.

Unofficial. Not affiliated with Dan Koe. MIT licensed.
