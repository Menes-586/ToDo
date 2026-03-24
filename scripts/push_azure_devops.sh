#!/usr/bin/env bash

set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Kullanim: $0 <azure-devops-repo-url> [branch]"
  echo "Ornek:   $0 https://dev.azure.com/<org>/<project>/_git/<repo> main"
  exit 1
fi

REMOTE_URL="$1"
BRANCH="${2:-main}"

if [[ ! -d .git ]]; then
  git init
fi

if ! git config user.name >/dev/null; then
  echo "Git user.name ayarli degil. Ornek: git config --global user.name \"Ad Soyad\""
  exit 1
fi

if ! git config user.email >/dev/null; then
  echo "Git user.email ayarli degil. Ornek: git config --global user.email \"mail@ornek.com\""
  exit 1
fi

git add .

if ! git diff --cached --quiet; then
  git commit -m "Initial commit: Todo app with Docker"
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

git branch -M "$BRANCH"
git push -u origin "$BRANCH"

echo "Azure DevOps push tamamlandi ✅"
