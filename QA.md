# Ultra Edition 2.0.0-rc.1 QA

Baseline RC.1 run 47508557131 completed successfully (including Pages). Candidate: 86/86 source tests via synchronous V8 adapter, groups 47 and 39; all three Ultra tests repeated after sign-centering fix. 686781 static vertices (budget 750000); initial dynamic 19638 low, 50064 medium, 74634 high. No FPS measured. Portable script parsed, DOM IDs checked. CI now asserts WebGL rather than silently accepting 2D, tests all quality selections, forced fallback and offline, and uploads a real browser screenshot. Shader compilation and real browser visual acceptance pending CI. No hardware FPS, physical controller or mobile validation; no true shadow maps, skeletal animation or imported textures. Original procedural rendering with no runtime dependency. Simulation files unchanged. REA not executed.

# RC.1 CI infrastructure correction — 2026-12-05

GitHub Actions run 47507067772: Node.js 83/83 passed, PNG generation and portable build passed. Playwright package installation passed, but browser setup failed because ubuntu-latest resolved to Ubuntu 26.04, unsupported by the pinned Playwright release. The three browser tests and deployment were skipped, not passed. Pin build/deploy runners to ubuntu-24.04, use Playwright-managed Chromium in CI and wait for roster initialization. All three browser gates remain mandatory. No gameplay changes. Re-run acceptance required.

# R10 QA — 2026-12-05

RC.1: 83/83 synchronous source tests passed using V8 test/assert adapter in two groups (47 + 36). Five new tests cover analog pressure, finite input, incremental free progression and 24,000 simulation steps across 20 vehicle/mode combinations. Portable JS and service worker syntax parsed; UI IDs resolve. R09 Quality and Pages completed successfully. Added Chromium CI gates for modular/offline, standalone and forced 2D. These new browser gates have not been executed in the current environment; CI status must be checked before release acceptance. No physical GPU/mobile/controller tests or audio listening performed. REA guidelines consulted; REA not executed. RC status intentionally retained, no GOLD claim. Traffic fixed circuits and approximate colliders, pedestrian sidewalk-only behavior, procedural graphics, synthesized music and balance remain known limitations.

# R09 QA — 2026-12-05

77/77 synchronous source tests passed using V8 test/assert adapter in two groups; after frame limiter change all eight performance tests passed (78 total source tests). Standalone script parses and UI IDs resolve. Initial camera sample: 87 mesh chunks, 43 visible, 329643/567855 static vertices submitted; dynamic vertices 59826 unculled, 17706 low, 40170 medium. These are geometry counts, not measured FPS. Fixed simulation and frame deadline tested for multiple refresh rates. Offline manifest/cache asset list checked; actual service worker installation and offline/browser acceptance pending. Real Windows/Linux/Steam Deck/mobile and GPU performance still unverified. REA not executed.

# R08 QA — 2026-12-05

70/70 synchronous source tests passed using V8 with minimal test/assert adapter, not Node CLI. Includes 11 new roster, mode, checkpoint, unlock, record and mesh tests. Portable script parsed; all UI IDs resolved; simulated DOM/Canvas initialization, driver selection, free-mode save, unlock and challenge HUD/result checked. Trial route uses 836 m of estimated main-road distance including start. No real browser or physical controller playthrough; challenge balance remains provisional. R07 GitHub Actions completed successfully before R08. REA not executed.

# R07 QA — 2026-12-05

Candidate: 57/57 synchronous V8 source tests passed using minimal test/assert adapter, not Node CLI. After a station-setting guard was added, all ten music tests reran successfully, including a simulated Web Audio graph for pause/mute/resume/track switching. Portable script parsed. R06 GitHub Actions completed successfully before R07. Real audio output, browser autoplay, listening quality and final mix have not been verified. No copied commercial music or external samples; original synthesized instrumental arrangements. REA documentation consulted; REA not executed.

# R06 QA — 2026-12-05

Candidate: 48/48 synchronous V8 source tests passed before winding correction; six visual tests rerun after correcting vehicle and palm normals. Static mesh: 567855 vertices / 20442780 bytes of float attributes; dynamic initial scene: 59826 vertices. No FPS measured. Browser/real GPU visual acceptance pending. REA not executed.

# R05 QA — 2026-12-05

43/43 synchronous source tests passed using V8 with a minimal test/assert adapter (not Node CLI). Portable script parsed. Includes 33 previous tests and ten new stunt tests. The first integration had a syntax error and was rewritten; the first simulation then detected a downhill ramp overshoot in Sunset; vertical launch cap reduced to 6.5 m/s, all four clean normal-speed landings and boosted bounds tests now pass. R04 GitHub Actions completed successfully before R05. Browser, physical controller/GPU, performance and manual stunt balance pending. REA not executed.

# R04 QA — 2026-12-05

33/33 synchronous source tests passed using V8 with a minimal test/assert adapter (not Node CLI); portable script parsed. Includes 23 previous tests and 10 new passenger economy tests, 48 simulated ride completions and all profile/destination combinations. R03 GitHub Actions completed successfully before R04. R04 browser/GPU/manual tuning and CI pending. No new destinations or dialogue voice acting; VIP destinations are existing landmarks. REA not executed.

# R03 QA — 2026-12-05

Executed source tests using V8 with a minimal synchronous test/assert adapter, not Node CLI: 23/23 passed, including 180 simulated seconds of traffic and all R02 regressions. Portable JavaScript parsed successfully. Browser, physical GPU, FPS, controller, touch and full gameplay testing remain outstanding for R03. Traffic follows fixed circuits and yields; no autonomous overtaking or pedestrian street crossing. REA not executed.

# R02 QA — 2026-12-05

Executed in local container:
- `npm test` — 16 passed, 0 failed.
- `CAB_INLINE=1 CAB_SCREENSHOT=/mnt/data/crazy-cab-r02.png python tests/browser.py` — PASS (2D fallback; no WebGL).
- Mesh count: 527148 vertices, finite attributes. No GPU performance claim.

Regression: old collision assertion at (29,29) was updated because that cell is now an intentional shortcut. An independent test checks all shortcut boundaries and simulates passage through each. 24 destinations reachable from origin under actual collision predicate. Static city layout is shared with the fallback and minimap. No original R01 files changed.

Outstanding: real GPU visuals and FPS, controller/touch, full manual playthrough, physical launch ramps, car pitch/suspension, intelligent traffic and dynamic pedestrians. GitHub publishing not performed.
