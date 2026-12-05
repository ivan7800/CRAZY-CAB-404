# R02 QA — 2026-12-05

Executed in local container:
- `npm test` — 16 passed, 0 failed.
- `CAB_INLINE=1 CAB_SCREENSHOT=/mnt/data/crazy-cab-r02.png python tests/browser.py` — PASS (2D fallback; no WebGL).
- Mesh count: 527148 vertices, finite attributes. No GPU performance claim.

Regression: old collision assertion at (29,29) was updated because that cell is now an intentional shortcut. An independent test checks all shortcut boundaries and simulates passage through each. 24 destinations reachable from origin under actual collision predicate. Static city layout is shared with the fallback and minimap. No original R01 files changed.

Outstanding: real GPU visuals and FPS, controller/touch, full manual playthrough, physical launch ramps, car pitch/suspension, intelligent traffic and dynamic pedestrians. GitHub publishing not performed.
