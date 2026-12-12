// Generates skills/1-day-reset from public/prompts.js so the page and the skill never drift.
import { writeFileSync, mkdirSync, chmodSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ESSAY, TITLE, SITE, REPO, TONE, SECTIONS, RECEIPTS, AGENT_RULES, CARD_RULE, agentCard } from '../public/prompts.js';

export const SKILL_DIR = fileURLToPath(new URL('../skills/1-day-reset/', import.meta.url));

export function buildSkill() {
  const skill = `---
name: 1-day-reset
description: Run Dan Koe's "${TITLE}" on the user with receipts from their own machine (git repos, commit hours, shell history, bookmark counts), then hand back a screenshot card. Use when the user says "run the 1-day reset", "dan koe reset", "fix my entire life in 1 day", "feed this post to my agent", or asks to be judged honestly with evidence. Read-only.
---

# 1-Day Reset

Dan Koe's "${TITLE}" (${ESSAY}), run on the user by their own agent, using evidence from this machine instead of their self-image. Unofficial and not affiliated with Dan Koe. Source: ${REPO}

## Rules

- ${AGENT_RULES[0].toUpperCase()}${AGENT_RULES.slice(1)}
- Ask the user before running anything other than \`scripts/receipts.sh\`.

## Tone

Worded the way the user would ask for it.

- Brutal (default): ${TONE.brutal}
- Kind (only if the user asks for kind or gentle): ${TONE.kind}

## Step 1. Receipts

Run the read-only script in this skill's folder once and read the output. It prints counts, dates, hours and repo names only:

\`\`\`bash
bash <this skill's folder>/scripts/receipts.sh
\`\`\`

If you cannot run shell commands here, skip this step. Use what you know about the user from memory and past chats instead; if that is too little, say so and ask 5 sharp questions one at a time before you start. In the card, replace the receipts line with \`you said     <something they actually said, quoted>\`.

## Step 2. What you already know

Add what you already know about the user from memory and instruction files (CLAUDE.md, AGENTS.md, saved memories).

## Step 3. The reset

Every claim must cite a receipt: a number from the output or something the user wrote. Write these six sections, worded here as the user would ask them:

${SECTIONS}

## Step 4. The card

${CARD_RULE}

\`\`\`
${agentCard(SITE)}
\`\`\`
`;
  const receipts = `#!/usr/bin/env bash
# 1-Day Reset receipts. Read-only: prints counts, dates, hours and repo names; writes nothing.
# Generated from public/prompts.js by scripts/build-skill.mjs. Do not edit by hand.
${RECEIPTS}
`;
  return { skill, receipts };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { skill, receipts } = buildSkill();
  mkdirSync(SKILL_DIR + 'scripts', { recursive: true });
  writeFileSync(SKILL_DIR + 'SKILL.md', skill);
  writeFileSync(SKILL_DIR + 'scripts/receipts.sh', receipts);
  chmodSync(SKILL_DIR + 'scripts/receipts.sh', 0o755);
  console.log('wrote', SKILL_DIR);
}
