# Phase 11: Key Client Logos, Live Sets & Per-Element Skeletons - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-28
**Phase:** 11-Key Client Logos, Live Sets & Per-Element Skeletons
**Areas discussed:** Logo clearance, Skeleton behavior

---

## Logo clearance

### Intended public use

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, promotional showcase | Keep promotional framing; explicit public-advertising approval would be required for every logo. | |
| No, informational section | Treat the section as informational and revisit wording through requirements planning. | |

**User's choice:** “hide it with featureflag” (free-text response)
**Notes:** The discussion then confirmed that the entire Key Clients section would be hidden behind a feature flag.

### Feature-flag default

| Option | Description | Selected |
|--------|-------------|----------|
| Default off | Hide the Key Clients section initially, matching the existing feature-flag pattern. | ✓ |

**User's choice:** default off
**Notes:** This was provided as a free-text answer to the plain-text follow-up.

### Import versus rendering scope

| Option | Description | Selected |
|--------|-------------|----------|
| Rendering only | Keep deterministic extraction of all eight logos and let the flag control only section visibility. Clearance remains required before enabling or launch. | ✓ |
| Gate the import | Skip extraction and asset copying while the flag is off; this would require requirements replanning. | |

**User's choice:** Rendering only
**Notes:** Hiding the UI does not remove imported profile data or files from `public/notion/`.

### Framing when enabled

| Option | Description | Selected |
|--------|-------------|----------|
| Promotional framing | Keep current promotional “Key Clients” wording; explicit advertising approval is required for every logo. | |
| Informational framing | Use neutral informational wording about selected client engagements; clearance is still required. | ✓ |

**User's choice:** Informational framing
**Notes:** Exact EN/DE wording remains to be written with full locale parity.

---

## Skeleton behavior

### Slow navigation

| Option | Description | Selected |
|--------|-------------|----------|
| Keep outgoing page | Keep the outgoing page visible until the new page is ready, with one route-level loading announcement. | ✓ |
| Show skeletons now | Replace the outgoing page with inline section skeletons immediately during navigation. | |

**User's choice:** Keep outgoing page
**Notes:** This avoids hiding loaded content and reduces announcement and print problems.

### Screen-reader announcements

| Option | Description | Selected |
|--------|-------------|----------|
| One route announcement | Use one polite route-level announcement; independent local loading states may retain their own status text. | ✓ |
| Announce per section | Keep a polite announcement in each loading section, potentially producing duplicate announcements. | |

**User's choice:** One route announcement
**Notes:** This supersedes duplicate route-driven announcements in the prior UI contract.

### Focus after Load player

| Option | Description | Selected |
|--------|-------------|----------|
| Focus Unload button | Move focus to the Unload player button when the player loads. | ✓ |
| Focus loaded iframe | Move focus to the loaded iframe so keyboard users enter the player directly. | |
| Keep browser default | Leave focus to the browser default after the button unmounts. | |

**User's choice:** Focus Unload button
**Notes:** The selected behavior preserves a visible keyboard control in the same card.

### Logo loading and immediate printing

| Option | Description | Selected |
|--------|-------------|----------|
| Load eagerly | Use eager loading for the eight small client logos so immediate printing includes every image. | ✓ |
| Keep lazy loading | Keep lazy loading to reduce initial network work, accepting a risk of missing offscreen logos in an immediate print. | |

**User's choice:** Load eagerly
**Notes:** This deliberately trades earlier initial network fetches for print reliability.

### Print during a loading transition

| Option | Description | Selected |
|--------|-------------|----------|
| Print real content | Force real page content to remain visible in print whenever it exists; skeletons stay print-hidden. | ✓ |
| Keep current visibility | Let print follow current loading visibility without a special override. | |

**User's choice:** Print real content
**Notes:** This addresses the blank-page risk during slow navigation.

### Focus after Unload player

| Option | Description | Selected |
|--------|-------------|----------|
| Restore Load button | Restore focus to the Load player button after the iframe is removed. | |
| Focus external link | Move focus to the external provider link in the card header. | |
| Keep browser default | Leave focus to the browser default after the Unload button unmounts. | ✓ |

**User's choice:** Keep browser default
**Notes:** This is an intentional asymmetric choice relative to the Load-player focus decision.

### iframe visibility while loading

| Option | Description | Selected |
|--------|-------------|----------|
| Hide iframe while loading | Keep the iframe hidden or transparent until it finishes loading so the inline skeleton remains visible. | ✓ |
| Keep iframe visible | Keep the iframe visible above the skeleton during loading. | |

**User's choice:** Hide iframe while loading
**Notes:** The loading indicator should remain visible to the visitor.

### Player load failure

| Option | Description | Selected |
|--------|-------------|----------|
| Show error fallback | Transition the loading slot to an inline error state with the external provider link. | ✓ |
| Keep retrying | Keep the skeleton visible and retry automatically without an inline error state. | |

**User's choice:** Show error fallback
**Notes:** This prevents an indefinite loading skeleton when a cross-origin iframe is blocked or fails.

**Discussion flow note:** The user chose “More questions” once during Skeleton behavior, then chose “Next area” after the additional questions.

## Claude's Discretion

No new user-deferred decisions were recorded. Technical details remain with the planner/executor as listed in CONTEXT.md: exact flag key and wiring, EN/DE informational copy, schema shape, and implementation mechanics for focus, timers, print CSS, and iframe visibility.

## Deferred Ideas

- Posts + Real-Time Comments remain in Phase 12.
- Audio title omission and localization semantics remain open (`G-11-4`, `WR-04`, `IN-01`).
- Broader player-failure timeout/retry policy beyond the captured error-fallback decision remains open (`WR-01`).
- Remaining technical code-review warnings not selected for discussion remain documented in `11-REVIEW.md`.
