#!/usr/bin/env bash
# Phase 4 gate: Canvas samples are gone, no external images, and the full EN
# slice is prerendered. Operates on the committed tree and .output/public.
# Run from anywhere; it cd's to the project root.
set -euo pipefail
cd "$(dirname "$0")/.."

FAIL=0
fail() {
  echo "FAIL: $*" >&2
  FAIL=1
}

# 1. Phase 1 leftover gate (branding, fr, dropped modules, build markers).
#    Run it directly so its own exit code and output propagate.
if ! bash scripts/check-leftovers.sh --build; then
  fail "phase 1 check-leftovers.sh --build failed"
fi

# 2. No /imported route or collection prefix anywhere.
if grep -rn "/imported" app content.config.ts nuxt.config.ts; then
  fail "found /imported reference (D-04)"
fi

# 3. Canvas sample directories must be gone.
for d in content/en/projects content/de/projects content/en/articles content/de/articles public/projects public/articles; do
  if [ -e "$d" ]; then
    fail "Canvas sample directory still exists: $d"
  fi
done

# 4. No external image URLs in EN content (inline src or markdown image).
if grep -rnE 'src="http|!\[[^]]*\]\(http' content/en; then
  fail "external image URL in content/en (D-07)"
fi

# 5. Required generated pages exist, with at least one detail page per kind.
P=.output/public
for f in en.html en/works.html en/writing.html en/experience.html en/about.html; do
  if [ ! -f "$P/$f" ]; then
    fail "missing generated page: $P/$f"
  fi
done
works_details=("$P"/en/works/*.html)
if [ ! -e "${works_details[0]}" ]; then
  fail "no company project detail pages under $P/en/works/"
fi
writing_details=("$P"/en/writing/*.html)
if [ ! -e "${writing_details[0]}" ]; then
  fail "no personal project detail pages under $P/en/writing/"
fi

# 6. No template identity (Hugo) in any generated HTML.
if grep -rn "Hugo" "$P" --include='*.html'; then
  fail "generated HTML contains Hugo template identity"
fi

if [ "$FAIL" -ne 0 ]; then
  echo "FAIL: phase 4 gate failed" >&2
  exit 1
fi
echo "OK: phase 4 gate passed"
