#!/usr/bin/env bash
# Phase 1 leftover gate. Run from repository root: bash scripts/check-leftovers.sh [--build]
# Resend is intentionally kept (D-09) and is NOT checked here.
# Sample projects/articles are exempt (D-03/D-04) via --exclude-dir.
set -u
cd "$(dirname "$0")/.." || exit 2

FAIL=0
EX=(--exclude-dir=node_modules --exclude-dir=.nuxt --exclude-dir=.output --exclude-dir=.data
  --exclude-dir=dist --exclude-dir=projects --exclude-dir=articles --exclude-dir=scripts
  --exclude-dir=notion --exclude-dir=.git --exclude-dir=.planning --exclude-dir=.gsd --exclude-dir=.superpowers
  --exclude-dir=.vercel --exclude-dir=.idea --exclude-dir=.vscode
  --exclude-dir=.venv --exclude-dir=my-canvas --exclude-dir=notion-export
  --exclude-dir=coverage --exclude-dir=test-results
  --exclude=pnpm-lock.yaml --exclude=03-02-PLAN.md --exclude=03-03-PLAN.md '--exclude=*.pdf')

check() { # name, pattern, paths...
  local name=$1 pat=$2
  shift 2
  local out
  out=$(grep -rnEi "${EX[@]}" -e "$pat" "$@" 2>/dev/null)
  if [ -n "$out" ]; then
    echo "FAIL: $name"
    echo "$out"
    FAIL=1
  fi
}

check "hugo-identity" 'hugo ?richard|hugorcd|hrcd' .
check "phone-analytics-booking" '\+33|analytics\.|cal\.com' .
check "dropped-modules" 'quasar|content-island|nuxt-studio|vue-sonner' package.json nuxt.config.ts app
check "fr-locale" "'fr'|_fr\b|fr-FR|/fr\b" app content.config.ts nuxt.config.ts i18n

if [ -d content/fr ] || [ -d i18n/locales/fr ]; then
  echo "FAIL: fr directories exist"
  FAIL=1
fi
if [ -f LICENSE ]; then
  echo "FAIL: LICENSE exists"
  FAIL=1
fi

if [ "${1:-}" = "--build" ]; then
  P=.output/public
  for f in index.html en.html de.html 404.html; do
    [ -f "$P/$f" ] || { echo "FAIL: missing $P/$f"; FAIL=1; }
  done
  [ -e "$P/fr" ] && { echo "FAIL: $P/fr exists"; FAIL=1; }
  [ -e "$P/_studio-app" ] && { echo "FAIL: _studio-app exists"; FAIL=1; }
  [ -e "$P/__preview.json" ] && { echo "FAIL: __preview.json exists"; FAIL=1; }
  grep -q "Markus Wagner" "$P/en.html" 2>/dev/null || { echo "FAIL: en.html lacks Markus Wagner"; FAIL=1; }
  for f in en.html de.html; do
    grep -q "Hugo" "$P/$f" 2>/dev/null && { echo "FAIL: $f contains Hugo"; FAIL=1; }
  done
fi

[ "$FAIL" -eq 0 ] && echo "OK: no leftovers"
exit "$FAIL"
