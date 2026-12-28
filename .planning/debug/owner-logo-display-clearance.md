# Debug Report: owner-logo-display-clearance (G-11-2)

## Scope

Root-cause-only diagnosis of Phase 11 UAT Test 2. No application source, phase plan, or phase summary was modified. This report does not make a legal determination; permission for public logo use is an owner/legal decision requiring human confirmation.

## Symptom

UAT expected the site owner to confirm legal permission to display all 8 client logos publicly before production launch. The recorded actual response was: “wrong how can we use them just as advertisement?” (`11-UAT.md`, Test 2 and gap G-11-2).

## Root Cause

**The immediate cause is missing recorded owner/legal clearance for public promotional use of the 8 third-party logos, combined with a Phase 11/Phase 6 handoff that did not enforce that clearance as a blocking gate.** Phase 11 extracted and rendered the logos on the public home page, but the Phase 6 publish checklist still has every relevant NDA/media approval box unchecked. Phase 11’s research note marked the item “RESOLVED” merely because it was tracked in Phase 6; tracking is not owner confirmation. The automated Phase 6 gate only checks that clearance-related checklist sections exist, not that approval was given or that the 8 Phase 11 logos were reviewed.

This is not a logo-rendering bug. The code and generated content consistently expose the logos; they cannot establish trademark, NDA, contract, or advertising rights. Whether those rights exist outside the repository must be settled by the owner/legal owner.

## Evidence Summary

- `PUBLISH-CHECKLIST.md` section 2 requires review of every employer, client/project, logo, trademark, NDA, and stock-image license. Its owner sign-off items at lines 82–85 remain `- [ ]`, and the per-item Approve/Remove/Anonymize boxes are unchecked.
- `.planning/STATE.md` still lists “client logos/NDA” under Phase 6 owner decisions/blockers.
- `importer/profile.ts` extracts every image under `# Key Clients: Our Success Stories` without any clearance check; `importer/run.ts` attaches the resulting `clients` array to the profile.
- Both `content/en/profile/profile.md` and `content/de/profile/profile.md` contain all 8 `clients` entries, and all 8 corresponding files exist under `public/notion/`.
- `app/components/home/KeyClients.vue` renders each valid entry unconditionally in the public logo grid; `app/components/content/Home.vue` includes that component on the home page. There is no clearance/approval flag or launch gate in this path.
- The rendered section is explicitly promotional in substance: the EN copy says “Key Clients” and “Organizations and brands supported across client engagements.” The owner’s advertising-use question therefore concerns the intended public use, not an image-loading error.
- `11-VALIDATION.md` correctly classifies public client-logo NDA/display clearance as manual-only legal/owner authorization. `11-VERIFICATION.md` likewise says it is pending owner sign-off.
- `11-RESEARCH.md` lines 513–515 call the pre-existing clearance item “RESOLVED (tracked in Phase 6),” but its resolution only leaves sign-off tracked; it does not supply confirmation.
- `scripts/check-phase6.sh` criterion 4 (lines 318–345) checks only for checklist headings/text. It does not inspect owner sign-off boxes, per-client decisions, or the eight Phase 11 logo assets, so a green gate cannot prove clearance.
- A direct check found none of the eight Phase 11 logo asset names (`ritter-sport`, `zermatt`, `daimler`, `porsche`, `landeshauptstadt-stuttgart-logo`, `kornwestheim`, `kaercher`, `dnb`) in the Phase 6 checklist. The cross-reference is therefore incomplete for these newly added assets as well as unapproved.

## Files Involved

- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-UAT.md`: records failed G-11-2 and the owner’s actual response.
- `.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md`: defines the required clearance and retains unchecked owner decisions; does not enumerate the eight Phase 11 logo assets.
- `.planning/STATE.md`: retains client logos/NDA as an owner decision/blocker.
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-RESEARCH.md`: incorrectly treats tracking as resolution of the clearance question.
- `.planning/phases/11-key-client-logos-live-sets-per-element-skeletons/11-VALIDATION.md` and `11-VERIFICATION.md`: identify the clearance as human-only/pending.
- `importer/profile.ts`, `importer/run.ts`, `content/{en,de}/profile/profile.md`, `public/notion/`: provide the eight logos and imported public data without clearance evidence.
- `app/components/home/KeyClients.vue` and `app/components/content/Home.vue`: expose the logos publicly without an authorization gate.
- `scripts/check-phase6.sh`: presence-only checklist assertion cannot enforce owner approval.

## Owner/Legal Decision Required

The owner must confirm, for each of the 8 logos, whether public portfolio/client-advertising display is permitted under the applicable NDA, employment contract, trademark license, or other agreement. If permission is not confirmed, the owner must decide whether to remove/anonymize the affected logos or change the public use/copy. This diagnosis does not decide that legal question.

## Suggested Fix Direction

Keep the production launch clearance open until the owner records per-logo approval (or removal/anonymization), and make the publish gate reflect actual sign-off rather than checklist presence; any implementation change is a separate follow-up.
