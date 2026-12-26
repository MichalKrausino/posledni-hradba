#!/bin/sh
# Builds everything and puts the finished page on the branch that GitHub Pages serves. Usage: sh tools/deploy.sh "what is new"
set -e
cd "$(dirname "$0")/.."
python3 tools/site.py
W="${WEB:-/home/claude/hradba-web}"; R="$(git remote get-url origin)"
[ -d "$W/.git" ] || { mkdir -p "$W"; git -C "$W" init -q -b web; git -C "$W" remote add origin "$R"; git -C "$W" fetch -q --depth 1 origin web 2>/dev/null && git -C "$W" reset -q --soft FETCH_HEAD || true; }
find "$W" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R site/. "$W"/
cd "$W"; git add -A
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "${1:-Nová verze}" || echo "beze změny"
git push -q -u origin web 2>&1 | grep -v negotiation | tail -3 || true
git log -1 --format='%h %s'
