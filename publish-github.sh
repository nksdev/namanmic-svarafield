#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
repo=nksdev/namanmic-svarafield
command -v gh >/dev/null || { echo 'Install GitHub CLI: brew install gh'; exit 1; }
command -v git >/dev/null || { echo 'Git is required.'; exit 1; }
gh auth status >/dev/null 2>&1 || { echo 'Run gh auth login first.'; exit 1; }
[[ "$(gh api user --jq .login)" == nksdev ]] || { echo 'Switch to GitHub account nksdev first.'; exit 1; }
if gh repo view "$repo" >/dev/null 2>&1; then echo "Repository $repo already exists; refusing to overwrite."; exit 1; fi
[[ ! -e .git ]] || { echo 'Use a fresh extracted release directory.'; exit 1; }
command -v node >/dev/null || { echo 'Node.js 22+ is required for checks.'; exit 1; }
npm run check
npm test
printf 'Create PUBLIC repository %s with this source? [y/N] ' "$repo"
read -r answer
[[ "$answer" == y || "$answer" == Y ]] || exit 1
git init -b main
git add .
git commit -m 'Release namanmic SvaraField v6.0 RC'
gh auth setup-git
gh repo create "$repo" --public --source=. --remote=origin --push --description 'Local-first sound, meditation and frequency discovery workstation'
echo 'Repository published. Enabling GitHub Pages...'
if gh api --method POST "repos/$repo/pages" --input - <<'JSON'
{"source":{"branch":"main","path":"/"}}
JSON
then
  echo 'Pages enabled. Expected URL: https://nksdev.github.io/namanmic-svarafield/'
else
  echo 'Repository published, but Pages could not be enabled automatically.'
  echo 'Enable Pages at https://github.com/nksdev/namanmic-svarafield/settings/pages (main / root).'
fi
