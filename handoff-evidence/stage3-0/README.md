# Stage 3-0 — baseline, fixtures and colour report (no production changes)

Everything in this folder lives **outside the BIOVERSE repo**. Nothing in `src/`, `test-src/`, `package.json`, `.env`, migrations or Supabase was touched.

## Contents
| path | what |
|---|---|
| `harness/fixtures.py` | Mocked Supabase (Playwright route interception). All data is fake. |
| `harness/ui_harness.py` | Chromium snapshot tool: computed style + rounded geometry of every element under `#root`, per state; overflow metrics. |
| `harness/compare.py` | Baseline-vs-candidate comparer with allowlist support; exits non-zero on any unexpected difference. |
| `harness/colour_report.py` | Static hard-coded-colour analysis of `src/App.jsx`. |
| `harness/allowlist.empty.json` | Empty allowlist (used for the determinism checks). |
| `harness/allowlist.stage3a.template.json` | Pre-declared, reason-annotated differences expected in 3a (to be filled with DOM path prefixes when 3a exists). |
| `baseline/` | 445 snapshot records (+ gzipped per-state element dumps) of the **Patch 2 build**: UI-2 (54 states x 5 widths) and UI-1 (35 states x 5 widths) at 1280/1024/768/390/360. |
| `frozen-hashes.json` | SHA-256 of the frozen diagram-engine region, `DIAGRAM_DATA`, `normalizeDiagram`, the whole `src/App.jsx`, and the logo. |
| `reports/colour-report.md/.json` | Hard-coded colour inventory. |
| `reports/responsive-baseline.md` | Pre-existing horizontal overflow per state/width/UI. |

## Baseline provenance
Built from the Patch 2 source (`src/App.jsx` sha256 `e992d799…0674`) with fixture env vars so the bundle talks to `https://fixture.test` only:
```
VITE_SUPABASE_URL=https://fixture.test VITE_SUPABASE_ANON_KEY=fixture-anon-key npx vite build --outDir /tmp/dist_baseline --emptyOutDir
```
(The project's own `dist/` and `.env` are not used or modified.)

## Re-running (each later stage)
```
# 1. build the candidate the same way into /tmp/dist_candidate
# 2. capture
BV_PROJECT=<repo path> python3 harness/ui_harness.py --dist /tmp/dist_candidate --out /tmp/cand --modes current biovision --widths 1280 1024 768 390 360
# 3. compare (UI-2 must stay identical apart from allowlisted entries)
python3 harness/compare.py baseline /tmp/cand --mode current --allow harness/allowlist.stageXX.json
```
`--only <scenario ...>` re-captures selected interaction states; `--no-deep` skips them. Requires Python Playwright with Chromium (present in this environment); **no package.json change**.

## What is captured per state
Pages: UI-2 all 25 sidebar pages; UI-1 its 8 nav pages. Interaction states (both UIs unless noted): chapter videos/notes/questions(+answer revealed)/tests(+test running/answered)/Virtual Lab tab, Practice list+revealed, PYQ list+revealed, Quiz Hub + quiz playing/selected, Flashcards browse/flipped/learn, Diagram Center + opened diagram, AI Tutor 4 tabs, Profile + editing, Community feed/post (UI-2 only). 445 records, 0 skipped.
**UI-1 reachability (checked statically and at runtime, bounded):** UI-1's top nav exposes 8 pages. A runtime click-through of every button (first 40 per start page, depth 1, from Home/Practice/Quiz/Progress/Profile/Chapters/Flashcards/PYQ's) additionally reached: 1st/2nd PU syllabus, Game Hub, Diagram Center and AI Tutor. A static search also finds an in-page link to `tests` from `BioVisionHome` (not confirmed at runtime) and a link to `rewardsStore` only from `WeeklyChallenges`. **No path from UI-1 was found** to: Notes, Planner, KCET/NEET Analyzer, Community, Live Classes, Achievements, Leaderboard, Weekly Challenges, Quick Revision, Memory Game, AI Dashboard (this is a bounded search, not a proof). Those components are shared with UI-2, so the UI-2 snapshots cover them; UI-1 baselines for them do not exist and their UI-1 appearance can only be checked by unit-rendering them inside `BioVisionShell`, not by browser navigation.

## Validation of the harness
- **Determinism:** two independent full captures (390px and 1280px, both UIs, 89 states each) compared against the stored baseline: 89/89 and 89/89 identical.
- **Sensitivity (negative control):** a 1-unit change to `T.border` in a scratch copy was detected on the Practice (33 elements) and PYQ (20 elements) pages.
- A first capture was *not* deterministic (snapshot taken before async data finished loading); a DOM-settle wait was added and the baseline re-captured.

## Limitations (stated, not hidden)
- Mocked data only; real-data states, auth flows, uploads, payments and the AI network calls are not exercised. WebGL (Virtual Lab 3D) renders in headless Chromium only as far as it does there; the lab chrome is captured, not the 3D scene fidelity.
- Animations/transitions are disabled and `Math.random` is seeded inside the harness, so animated/random visuals (e.g. Memory Game shuffle, heatmap) are deterministic but not representative of runtime motion.
- Computed-style equality does not prove pixel equality of canvas/SVG artwork; the frozen engine is additionally protected by the source hash.
- UI-1 pages not reachable by navigation (see above) have no UI-1 baseline.
