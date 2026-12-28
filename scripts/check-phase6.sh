#!/usr/bin/env bash
# Phase 6 gate: Printable CV routes, hosted EN/DE CV PDFs, bilingual Impressum &
# Datenschutz legal pages, Phase 6 SEO/hreflang/noindex ownership, and publish
# gate checklist.
#
# Coverage boundary:
#   - scripts/check-phase5.sh remains frozen on Phase 5 routes.
#   - scripts/check-phase6.sh owns ALL SEO/hreflang/noindex assertions for all
#     6 Phase 6 routes:
#       /en/cv, /de/cv, /en/impressum, /de/impressum,
#       /en/datenschutz, /de/datenschutz
#
# Precondition:
#   .output/public must contain a fresh static build from `pnpm generate`
#   (including copied public/cv/*.pdf artifacts) before running this gate.
#
# Run from anywhere; it cd's to the repository root.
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
CHECKLIST=".planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md"

# ---------------------------------------------------------------------------
# Criterion 1 (CV-01): Printable CV routes, content rendering & @media print
# ---------------------------------------------------------------------------
c1_fail=0
for rel in en/cv.html de/cv.html cv/index.html; do
  if [ ! -f "$P/$rel" ]; then
    fail "criterion 1: missing generated CV artifact: $P/$rel"
    c1_fail=1
  fi
done

for rel in en/cv.html de/cv.html; do
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    continue
  fi
  if ! grep -qF "Markus Wagner" "$file"; then
    fail "criterion 1: $rel missing 'Markus Wagner'"
    c1_fail=1
  fi
  if ! grep -qF "Zoi" "$file"; then
    fail "criterion 1: $rel missing experience content ('Zoi')"
    c1_fail=1
  fi
  if ! grep -qF "cv-sheet" "$file"; then
    fail "criterion 1: $rel missing printable CV sheet wrapper ('cv-sheet')"
    c1_fail=1
  fi
  if ! grep -qF "cv-section" "$file"; then
    fail "criterion 1: $rel missing CV section structure ('cv-section')"
    c1_fail=1
  fi
done

if [ ! -f "app/assets/style/main.css" ]; then
  fail "criterion 1: missing stylesheet app/assets/style/main.css"
  c1_fail=1
else
  if ! grep -qE '@page\s*\{' app/assets/style/main.css; then
    fail "criterion 1: app/assets/style/main.css missing @page print rule"
    c1_fail=1
  fi
  if ! grep -qE '@media\s+print\s*\{' app/assets/style/main.css; then
    fail "criterion 1: app/assets/style/main.css missing @media print block"
    c1_fail=1
  fi
  # Fail closed if attr(href) ever enters the @media print block.
  print_block=$(awk '/@media[[:space:]]+print/,0' app/assets/style/main.css)
  if printf '%s\n' "$print_block" | grep -qE 'attr[[:space:]]*\([[:space:]]*href[[:space:]]*\)'; then
    fail "criterion 1: app/assets/style/main.css @media print must not inject attr(href)"
    c1_fail=1
  fi
fi

if [ "$c1_fail" -eq 0 ]; then
  pass "criterion 1: EN/DE CV routes, /cv redirect, CV sections, and @page/@media print rules verified"
fi

# ---------------------------------------------------------------------------
# Criterion 2 (CV-02): Generated & hosted EN/DE CV PDFs + download links
# ---------------------------------------------------------------------------
c2_fail=0
PDF_FILES=(
  "public/cv/markus-wagner-cv-en.pdf"
  "public/cv/markus-wagner-cv-de.pdf"
  "$P/cv/markus-wagner-cv-en.pdf"
  "$P/cv/markus-wagner-cv-de.pdf"
)

for pdf in "${PDF_FILES[@]}"; do
  if [ ! -f "$pdf" ]; then
    fail "criterion 2: missing PDF artifact: $pdf"
    c2_fail=1
    continue
  fi
  magic=$(LC_ALL=C head -c 5 "$pdf" 2>/dev/null || true)
  if [ "$magic" != "%PDF-" ]; then
    fail "criterion 2: $pdf does not start with %PDF- magic header (got '$magic')"
    c2_fail=1
  fi
  size=$(wc -c < "$pdf" | tr -d ' ')
  if [ "$size" -lt 5120 ]; then
    fail "criterion 2: $pdf is unexpectedly small (${size} bytes; expected >= 5120)"
    c2_fail=1
  fi
done

PDF_LINKS=(
  "en/cv.html|/cv/markus-wagner-cv-en.pdf"
  "en.html|/cv/markus-wagner-cv-en.pdf"
  "de/cv.html|/cv/markus-wagner-cv-de.pdf"
  "de.html|/cv/markus-wagner-cv-de.pdf"
)
for entry in "${PDF_LINKS[@]}"; do
  IFS='|' read -r rel href <<< "$entry"
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "criterion 2: missing HTML page for PDF link check: $file"
    c2_fail=1
    continue
  fi
  if ! grep -qF "$href" "$file"; then
    fail "criterion 2: $rel missing PDF download link '$href'"
    c2_fail=1
  fi
done

if [ "$c2_fail" -eq 0 ]; then
  pass "criterion 2: EN/DE PDFs exist in public/cv and .output/public/cv (%PDF-, >= 5120 bytes) and are linked from CV & Home"
fi

# ---------------------------------------------------------------------------
# Criterion 3 (LEGAL-01): Bilingual Impressum & Datenschutz + footer links
# ---------------------------------------------------------------------------
c3_fail=0
LEGAL_PAGES=(
  "en/impressum.html"
  "de/impressum.html"
  "en/datenschutz.html"
  "de/datenschutz.html"
)
for rel in "${LEGAL_PAGES[@]}"; do
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "criterion 3: missing generated legal page: $file"
    c3_fail=1
    continue
  fi
  if ! grep -qF "[OWNER TODO:" "$file"; then
    fail "criterion 3: $rel missing explicit '[OWNER TODO:' pre-publish placeholder"
    c3_fail=1
  fi
  assert_absent "criterion 3: legal page must not contain tel: phone link" 'tel:' "$file" || c3_fail=1
  # Exclude CSS unicode-range tokens like U+490-491 while catching any +49 phone number.
  assert_absent "criterion 3: legal page must not contain +49 phone pattern" '(^|[^A-Za-z])\+49' "$file" || c3_fail=1
  assert_absent "criterion 3: legal page must not contain 0049 phone pattern" '\b0049' "$file" || c3_fail=1
done

for locale in en de; do
  lfile="i18n/locales/${locale}/legal.json"
  if [ ! -f "$lfile" ]; then
    fail "criterion 3: missing legal locale file: $lfile"
    c3_fail=1
    continue
  fi
  assert_absent "criterion 3: legal locale must not contain tel:/+49/0049" 'tel:|\+49|\b0049' "$lfile" || c3_fail=1
done

for rel in en/impressum.html de/impressum.html; do
  if [ -f "$P/$rel" ] && ! grep -qF "DDG" "$P/$rel"; then
    fail "criterion 3: $rel missing German statutory reference 'DDG'"
    c3_fail=1
  fi
done

if [ -f "$P/en/datenschutz.html" ] && ! grep -qE 'GDPR|DSGVO' "$P/en/datenschutz.html"; then
  fail "criterion 3: en/datenschutz.html missing GDPR/DSGVO reference"
  c3_fail=1
fi
if [ -f "$P/de/datenschutz.html" ] && ! grep -qF "DSGVO" "$P/de/datenschutz.html"; then
  fail "criterion 3: de/datenschutz.html missing DSGVO reference"
  c3_fail=1
fi

FOOTER_LINKS=(
  "en.html|/en/impressum"
  "en.html|/en/datenschutz"
  "de.html|/de/impressum"
  "de.html|/de/datenschutz"
)
for entry in "${FOOTER_LINKS[@]}"; do
  IFS='|' read -r rel href <<< "$entry"
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "criterion 3: missing page for footer legal link check: $file"
    c3_fail=1
    continue
  fi
  if ! grep -qF "$href" "$file"; then
    fail "criterion 3: $rel missing footer legal link '$href'"
    c3_fail=1
  fi
done

if [ "$c3_fail" -eq 0 ]; then
  pass "criterion 3: EN/DE Impressum & Datenschutz render DDG/DSGVO/GDPR, [OWNER TODO:] placeholders, zero phone patterns, and footer links"
fi

# ---------------------------------------------------------------------------
# Phase 6 SEO / hreflang / noindex ownership (all 6 Phase 6 routes)
# ---------------------------------------------------------------------------
seo_fail=0
PHASE6_HREFLANG=(
  "en/cv.html|/en/cv|/de/cv"
  "de/cv.html|/en/cv|/de/cv"
  "en/impressum.html|/en/impressum|/de/impressum"
  "de/impressum.html|/en/impressum|/de/impressum"
  "en/datenschutz.html|/en/datenschutz|/de/datenschutz"
  "de/datenschutz.html|/en/datenschutz|/de/datenschutz"
)

for entry in "${PHASE6_HREFLANG[@]}"; do
  IFS='|' read -r rel en_href de_href <<< "$entry"
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "seo: missing Phase 6 page for hreflang check: $file"
    seo_fail=1
    continue
  fi
  assert_count_once "seo: hreflang=en" 'hreflang="en"' "$file" || seo_fail=1
  assert_count_once "seo: hreflang=de" 'hreflang="de"' "$file" || seo_fail=1
  assert_count_once "seo: hreflang=x-default" 'hreflang="x-default"' "$file" || seo_fail=1
  if ! grep -qF "href=\"https://markuswagner.cloud${en_href}\"" "$file"; then
    fail "seo: $rel missing EN alternate href=\"https://markuswagner.cloud${en_href}\""
    seo_fail=1
  fi
  if ! grep -qF "href=\"https://markuswagner.cloud${de_href}\"" "$file"; then
    fail "seo: $rel missing DE alternate href=\"https://markuswagner.cloud${de_href}\""
    seo_fail=1
  fi
done

NOINDEX_FORBIDDEN=(
  "en/cv.html"
  "en/impressum.html"
  "de/impressum.html"
  "en/datenschutz.html"
  "de/datenschutz.html"
)
for rel in "${NOINDEX_FORBIDDEN[@]}"; do
  file="$P/$rel"
  if [ ! -f "$file" ]; then
    fail "seo: missing non-fallback Phase 6 page: $file"
    seo_fail=1
    continue
  fi
  assert_absent "seo: robots meta must not carry noindex on indexable Phase 6 route" "$NOINDEX_META_RE" "$file" || seo_fail=1
done

if [ ! -f "$P/de/cv.html" ]; then
  fail "seo: missing DE CV fallback page: $P/de/cv.html"
  seo_fail=1
elif ! grep -qE "$NOINDEX_META_RE" "$P/de/cv.html"; then
  fail "seo: expected noindex robots meta on /de/cv while DE imported sections fall back to EN"
  seo_fail=1
fi

if [ "$seo_fail" -eq 0 ]; then
  pass "seo: unique absolute hreflang and noindex scope verified across all 6 Phase 6 routes"
fi

# ---------------------------------------------------------------------------
# Criterion 4 (LEGAL-02): Publish gate checklist presence & required sections
# ---------------------------------------------------------------------------
c4_fail=0
if [ ! -f "$CHECKLIST" ]; then
  fail "criterion 4: missing publish gate checklist: $CHECKLIST"
  c4_fail=1
else
  if ! grep -qE '^## .*PII' "$CHECKLIST"; then
    fail "criterion 4: PUBLISH-CHECKLIST.md missing PII review section"
    c4_fail=1
  fi
  if ! grep -qE '^## .*(NDA|Logo|Client)' "$CHECKLIST"; then
    fail "criterion 4: PUBLISH-CHECKLIST.md missing client/employer/logo NDA clearance section"
    c4_fail=1
  fi
  if ! grep -qF '[OWNER TODO:' "$CHECKLIST"; then
    fail "criterion 4: PUBLISH-CHECKLIST.md missing legal [OWNER TODO: ...] sign-off section"
    c4_fail=1
  fi
  if ! grep -qF 'notion-export/' "$CHECKLIST"; then
    fail "criterion 4: PUBLISH-CHECKLIST.md missing notion-export/ git-tracking decision section"
    c4_fail=1
  fi
fi

# Criterion 4 also requires the complete owner/legal sign-off scope and the
# additional Phase 11 eight-logo inventory. Run both validators even when one
# fails so no clearance failure is hidden; neither command can modify sign-off.
if ! node scripts/check-client-logo-clearance.mjs; then
  fail "criterion 4: client logo clearance validation failed"
  c4_fail=1
fi
if ! node scripts/check-publish-signoff.mjs; then
  fail "criterion 4: publish sign-off validation failed"
  c4_fail=1
fi

if [ "$c4_fail" -eq 0 ]; then
  pass "criterion 4: PUBLISH-CHECKLIST.md present with PII, NDA/logo, legal TODO, notion-export/ sections, complete sign-off, and eight-logo clearance"
fi

if [ "$FAIL" -ne 0 ]; then
  echo "FAIL: phase 6 gate failed" >&2
  exit 1
fi
echo "OK: phase 6 gate passed"
