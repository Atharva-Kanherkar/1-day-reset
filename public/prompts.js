// The prompts are the product. Shared by the page and the tests.
export const ESSAY = 'https://letters.thedankoe.com/p/how-to-fix-your-entire-life-in-1';
export const TITLE = 'How to fix your entire life in 1 day';
export const SITE = '1-day-reset.vercel.app';
export const REPO = 'https://github.com/Atharva-Kanherkar/1-day-reset';

export const TONE = {
  brutal: 'Be brutally honest. No flattery, no therapy voice, no generic advice, no "it\'s okay". If the truth is uncomfortable, say it plainly. Quote my own past words back to me wherever you can.',
  kind: 'Be honest but warm, like a friend who believes in me and will not lie to me. No generic advice. Quote my own past words back to me wherever you can.',
};

export const SECTIONS = `1. What I say I want vs what my behaviour shows I actually optimise for. If someone had filmed my last month, what would they conclude I want?
2. Anti-vision: an ordinary Tuesday in 2031 if nothing changes. Six specific, sensory lines.
3. Vision: the same Tuesday if I change. Six lines.
4. The lie: the one story I keep telling myself that keeps me stuck.
5. The game: one 1-year goal, one 1-month project, three daily levers, two rules I will not break.
6. Tomorrow: exactly what I do in the first hour.`;

export function chatPrompt({ tone = 'brutal', host }) {
  return `Run Dan Koe's "How to fix your entire life in 1 day" on me (${ESSAY}). I bookmarked it and never did it.

Use everything you already know about me from memory and our past chats. If you know too little, say so, then ask me 5 sharp questions one at a time before you start.

${TONE[tone]}

${SECTIONS}

Finish with this card in a code block, filled in, one line each, so I can screenshot it:

THE 1-DAY RESET · run on me by <your name>
you said     <something I actually said, quoted>
I say        <what I say I want>
I do         <what I actually optimise for>
2031         <one-line anti-vision>
the lie      <one line>
tomorrow     <first hour>
${host}`;
}

// Read-only. Prints counts, dates, hours and repo names for the agent; nothing is written.
export const RECEIPTS = String.raw`export LC_ALL=C
me=$(git config --global user.email 2>/dev/null)
now=$(date +%s)
repos=$(find "$HOME" -maxdepth 4 \( -path "$HOME/.*" -o -name node_modules -o -name Library -o -name vendor \) -prune -o -type d -name .git -print 2>/dev/null | head -300)
echo "## repos with my commits (name | commits | days active | days since last)"
total=0; idle=0; quick=0; all=""
while IFS= read -r g; do
  [ -n "$g" ] || continue
  r=$(dirname "$g")
  ts=$(git -C "$r" log --author="$me" --format=%at 2>/dev/null)
  [ -n "$ts" ] || continue
  n=$(printf '%s\n' "$ts" | wc -l | tr -d ' ')
  last=$(printf '%s\n' "$ts" | head -1); first=$(printf '%s\n' "$ts" | tail -1)
  span=$(( (last - first) / 86400 )); since=$(( (now - last) / 86400 ))
  total=$((total + 1)); all="$all
$ts"
  if [ "$since" -gt 90 ]; then idle=$((idle + 1)); fi
  if [ "$span" -lt 14 ] && [ "$since" -gt 30 ]; then quick=$((quick + 1)); fi
  echo "$(basename "$r") | $n | $span | $since"
done <<< "$repos"
echo "## totals: $total repos, $idle untouched 90+ days, $quick abandoned within 14 days"
if command -v perl >/dev/null; then
  echo "## my commit hours, last 12 months (count hour)"
  printf '%s\n' "$all" | awk -v c=$((now - 31536000)) 'c < $1' | perl -ne 'chomp; printf "%02d\n", (localtime $_)[2]' | sort | uniq -c
fi
for f in "$HOME/.zsh_history" "$HOME/.bash_history"; do
  [ -f "$f" ] || continue
  echo "## $(basename "$f"): $(wc -l < "$f" | tr -d ' ') lines; top commands (first word only)"
  sed -E 's/^: [0-9]+:[0-9]+;//' "$f" | awk '$1 !~ /=/ && $1 ~ /^[A-Za-z0-9._-]+$/ {print $1}' | sort | uniq -c | sort -rn | head -12
done
if [ -f "$HOME/.zsh_history" ] && command -v perl >/dev/null; then
  echo "## shell hours (count hour)"
  perl -ne 'printf "%02d\n", (localtime $1)[2] if /^: (\d+):/' "$HOME/.zsh_history" | sort | uniq -c
fi
echo "## browser bookmarks"
for f in "$HOME/Library/Application Support/Google/Chrome/Default/Bookmarks" "$HOME/Library/Application Support/BraveSoftware/Brave-Browser/Default/Bookmarks" "$HOME/Library/Application Support/Microsoft Edge/Default/Bookmarks" "$HOME/Library/Application Support/Arc/User Data/Default/Bookmarks" "$HOME/.config/google-chrome/Default/Bookmarks" "$HOME/.config/BraveSoftware/Brave-Browser/Default/Bookmarks"; do
  if [ -f "$f" ]; then echo "$(grep -c '"type": "url"' "$f") saved in $(echo "$f" | awk -F/ '{print $(NF-2)}')"; fi
done
exit 0`;

export const SCRIPT = `bash <<'EOF'\n${RECEIPTS}\nEOF`;

export const AGENT_RULES = 'read-only. Do not create, modify or delete anything, make no network calls, and never print secrets, tokens, emails or file contents.';

export const CARD_RULE = 'Finish with this card in a code block, filled in, one line each, at most 70 characters a line. Counts only: no repo names, paths, people or emails.';

export const agentCard = (host) => `THE 1-DAY RESET · run by <agent name> on my own machine
receipts     <N> repos · <M> untouched 90+ days · peak commit hour <H>
I say        <what I say I want>
I do         <what the receipts say I optimise for>
2031         <one-line anti-vision>
the lie      <one line>
tomorrow     <first hour>
${host}`;

export function agentPrompt({ tone = 'brutal', host }) {
  return `Run Dan Koe's "How to fix your entire life in 1 day" protocol on me (${ESSAY}), using evidence from this machine instead of my self-image.

Rules: ${AGENT_RULES} Ask me before running anything other than the script below.

Step 1. Run this read-only script once and read the output. It prints counts, dates, hours and repo names only:

\`\`\`bash
${SCRIPT}
\`\`\`

Step 2. Add what you already know about me from your memory and instruction files (CLAUDE.md, AGENTS.md, saved memories).

Step 3. ${TONE[tone]} Every claim must cite a receipt: a number from the output or something I wrote.

${SECTIONS}

${CARD_RULE}

${agentCard(host)}`;
}

export const chatgptUrl = (prompt) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
export const claudeUrl = (prompt) => `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
