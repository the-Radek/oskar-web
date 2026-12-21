#!/usr/bin/env bash
# Stop hook: checks files changed on this branch (vs master) plus uncommitted ones.
# Blocks the stop (exit 2) with the errors so Claude fixes them. Skips when nothing changed
# since the last passing run.
set -u
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

input=$(cat)
retry=false
[[ $input =~ \"stop_hook_active\"[[:space:]]*:[[:space:]]*true ]] && retry=true

[ -d node_modules ] || { echo '{"systemMessage":"stop-checks: no node_modules, skipped"}'; exit 0; }

base=$(git merge-base HEAD master 2>/dev/null || git merge-base HEAD origin/master 2>/dev/null || git rev-parse HEAD)
mapfile -t files < <(
  {
    git diff --name-only --diff-filter=d "$base"
    git ls-files --others --exclude-standard
  } | grep -v '^\.claude/worktrees/' | sort -u
)
[ ${#files[@]} -eq 0 ] && exit 0

stamp="$(git rev-parse --git-dir)/claude-stop-checks.ok"
hash=$(cat -- "${files[@]}" 2>/dev/null | git hash-object --stdin)
[ -f "$stamp" ] && [ "$(cat "$stamp")" = "$hash" ] && exit 0

code=()
for f in "${files[@]}"; do [[ $f =~ \.(ts|tsx|js|mjs|cjs)$ ]] && code+=("$f"); done

report=""
run() {
  local name=$1
  shift
  local out
  if ! out=$("$@" 2>&1); then
    report+=$'\n'"### $name failed"$'\n'"$(echo "$out" | grep -v '^npm notice' | tail -40)"$'\n'
  fi
}

run prettier npx prettier --check --ignore-unknown -- "${files[@]}"
[ ${#code[@]} -gt 0 ] && run eslint npx eslint --no-warn-ignored -- "${code[@]}"
run typecheck npm run -s typecheck
printf '%s\n' "${files[@]}" | grep -q '^prisma/schema.prisma$' && run prisma npx prisma validate
# vitest treats args after -- as unrelated, so no -- here
run tests npx vitest related --run --passWithNoTests "${files[@]}"

if [ -z "$report" ]; then
  echo "$hash" >"$stamp"
  exit 0
fi

if $retry; then
  # second failure in a row: report to the user instead of looping
  msg="stop-checks still failing:$report"
  printf '{"systemMessage":%s}\n' "$(printf '%s' "$msg" | node -e 'process.stdout.write(JSON.stringify(require("fs").readFileSync(0,"utf8")))')"
  exit 0
fi

echo "Checks on changed files failed. Fix them before finishing:$report" >&2
exit 2
