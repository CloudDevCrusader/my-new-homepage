#!/usr/bin/env bash
# Strict idempotency gate: run on a COMMITTED generated tree. A second import must
# leave no diff and no untracked files; git failures abort (set -e, no pipes).
set -euo pipefail
cd "$(dirname "$0")/.."
pnpm import:notion
git diff --exit-code -- content/en content/de public/notion import-report.md
untracked=$(git ls-files --others --exclude-standard -- content/en content/de public/notion import-report.md)
if [ -n "$untracked" ]; then
  echo "Untracked files after re-import:" >&2
  echo "$untracked" >&2
  exit 1
fi
echo "idempotent: ok"
