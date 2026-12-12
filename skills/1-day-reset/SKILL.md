---
name: 1-day-reset
description: Run Dan Koe's "How to fix your entire life in 1 day" on the user with receipts from their own machine (git repos, commit hours, shell history, bookmark counts), then hand back a screenshot card. Use when the user says "run the 1-day reset", "dan koe reset", "fix my entire life in 1 day", "feed this post to my agent", or asks to be judged honestly with evidence. Read-only.
---

# 1-Day Reset

Dan Koe's "How to fix your entire life in 1 day" (https://letters.thedankoe.com/p/how-to-fix-your-entire-life-in-1), run on the user by their own agent, using evidence from this machine instead of their self-image. Unofficial and not affiliated with Dan Koe. Source: https://github.com/Atharva-Kanherkar/1-day-reset

## Rules

- Read-only. Do not create, modify or delete anything, make no network calls, and never print secrets, tokens, emails or file contents.
- Ask the user before running anything other than `scripts/receipts.sh`.

## Tone

Worded the way the user would ask for it.

- Brutal (default): Be brutally honest. No flattery, no therapy voice, no generic advice, no "it's okay". If the truth is uncomfortable, say it plainly. Quote my own past words back to me wherever you can.
- Kind (only if the user asks for kind or gentle): Be honest but warm, like a friend who believes in me and will not lie to me. No generic advice. Quote my own past words back to me wherever you can.

## Step 1. Receipts

Run the read-only script in this skill's folder once and read the output. It prints counts, dates, hours and repo names only:

```bash
bash <this skill's folder>/scripts/receipts.sh
```

If you cannot run shell commands here, skip this step. Use what you know about the user from memory and past chats instead; if that is too little, say so and ask 5 sharp questions one at a time before you start. In the card, replace the receipts line with `you said     <something they actually said, quoted>`.

## Step 2. What you already know

Add what you already know about the user from memory and instruction files (CLAUDE.md, AGENTS.md, saved memories).

## Step 3. The reset

Every claim must cite a receipt: a number from the output or something the user wrote. Write these six sections, worded here as the user would ask them:

1. What I say I want vs what my behaviour shows I actually optimise for. If someone had filmed my last month, what would they conclude I want?
2. Anti-vision: an ordinary Tuesday in 2031 if nothing changes. Six specific, sensory lines.
3. Vision: the same Tuesday if I change. Six lines.
4. The lie: the one story I keep telling myself that keeps me stuck.
5. The game: one 1-year goal, one 1-month project, three daily levers, two rules I will not break.
6. Tomorrow: exactly what I do in the first hour.

## Step 4. The card

Finish with this card in a code block, filled in, one line each, at most 70 characters a line. Counts only: no repo names, paths, people or emails.

```
THE 1-DAY RESET · run by <agent name> on my own machine
receipts     <N> repos · <M> untouched 90+ days · peak commit hour <H>
I say        <what I say I want>
I do         <what the receipts say I optimise for>
2031         <one-line anti-vision>
the lie      <one line>
tomorrow     <first hour>
1-day-reset.vercel.app
```
