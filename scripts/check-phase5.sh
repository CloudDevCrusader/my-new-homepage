#!/usr/bin/env bash
# Phase 5 gate: DE rendering with EN fallback, fallback report parity, hreflang
# uniqueness, noindex scoping, and DE override presence. Operates on the
# committed tree and .output/public. Run from anywhere; it cd's to project root.
set -euo pipefail
cd "$(dirname "$0")/.."

FAIL=0
fail() {
  echo "FAIL: $*" >&2
  FAIL=1
}

pass() {
  echo "OK: $*"
}

# Assert a regex is absent from a file (rc == 1 only; rc >= 2 is an error).
assert_absent() {
  local label="$1"
  local pattern="$2"
  local file="$3"
  local rc=0
  grep -qE "$pattern" "$file" || rc=$?
  if [ "$rc" -eq 0 ]; then
    fail "$label ($file unexpectedly matched /$pattern/)"
    return 1
  elif [ "$rc" -ne 1 ]; then
    fail "$label (grep error rc=$rc on $file)"
    return 1
  fi
  return 0
}

# Assert an exact literal substring appears exactly once in a file.
assert_count_once() {
  local label="$1"
  local needle="$2"
  local file="$3"
  local count
  count=$(grep -oF "$needle" "$file" | wc -l | tr -d ' ')
  if [ "$count" -ne 1 ]; then
    fail "$label ($file: expected 1 occurrence of '$needle', got $count)"
    return 1
  fi
  return 0
}

P=.output/public
NOINDEX_META_RE='<meta[^>]+(name="robots"[^>]+content="[^"]*noindex|content="[^"]*noindex[^"]*"[^>]+name="robots")'

# ---------------------------------------------------------------------------
# Criterion 1: /de rendering + deterministic fallback report parity
# ---------------------------------------------------------------------------
if [ ! -f "import-report.md" ]; then
  fail "criterion 1a: import-report.md missing"
else
  fallback_count=$(grep -c '^fallback de: ' import-report.md || true)
  if [ "$fallback_count" -lt 1 ]; then
    fail "criterion 1a: expected >= 1 'fallback de:' line in import-report.md, got $fallback_count"
  else
    pass "criterion 1a: import-report.md has $fallback_count fallback lines"
  fi
fi

# 1b: Every EN works/writing detail page has a non-trivial /de counterpart.
for section in works writing; do
  en_files=("$P/en/$section"/*.html)
  if [ ! -e "${en_files[0]}" ]; then
    fail "criterion 1b: no EN detail pages under $P/en/$section/"
    continue
  fi
  section_ok=0
  section_fail=0
  for en_file in "${en_files[@]}"; do
    base=$(basename "$en_file")
    slug="${base%.html}"
    de_file="$P/de/$section/$base"
    if [ ! -f "$de_file" ]; then
      fail "criterion 1b: missing DE counterpart for $section/$base ($de_file)"
      section_fail=1
      continue
    fi
    size=$(wc -c < "$de_file" | tr -d ' ')
    if [ "$size" -lt 1024 ]; then
      fail "criterion 1b: DE detail page looks empty ($de_file: ${size} bytes)"
      section_fail=1
      continue
    fi
    if ! grep -qF "$slug" "$de_file"; then
      fail "criterion 1b: DE detail page missing expected slug '$slug' ($de_file)"
      section_fail=1
      continue
    fi
    section_ok=$((section_ok + 1))
  done
  if [ "$section_fail" -eq 0 ]; then
    pass "criterion 1b: $section_ok DE $section detail pages match EN counterparts"
  fi
done

# 1c: Required DE pages exist and DE list/experience pages render EN items.
c1c_fail=0
for f in de.html de/about.html de/works.html de/writing.html de/experience.html de/contact.html; do
  if [ ! -f "$P/$f" ]; then
    fail "criterion 1c: missing generated DE page: $P/$f"
    c1c_fail=1
  fi
done
if [ -f "$P/de/works.html" ] && ! grep -qF "apollo-kpi-dashboard" "$P/de/works.html"; then
  fail "criterion 1c: de/works.html does not render expected project slug 'apollo-kpi-dashboard'"
  c1c_fail=1
fi
if [ -f "$P/de/writing.html" ] && ! grep -qF "riddle-rush" "$P/de/writing.html"; then
  fail "criterion 1c: de/writing.html does not render expected writing slug 'riddle-rush'"
  c1c_fail=1
fi
if [ -f "$P/de/experience.html" ] && ! grep -qF "Zoi" "$P/de/experience.html"; then
  fail "criterion 1c: de/experience.html does not render expected role entry 'Zoi'"
  c1c_fail=1
fi
if [ "$c1c_fail" -eq 0 ]; then
  pass "criterion 1c: DE top-level, list, and experience pages render content"
fi

# 1d: Count parity: EN imported records minus DE overrides == fallback lines.
en_imported_count=0
for type_dir in profile skills experience project certifications education; do
  if [ -d "content/en/$type_dir" ]; then
    c=$(find "content/en/$type_dir" -type f -name '*.md' | wc -l | tr -d ' ')
    en_imported_count=$((en_imported_count + c))
  fi
done
de_override_count=0
if [ -d "importer/overrides/de" ]; then
  de_override_count=$(find "importer/overrides/de" -type f -name '*.md' | wc -l | tr -d ' ')
fi
expected_fallback=$((en_imported_count - de_override_count))
actual_fallback=$(grep -c '^fallback de: ' import-report.md || true)
if [ "$actual_fallback" -ne "$expected_fallback" ]; then
  fail "criterion 1d: fallback count mismatch (EN=$en_imported_count - overrides=$de_override_count => expected $expected_fallback, import-report.md has $actual_fallback)"
else
  pass "criterion 1d: fallback parity verified (EN=$en_imported_count - overrides=$de_override_count = $actual_fallback)"
fi

# ---------------------------------------------------------------------------
# Criterion 2: hreflang en / de / x-default exactly once on sampled pages
# ---------------------------------------------------------------------------
HREFLANG_SAMPLES=(
  "en.html|/en|/de"
  "de.html|/en|/de"
  "en/about.html|/en/about|/de/about"
  "de/about.html|/en/about|/de/about"
  "en/works/apollo-kpi-dashboard.html|/en/works/apollo-kpi-dashboard|/de/works/apollo-kpi-dashboard"
  "de/works/apollo-kpi-dashboard.html|/en/works/apollo-kpi-dashboard|/de/works/apollo-kpi-dashboard"
  "en/writing/riddle-rush.html|/en/writing/riddle-rush|/de/writing/riddle-rush"
  "de/writing/riddle-rush.html|/en/writing/riddle-rush|/de/writing/riddle-rush"
)

c2_fail=0
for entry in "${HREFLANG_SAMPLES[@]}"; do
  IFS='|' read -r rel en_href de_href <<< "$entry"
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "criterion 2: missing sampled page for hreflang check: $file"
    c2_fail=1
    continue
  fi
  assert_count_once "criterion 2: hreflang=en" 'hreflang="en"' "$file" || c2_fail=1
  assert_count_once "criterion 2: hreflang=de" 'hreflang="de"' "$file" || c2_fail=1
  assert_count_once "criterion 2: hreflang=x-default" 'hreflang="x-default"' "$file" || c2_fail=1
  if ! grep -qF "href=\"https://markuswagner.cloud${en_href}\"" "$file"; then
    fail "criterion 2: $rel missing EN alternate href=\"https://markuswagner.cloud${en_href}\""
    c2_fail=1
  fi
  if ! grep -qF "href=\"https://markuswagner.cloud${de_href}\"" "$file"; then
    fail "criterion 2: $rel missing DE alternate href=\"https://markuswagner.cloud${de_href}\""
    c2_fail=1
  fi
done
if [ "$c2_fail" -eq 0 ]; then
  pass "criterion 2: hreflang en/de/x-default unique with equivalent paths on all sampled pages"
fi

# ---------------------------------------------------------------------------
# Criterion 3: noindex on fallback /de imported pages; absent on EN & static DE
# ---------------------------------------------------------------------------
c3_fail=0
NOINDEX_REQUIRED=(
  "de/works/apollo-kpi-dashboard.html"
  "de/writing/riddle-rush.html"
  "de/works.html"
  "de/writing.html"
  "de/experience.html"
)
for rel in "${NOINDEX_REQUIRED[@]}"; do
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "criterion 3: missing sampled DE fallback page: $file"
    c3_fail=1
    continue
  fi
  if ! grep -qE "$NOINDEX_META_RE" "$file"; then
    fail "criterion 3: expected noindex robots meta on fallback page $file"
    c3_fail=1
  fi
done

NOINDEX_FORBIDDEN=(
  "en.html"
  "en/about.html"
  "en/works.html"
  "en/writing.html"
  "en/experience.html"
  "en/works/apollo-kpi-dashboard.html"
  "en/writing/riddle-rush.html"
  "de.html"
  "de/about.html"
)
for rel in "${NOINDEX_FORBIDDEN[@]}"; do
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "criterion 3: missing sampled non-fallback page: $file"
    c3_fail=1
    continue
  fi
  assert_absent "criterion 3: robots meta must not carry noindex on non-fallback page" "$NOINDEX_META_RE" "$file" || c3_fail=1
done

# Any DE project detail page backed by a DE override must not be marked noindex.
if [ -d "importer/overrides/de/project" ]; then
  while IFS= read -r override_file; do
    slug=$(basename "$override_file" .md)
    for section in works writing; do
      de_detail="$P/de/$section/${slug}.html"
      if [ -f "$de_detail" ]; then
        assert_absent "criterion 3: overridden DE detail page must not carry noindex" "$NOINDEX_META_RE" "$de_detail" || c3_fail=1
      fi
    done
  done < <(find "importer/overrides/de/project" -type f -name '*.md')
fi
if [ "$c3_fail" -eq 0 ]; then
  pass "criterion 3: noindex scope verified (fallback DE only; EN and static DE indexable)"
fi

# ---------------------------------------------------------------------------
# Criterion 4: DE override file survives into generated content/de
# ---------------------------------------------------------------------------
c4_fail=0
if [ ! -f "importer/overrides/de/profile/profile.md" ]; then
  fail "criterion 4: seed override source missing: importer/overrides/de/profile/profile.md"
  c4_fail=1
fi
if [ ! -f "content/de/profile/profile.md" ]; then
  fail "criterion 4: generated override output missing: content/de/profile/profile.md"
  c4_fail=1
else
  if ! grep -q '^title: Markus Wagner$' content/de/profile/profile.md; then
    fail "criterion 4: content/de/profile/profile.md missing overridden title 'Markus Wagner'"
    c4_fail=1
  fi
  if ! grep -q '^id: profile$' content/de/profile/profile.md; then
    fail "criterion 4: content/de/profile/profile.md missing pinned id 'profile'"
    c4_fail=1
  fi
fi
if [ "$c4_fail" -eq 0 ]; then
  pass "criterion 4: DE seed override present in generated content/de/profile/profile.md"
fi

if [ "$FAIL" -ne 0 ]; then
  echo "FAIL: phase 5 gate failed" >&2
  exit 1
fi
echo "OK: phase 5 gate passed"
