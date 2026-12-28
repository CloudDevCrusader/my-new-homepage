# Debug Report: audio-embed-title-fallback (G-11-4)

## Scope

Root-cause-only diagnosis of Phase 11 UAT Test 4. No application source, phase plan, phase summary, or generated content was modified. `HomeLiveSets` is the auto-imported name used for `app/components/home/LiveSets.vue`.

## Symptom

UAT expected that when an `audioEmbeds` entry omits `title`, the Live Sets card header would render `SoundCloud` or `Mixcloud` instead of a blank label. The recorded actual response was “when does it omit? it doesnt show” (`11-UAT.md`, Test 4 and gap G-11-4).

## Root Cause

**The normal import path makes `title` effectively mandatory, so the optional-title fallback is not reachable from the production data.** `parseAudioEmbed()` unconditionally assigns `SoundCloud Playlist` to SoundCloud entries and `Mixcloud Live Sets` to Mixcloud entries. `extractClientsAndSound()` pushes those parsed objects unchanged, and `runImport()` attaches them to the profile. Both generated EN and DE profile files consequently contain explicit `title` fields. The source Notion My Sound links contain URL-only link text, not a separate title value, but the importer does not preserve that omission.

This is a data-production and verification gap, not evidence of a broken header fallback. The schema permits an omitted title, `resolveSafeAudioEmbed()` preserves that omission, and `displayTitle()` contains the correct provider-label fallback. However, no component or E2E test mounts `LiveSets.vue` with an omitted title, so the fallback cannot be observed through the existing automated UAT path.

## Data Flow and Evidence

1. **Source data:** `notion-export/Markus Wagner’s Portfolio c8bab2befcb843d18e0b0cf4f8d4879d.md` lines 484–488 contains SoundCloud and Mixcloud URLs as markdown link text/targets; it provides no distinct embed-title field.
2. **Schema contract:** `schemas/content-frontmatter.ts` lines 46–52 declares `audioEmbeds[].title` as `z.string().nonempty().optional()`. `tests/importer/schema.test.ts` lines 32–52 explicitly verifies that an entry without `title` is accepted.
3. **Import normalization:** `app/utils/audioEmbeds.ts` lines 89–105 returns objects with hardcoded `title: 'Mixcloud Live Sets'` and `title: 'SoundCloud Playlist'`. `importer/profile.ts` lines 129–144 stores the returned objects without removing those titles, and `importer/run.ts` lines 69–72 attaches the resulting array to `profile.data.audioEmbeds`.
4. **Generated data:** `content/en/profile/profile.md` lines 40–52 and `content/de/profile/profile.md` lines 40–52 both contain `title: SoundCloud Playlist` and `title: Mixcloud Live Sets`. The DE profile override only changes the page title/body and does not remove either embed title.
5. **Runtime path:** `app/components/home/LiveSets.vue` lines 10–20 reads the profile through `queryImportedList()` and passes each entry through `resolveSafeAudioEmbed()`. Lines 60–62 define `entry.title?.trim() || audioProviderLabel(entry.provider)`, and lines 175–177 use that function in the card header. Thus a genuinely title-less entry would fall back correctly; current imported entries never take that branch.
6. **Runtime guard behavior:** `app/utils/audioEmbeds.ts` lines 111–118 spreads the input entry, so it does not add a title when one is absent. A direct executable check confirmed `omittedTitleSchemaAccepted: true`, `safePreservesOmission: true`, and `providerFallback: "Mixcloud"`, while `parseAudioEmbed()` returned the two hardcoded titles above.
7. **Test coverage:** `tests/unit/audio-embeds.test.ts` lines 22–38 asserts the hardcoded titles; lines 79–86 checks only that the helper preserves an omitted title. `tests/importer/schema.test.ts` checks schema acceptance only. `tests/e2e/phase11.spec.ts` contains no omitted-title DOM assertion or fixture. The phase verification report independently records this gap: `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-VERIFICATION.md` lines 61–77 and 128/146 state that no automated component/E2E test renders the component with `title` omitted and that generated profiles emit explicit titles.
8. **Executed checks:** `pnpm vitest run tests/unit/audio-embeds.test.ts tests/importer/schema.test.ts` passed 2 files / 15 tests. These tests confirm the helper/schema behavior but do not exercise the Vue header.
9. **Rendered output:** the existing `.output/public/en.html` and `.output/public/de.html` (line 115) contain header spans with `SoundCloud Playlist` and `Mixcloud Live Sets`; `.nuxt/content/sql_dump.txt` line 56 also stores both titles in the profile collection. The visible cards therefore use the importer-supplied titles, not the provider-only fallback.

## Evidence Summary

- The fallback expression exists and is wired to the header; there is no blank-label defect in `displayTitle()` itself.
- The standard importer always supplies a title for both supported providers, and both committed locale profiles serialize those titles.
- An omitted title is possible only through a synthetic/hand-edited or otherwise changed data fixture, not through the normal Notion import output.
- Existing tests cover schema acceptance and helper preservation, but not the actual `HomeLiveSets.vue` DOM fallback, which is why UAT Test 4 could not be reproduced as written.

## Files Involved

- `app/utils/audioEmbeds.ts`: hardcodes provider-specific titles during parsing; also provides the runtime guard and provider-label fallback helper.
- `importer/profile.ts` and `importer/run.ts`: propagate the titled parser output into profile frontmatter without preserving a source-title omission.
- `content/en/profile/profile.md` and `content/de/profile/profile.md`: generated records contain explicit titles for both embeds.
- `schemas/content-frontmatter.ts`: defines the optional-title contract that the importer does not exercise.
- `app/components/home/LiveSets.vue`: contains the correct `displayTitle()` fallback and header binding; the missing condition is the input data/test fixture, not this expression.
- `tests/unit/audio-embeds.test.ts`, `tests/importer/schema.test.ts`, and `tests/e2e/phase11.spec.ts`: cover helper/schema behavior but lack an omitted-title component/DOM case.
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-UAT.md` and `11-VERIFICATION.md`: record the failed UAT check and the pre-existing unverified-behavior gap.

## Suggested Fix Direction

Align the import/fixture semantics with the optional-title contract and exercise the header with a genuinely title-less entry. The current evidence does not justify changing the `LiveSets.vue` fallback expression itself; the first decision is whether import should preserve omission or intentionally emit hardcoded titles.
