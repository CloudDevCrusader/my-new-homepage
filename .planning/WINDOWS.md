---
schema_version: 1
open_count: 0
waived_count: 0
fixed_count: 1
total_count: 1
last_updated: 2026-12-28T03:58:10.629Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 12 | deviation | app/components/home/Posts.vue | 80 | HomePosts initially passed the post object to slugOf; fixed to pass post.path in commit 8511ce6. | fixed |  | 2026-12-28T03:58:06.463Z | 2026-12-28T03:58:10.629Z |

````json
[
  {
    "id": 1,
    "kind": "deviation",
    "phase": "12",
    "file": "app/components/home/Posts.vue",
    "line": 80,
    "description": "HomePosts initially passed the post object to slugOf; fixed to pass post.path in commit 8511ce6.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-12-28T03:58:06.463Z",
    "resolved_at": "2026-12-28T03:58:10.629Z",
    "milestone": null
  }
]
````
