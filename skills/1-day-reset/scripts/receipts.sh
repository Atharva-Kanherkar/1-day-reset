#!/usr/bin/env bash
# 1-Day Reset receipts. Read-only: prints counts, dates, hours and repo names; writes nothing.
# Generated from public/prompts.js by scripts/build-skill.mjs. Do not edit by hand.
export LC_ALL=C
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
exit 0
