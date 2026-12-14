#!/usr/bin/env bash
set -euo pipefail

REPO_NAME="s7far-global-portal"
GH_USER="dmitrijsafargaliev8-design"

echo "=== S7FAR GLOBAL PORTAL — GITHUB + VERCEL DEPLOY ==="
if [ ! -d ".git" ]; then
  git init -b main
fi
git add .
git commit -m "feat: launch S7FAR Global Sound Universe (Next.js 15 + Three.js WebGL + GSAP + Supabase)" || true

if command -v gh >/dev/null 2>&1; then
  gh repo create "${GH_USER}/${REPO_NAME}" --public --source=. --remote=origin --push || git push -u origin main
else
  echo "GitHub CLI (gh) не найден. Создай пустой репо ${GH_USER}/${REPO_NAME} на github.com и выполни:"
  echo "  git remote add origin https://github.com/${GH_USER}/${REPO_NAME}.git"
  echo "  git push -u origin main"
fi

if command -v vercel >/dev/null 2>&1; then
  vercel --prod
else
  echo "Готово! Открой https://vercel.com/new и нажми Import напротив ${REPO_NAME}!"
fi
