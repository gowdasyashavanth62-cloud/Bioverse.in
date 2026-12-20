# Stage 3b Evidence Summary

- **Diff:** `../diffs/patch3b_token_indirection.diff` (`src/App.jsx` Stage 3a `28bf6c4a...` → Stage 3b `efbba6e5...`, 26,903 → 26,939 lines)
- **Frozen hashes & logo:** `hash-verification.txt` (all 3 frozen diagram regions + logo `efa35b30...` UNCHANGED)
- **Production build:** `build-result-stage3b.txt` (`628 modules transformed`, `built in 8.41s`, `PWA precache 16 entries (4083.16 KiB)`)
- **445-state Chromium harness (same-OS Windows, EMPTY allowlist):** `candidate/` + `comparison-results.txt` (`identical: 445 | with unexpected differences: 0 | baseline-skipped: 0`, 0 console errors, 0 overflow diffs). After the `--bv-serif: "initial"` fix in `BV_LEGACY_RESET_VARS`, `biovision` `diagram-center` (all 5 widths) was re-captured (`candidate/summary_biovision_1280_1024_768_390_360_only.json`) and re-compared: `identical: 445 | with unexpected differences: 0`.
- **Live isolation & UI-mode persistence:** `browser-checks.json` (`--bv-orange: ""`, `--bv-serif: ""`, `--bv-t-g600: #0A5C36`, `h1 color: rgb(13, 31, 23)` under simulated Stage 3c overrides; `biovision` ↔ `current` reload persistence verified both ways; `PU Board Questions` border `rgba(10, 92, 54, 0.133) / 1px`; 0 console/page errors).
- **Screenshots:** `screenshots/{ui1_1280_top,ui1_1280_practice,ui1_1280_diagrams,ui2_1280_top}.png`
- **Vitest (94 files / 2,473 tests across 4 chunks):** `vitest-chunk1.txt`..`vitest-chunk4.txt`
  - Chunk 1: 22/24 files, 633/635 tests passed (2 baseline Windows `settle()` timer-tick failures, kept separate below)
  - Chunk 2: 24/24 files, 707/707 tests passed
  - Chunk 3: 24/24 files, 632/632 tests passed
  - Chunk 4: 22/22 files, 499/499 tests passed
- **Separate Windows baseline `backNavigation` verification (`backnav-comparison.txt`, no tests modified):**
  - `backNavigationSession.test.jsx` L46 (`Back never restores screens from a previous session`): reproduced on unmodified Stage 3a (`expected 2 to be +0`, `settle(60ms)` vs 4× 15.625ms Windows timer ticks).
  - `backNavigation.test.jsx` L91 (`navigating while an overlay is open never leaves Back stuck on the closed overlay`): 10 sequential Windows runs each on identical test file (`92634a3f0cdbe7db...`) — **unmodified Stage 3a: `0/10 PASS, 10/10 FAIL`** (`expected 'notes|-|closed' to be 'dashboard|-|closed'`, verified on a full-output Stage 3a run); **Stage 3b: `2/10 PASS, 8/10 FAIL`** (passes on runs 7–8; also passed `19/19` on two earlier runs). Confirmed pre-existing, intermittent Windows `settle(40ms)` timing issue — NOT a Stage 3b regression.
