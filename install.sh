#!/usr/bin/env bash
# Install the 1-day-reset skill for one or more coding agents.
#
#   ./install.sh                      # every agent found on this machine
#   ./install.sh --agent claude       # one agent
#   ./install.sh --agent claude,codex # several
#   ./install.sh --dir ~/somewhere    # any other agent's skills directory
#
# Or without cloning:
#   curl -fsSL https://raw.githubusercontent.com/Atharva-Kanherkar/1-day-reset/main/install.sh | bash

set -euo pipefail

REPO_URL="https://github.com/Atharva-Kanherkar/1-day-reset.git"
SKILL="1-day-reset"
REF="main"
AGENTS=""
EXTRA_DIRS=()

say()  { printf '%s\n' "$*"; }
die()  { printf 'error: %s\n' "$*" >&2; exit 1; }

usage() {
  sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
  say ""
  say "agents: claude, codex, cursor, opencode, all"
  exit 0
}

while [ $# -gt 0 ]; do
  case "$1" in
    --agent|-a) AGENTS="${AGENTS}${AGENTS:+,}${2:?--agent needs a value}"; shift 2 ;;
    --dir|-d)   EXTRA_DIRS+=("${2:?--dir needs a path}"); shift 2 ;;
    --ref)      REF="${2:?--ref needs a value}"; shift 2 ;;
    --help|-h)  usage ;;
    *)          die "unknown option: $1 (try --help)" ;;
  esac
done

# --- find the skill: this checkout, or a shallow clone ---
SRC=""
here="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"
if [ -n "$here" ] && [ -f "$here/skills/$SKILL/SKILL.md" ]; then
  SRC="$here/skills/$SKILL"
else
  command -v git >/dev/null 2>&1 || die "git is required when running from a pipe"
  TMP="$(mktemp -d)"
  trap 'rm -rf "$TMP"' EXIT
  say "  cloning $REPO_URL ($REF)"
  git clone --depth 1 --branch "$REF" "$REPO_URL" "$TMP/src" >/dev/null 2>&1 || die "clone failed"
  SRC="$TMP/src/skills/$SKILL"
fi

agent_base() {
  case "$1" in
    claude)   printf '%s\n' "$HOME/.claude" ;;
    codex)    printf '%s\n' "$HOME/.codex" ;;
    cursor)   printf '%s\n' "$HOME/.cursor" ;;
    opencode) printf '%s\n' "$HOME/.config/opencode" ;;
    *)        return 1 ;;
  esac
}

TARGETS=()
for d in "${EXTRA_DIRS[@]+"${EXTRA_DIRS[@]}"}"; do TARGETS+=("${d/#\~/$HOME}"); done
if [ -z "$AGENTS" ] && [ ${#TARGETS[@]} -eq 0 ]; then AGENTS="all"; fi

if [ -n "$AGENTS" ]; then
  IFS=',' read -r -a wanted <<< "$AGENTS"
  for a in "${wanted[@]}"; do
    a="$(printf '%s' "$a" | tr '[:upper:]' '[:lower:]' | tr -d '[:space:]')"
    [ -z "$a" ] && continue
    if [ "$a" = "all" ]; then
      for known in claude codex cursor opencode; do
        base="$(agent_base "$known")"
        if [ -d "$base" ]; then TARGETS+=("$base/skills"); fi
      done
      continue
    fi
    base="$(agent_base "$a")" || die "unknown agent: $a (claude, codex, cursor, opencode)"
    TARGETS+=("$base/skills")
  done
fi

[ ${#TARGETS[@]} -gt 0 ] || die "no agents found. Pass --agent or --dir."

for dir in "${TARGETS[@]}"; do
  dest="$dir/$SKILL"
  mkdir -p "$dest"
  rm -rf "$dest/scripts" "$dest/SKILL.md"
  cp "$SRC/SKILL.md" "$dest/SKILL.md"
  cp -R "$SRC/scripts" "$dest/"
  chmod +x "$dest/scripts/receipts.sh"
  say "  installed  $dest"
done

say ""
say "  Start a new agent session and say: \"run the 1-day reset\""
