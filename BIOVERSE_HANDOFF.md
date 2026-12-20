# BioVerse Project Handoff

**This package is the current source-of-truth snapshot for continuing BioVerse development in another Claude session.**

**The next Claude session must inspect this package before making changes and must not assume older project versions are authoritative.** In particular, do not treat the `gowdasyashavanth62-cloud/Bioverse.in` GitHub repository as current — its `src/App.jsx` was found to be roughly 9,000 lines against this package's ~24,600, with zero occurrences of `student_questions`, `reveal_answer`, `get_test_questions`, `session_creation_rate_limited`, or any DG9 code, and only 3 commits total (two one-time file uploads, then a README edit, last dated well before this handoff). **GitHub/Vercel synchronization is deliberately postponed** — see Section 12 — this handoff exists so development can continue from the real current state without waiting on that.

---

## 0. MY VIZZION REDESIGN — CURRENT STATUS (READ THIS FIRST)

*Archive base: `BIOVERSE_handoff_stage3a.zip` (Stages 3b, 3c, 3d, 3e & 3f applied locally; NOT committed, pushed or deployed). Project state = Patch 1 + Patch 2 + Patch 3 stages 3-0, 3a, 3b, 3c, 3d, 3e (all approved) + Patch 3 stage 3f (DONE, awaiting the user's final review/approval). The older sections below (1-14) are historical/still-valid background; where they conflict with this section, this section wins.*

### 0.1 Where we are
| step | status |
|---|---|
| Patch 1 — logo asset, label rename (`BioVizzion-style UI` / `BioVizzion-style UI-2`), tests | DONE, approved |
| Patch 2 — default UI-1 shell redesign (charcoal header, orange rule, `BV` tokens, ivory surface, charcoal footer) | DONE, approved |
| Patch 3 stage **3-0** — baseline snapshots, fixtures, colour report (no production change) | DONE, approved |
| Patch 3 stage **3a** — logo positions (top-left in both UIs) | DONE, approved |
| Patch 3 stage **3b** — colour/token architecture | DONE, approved |
| Patch 3 stage **3c** — palette, typography infra, buttons, shared widgets, AI button, UI-1 Home & footer overlap fix (+ `--bv-t-g600-80: #166534` contrast fix) | DONE, approved |
| Patch 3 stage **3d** — UI-1 learning pages redesign (8 pages) | DONE, approved |
| Patch 3 stage **3e** — UI-1 remaining pages (20 components) & `AITutor` overflow fix (`--bv-ai-minw: 0`) | DONE, approved |
| Patch 3 stage **3f** — `QuestionsView` responsive count-card grid (`useIsNarrow(640)`) in both UIs + final verification | **DONE, awaiting review** |

### 0.2 Architecture & stack (see also Sections 2, 10, 11)
- React 18 + Vite 5 + `vite-plugin-pwa`; **single large file `src/App.jsx` (27,091 lines post-3f; 27,090 post-3e; 26,982 post-3c; 26,939 post-3b; 26,903 at 3a)**; inline JS styles; Supabase over `fetch` (`sb` object); Vitest + jsdom tests in `test-src/`. Env: copy `.env.example` to `.env` (values may be placeholders for tests/build). `.env` is NOT in this archive.
- **Two UI styles**, both rendering the SAME pages through `ActivePage`:
  - **UI-1 "BioVizzion-style UI"** = `BioVisionShell` + `BioVisionNav` + `BioVisionFooter` (+ `BioVisionHome` as its dashboard). **Default.** Mode key `biovision`.
  - **UI-2 "BioVizzion-style UI-2"** = `CurrentShell` + `SidebarWithAI` (green sidebar + topbar) + `Dashboard`. Mode key `current`.
  - `useUiMode()` persists the choice in `localStorage["bioverse-ui-mode"]`; invalid/missing values fall back to `biovision`. The toggle is in `ProfileView`. **Do not change the key or the mode values.**
- **Global tokens `T` and style objects `S`** (≈ line 1094+) are shared by both UIs and all pages. UI-1-only tokens: `BV` / `BV_CSS_VARS` (`--bv-*` CSS variables set only on the UI-1 root `[data-ui="biovizzion"]`). Palette: orange `#FF8C00`, charcoal `#12141A`, ivory `#F5F3EE`, Biology green `#16A34A`.
- `MyVizzionLogo({height})` renders the original image on a `#000` strip: only `height` + `width:auto`, `data-testid="myvizzion-logo"`. Asset `public/brand/myvizzion-logo.png`.
- UI-1 reaches only part of the app through its navigation (8 nav items + in-page links). Pages with no path from UI-1 (bounded search): Notes, Planner, KCET/NEET Analyzer, Community, Live Classes, Achievements, Leaderboard, Weekly Challenges, Quick Revision, Memory Game, AI Dashboard (Tests is linked from `BioVisionHome` statically but was not confirmed at runtime; Rewards Store only from Weekly Challenges). **Do not add navigation.** Those pages are verified in UI-2 browser runs and (from 3c on) by unit-rendering them inside `BioVisionShell`.

### 0.3 Patch 1 & Patch 2 (complete)
- **Patch 1:** original logo copied byte-for-byte to `public/brand/myvizzion-logo.png` (PNG 1220x1159 RGBA, 471,919 bytes, SHA-256 `efa35b306e8e2ecc192e84cb484061a203283c9b4430ca8ea0d02a79f0a4716e`); labels renamed; mobile header adjustments (UI-1 hid the BioVerse wordmark on phones; UI-2 topbar wraps its controls to a second row on phones); SHA-256 + dimension integrity test. NOTE: the user recalled the screenshot as WEBP; the file received by Claude was a genuine PNG (verified) — any earlier-format conversion happened before upload and cannot be verified.
- **Patch 2:** UI-1 shell only: charcoal header with 3px orange rule, orange active nav / "Ask AI" button with charcoal text, ivory page surface, charcoal footer with the PDF tagline, `BV` tokens + `--bv-*` variables, scoped `.bvx-*` hover/focus styles, WCAG-AA contrast test. UI-2 and all pages untouched.

### 0.4 Patch 3 — confirmed design decisions (final brief, all approved by the user)
- **Goal:** redesign UI-1 throughout all student-facing pages after the MY VIZZION KCET Biology PDF interior pages (ivory backgrounds, white question cards, orange Q-number badges/separators, green Biology labels, charcoal hierarchy, spacious readable typography). Patch 3 is DESIGN ONLY.
- **UI-1 branding:** original logo top-left; no BioVerse wordmark/icon; no old right-side logo; footer carries the original logo image (not text) and no BioVerse text. **AI accents** (purple) become charcoal+orange **in UI-1 only**.
- **UI-2:** keep its design (incl. purple AI accents, no footer). Only logo moves: desktop/tablet = top-left of the green sidebar replacing the whole 🧬 BioVerse block; phones = top-left of the horizontal topbar; keep the standalone ✕ drawer-close button and backdrop closing.
- **Typography:** Inter for general UI; **serif for question stems and answer options in UI-1 only** (use `font-family: var(--bv-serif, inherit)` so UI-2 is unchanged). **Buttons:** orange primary with **charcoal `#12141A` text** (white-on-orange fails contrast); visible keyboard focus everywhere.
- **Scope:** all student-facing pages: learning pages, Practice/PYQs, Tests/exams, Flashcards/Quiz Hub, Progress/Profile, Community/rewards, AI tools, Virtual Lab chrome, shared widgets (`XPBadge`, `FloatingAIButton`, `LevelBadge`, …) — widgets restyled in UI-1 only. **Excluded:** admin and authentication screens (report any unavoidable dependency first).
- **Token approach (conditionally approved):** `var(--x, <legacy hex>)` indirection in `T`/`S` with UI-1 setting the variables; UI-2 must keep identical computed styles; preserve semantic success/error/warning colours; do NOT blanket-recolour greens (`T.g25–g500` mix brand and "correct answer" meaning); neutrals (`text*`, `border`, `surface`) and dark brand greens (`g600–g900`) are the remappable group; new role tokens for primary action / accent / Biology green / AI accent. Resolve the six alpha-suffix sites safely (below). If snapshot evidence fails: STOP and investigate.
- **Frozen diagram engine:** source untouched; visually isolated (variable-reset wrapper in `ActivePage` around `DiagramCenter`); Diagram Center's own title/chips keep the legacy look (accepted mismatch).
- **Overflow policy (user decision):** acceptance = **no NEW overflow vs the stage 3-0 baseline**. FIX: Practice count-card grid in BOTH UIs (stage 3f; keep 3 columns on wide screens, wrap on small) and the UI-1 AI Tutor overflow at all tested widths (stage 3e). Everything else already overflowing in UI-2 stays a documented known exception; UI-2 Dashboard at 360px stays a known exception. Do not touch frozen diagram layouts.
- **Reachability policy (user decision):** preserve navigation/routes; add nothing; verify unreachable pages by unit-rendering inside `BioVisionShell` and clearly distinguish browser-tested from unit-rendered pages.
- **Stages (stop for the user's review after each):** 3-0 baseline → 3a logo → **3b token architecture** → 3c palette/typography/buttons/widgets → 3d question & learning pages → 3e remaining pages (incl. UI-1 AI Tutor overflow) → 3f responsive (Practice overflow) + final verification.

### 0.5 Protections (non-negotiable)
No Supabase/database/auth/API/config/env changes; no unrelated bug fixes; no changes to `.env` or `package.json`; no push/commit/deploy; preserve exam scoring, timers, answer reveal, auth, admin, theme switching/persistence; **production code changes only in `src/App.jsx`** (plus `test-src/`, this file, and harness/evidence). Anything needing more scope: stop and ask. Never claim a test/build passed unless it was executed; keep mocked-data browser checks distinct from real-data testing.

### 0.6 Stage 3-0 results (no production change)
Everything lives in `handoff-evidence/stage3-0/` (harness is OUTSIDE the repo; Python Playwright, not a project dependency).
- **Baseline of the Patch 2 build:** 445 captured states, 0 skipped: UI-2 = 54 states x 5 widths, UI-1 = 35 states x 5 widths (1280/1024/768/390/360). Per element: ~45 computed style properties + rounded geometry; plus horizontal-overflow metrics. Mocked Supabase only (`harness/fixtures.py`). Build for the harness: `VITE_SUPABASE_URL=https://fixture.test VITE_SUPABASE_ANON_KEY=fixture-anon-key npx vite build --outDir /tmp/dist_x --emptyOutDir`.
- **Harness validation:** deterministic (two independent full captures at 390px and 1280px, both UIs, 89/89 + 89/89 identical to baseline; a first non-deterministic version was fixed with a DOM-settle wait); sensitivity proven (a 1-unit `T.border` change flagged on Practice/PYQ).
- **Existing suite on the untouched baseline project:** 93 files, 2,463 tests passed; build ok (628 modules).
- **Colour report** (`reports/colour-report.md`): hard-coded literals by audience/bucket; AI-purple sites; the six `T.*`+hex-alpha sites (`${T.g400}55/66`) at lines 9661, 9667, 10302, 15488, 15494, 15571 (Virtual Lab visualiser controls) — valid as long as `T.g400` stays a literal hex; a very large Virtual Lab config data block (`VISUALIZER_CONFIGS`) with ~900 literals lies outside token reach and is data, not chrome.
- **Responsive baseline** (`reports/responsive-baseline.md`): states with horizontal overflow — UI-1: 0/35 @1280, 1/35 @1024, 1/35 @768, 4/35 @390, 4/35 @360; UI-2: 2/54 @1280, 2/54 @1024, 2/54 @768, 13/54 @390, 21/54 @360.

### 0.7 Stage 3a — implementation (in `src/App.jsx`; tests updated)
- UI-1 header: `MyVizzionLogo` is the first item (44px desktop / 34px mobile); BioVerse tile + wordmark removed; old right-side logo removed. `BioVisionFooter({isMobile})`: original logo + tagline "Understand the method. Don’t just memorise the answer." + "Karnataka PU · KCET · NEET" (no BioVerse text).
- UI-2 `SidebarWithAI`: desktop/tablet = logo (44px) as first row replacing the BioVerse block; phones = drawer header holds only the standalone ✕ (`onClose`), backdrop click still closes. UI-2 `CurrentShell` topbar: no logo on desktop/tablet; phones = logo (34px) first item, controls wrap to a second row. No UI-2 footer added.
- Tests: `test-src/myvizzionLogo.test.jsx` rewritten (placement, removed brand text, ✕ + backdrop closing, no UI-2 footer, SHA-256 + dimension lock, label/persistence contract); `bioVizzionShellDesign.test.jsx` adjusted (header lookup, no BioVerse text in footer).

### 0.8 Stage 3a — verification status
**Executed and passed (evidence in `handoff-evidence/stage3a/` and `handoff-evidence/test-results/`):**
- Full existing suite on the 3a code: 93 files / **2,462 tests passed** (run via `npx vitest run` in four file-chunks: 688+659+642+473).
- Production build (`npx vite build --outDir /tmp/...`): 628 modules, built; PWA precache 16 entries (4,081.48 KiB); logo in output has the same SHA-256.
- Harness comparison vs the stage 3-0 baseline within documented allowlists: UI-2 54/54 at each of 1280/1024/768/390/360 and UI-1 35/35 at each width (445 states, 0 unexpected differences); overflow identical in all 445 states (0 worse, 0 better); 0 console/page errors.
- Frozen engine hashes and logo SHA-256 unchanged (`harness/verify_frozen.py`).
- Browser measurements at 5 widths (Chromium, mocked fixture): logos untouched (no filter/transform, aspect 1.0526), correct positions, no extra logos; UI-2 phone drawer: header = only ✕, ✕ closes, backdrop closes (390 and 360).
**NOT verified / limitations (do not claim otherwise):** real Supabase data (all browser checks used mocked fixtures); any browser other than headless Chromium (Safari/iOS/Firefox/real devices); keyboard/screen-reader behaviour (the drawer ✕ has no accessible name — pre-existing); screenshots exist only for 1280/768/390 (measurements cover all five widths); the UI-2 phone topbar subtree was compared by an allowlisted "structure" rule rather than path-matched styles (covered by unit tests, measurements, screenshots); PWA/service-worker behaviour with the new precached logo on a device; the full suite was run in four chunks (not as one `npm test` invocation) and the known flaky `prokaryoticCellExam` test (Section 13) passed in this run — it was not re-run in isolation; UI-1 pages unreachable by navigation were not browser-checked in UI-1 (3a changed shells only).
**Observed, not fixed (pre-existing since Patch 2):** the purple shared floating AI button overlaps the right end of the UI-1 footer when scrolled to the bottom (candidate for 3c). **Side effects of the approved changes:** UI-2 desktop page content sits 14-18px higher (topbar no longer holds the 44px logo); UI-1 header is 16px shorter at ~1024px (nav no longer wraps); UI-2 sidebar content shifted 11px down on desktop (15px up in the phone drawer).

### 0.9 Known overflow issues and exceptions (from the baseline; none introduced by Patch 3)
- **To FIX:** Practice count-card grid (`QuestionsView`: `repeat(3,1fr)` with padded cards) — UI-1 22px @390 / 52px @360; UI-2 52px @390 / 82px @360 (stage 3f, both UIs). UI-1 AI Tutor (all AI sub-tabs): 107px @1024, 47px @768, 425px @390, 455px @360 (stage 3e).
- **Known exceptions, do NOT fix:** UI-2 Dashboard @360 (3px); UI-2 AI Tutor even @1280 (137px) and 393/333/455/485px at the narrower widths; UI-2 @390 also: Community, AI Dashboard, KCET/NEET Analyzer, Quick Revision, Rewards Store, Weekly Challenges (+ their sub-states); 21 UI-2 states @360. Full per-state table: `handoff-evidence/stage3-0/reports/responsive-baseline.md`.
- Other known items: UI-2 "🔥 Daily" button calls `handleNav("challenge")`, a page that does not exist (pre-existing, untouched).

### 0.10 Frozen diagram engine protections
- FROZEN (never edit): the marker-delimited region from the `DIAGRAM ASSETS (SVG)` banner (line 17202) through the end of `DiagramCenter` (line 20157; next section starts at `function NotesView`) — SVG assets, mode components incl. `ExamMode`/`IdentifyMode`, `DiagramGame`, `DiagramCenter`; plus `DIAGRAM_DATA` (lines 106-923) and `normalizeDiagram` (lines 931-951). Line numbers shift only if code is added ABOVE them; the hashes are over the marker-delimited text.
- SHA-256 at 3a: engine `97e05ddd14dc173e960139e7378e9d4dfe87dab2f0a0678b5e2226b7b9ffd0ba`; `DIAGRAM_DATA` `7ff4a81db2716c9b6ba09918ad672b144f9f634bbe7b97e126f2caf7e91d247b`; `normalizeDiagram` `1c928d686378197ab10c47a40ee1f36c67cea66e69937e25884f765c57b92ca9`. Verify with `python3 handoff-evidence/stage3-0/harness/verify_frozen.py src/App.jsx public/brand/myvizzion-logo.png handoff-evidence/stage3-0/frozen-hashes.json` (exit 0 = unchanged).
- Stage 3b must ADD a repo test that hashes this region, and wrap `<DiagramCenter/>` (from `ActivePage`, outside the frozen text) in a scope element that resets every `--bv-*` variable to its legacy value, so the engine renders identically in both UIs. The ~50 diagram test files must keep passing.

### 0.11 Stage 3c status (DONE, awaiting review) & next planned stage (3d)
Stage 3b is officially approved. Stage 3c (UI-1 palette/typography/buttons/widgets, `BioVisionHome` redesign, `FloatingAIButton` charcoal+orange restyle, `BioVisionFooter` clearance fix, `--bv-role-accent-text` / `--bv-role-ai-*` / `--bv-xp-*` / `--bv-level4-*` variables with legacy resets) is implemented — see Stage 3c notes at the end of this file. **Do NOT start Stage 3d until the user explicitly approves Stage 3c.**

### 0.12 Corrections to older sections
`App.jsx` is now 26,939 lines (was 26,903 at Stage 3a; Section 2's ~24,600 is historical). Section 9's "1215/1215, 50 test files" is historical: at Stage 3a the verified suite was 93 files / 2,462 tests; after Stage 3b additions/restorations the suite is **94 files / 2,473 tests** (note: on Windows, `backNavigationSession.test.jsx` line 46 and intermittently `backNavigation.test.jsx` line 91 hit pre-existing `settle(40/60ms)` vs Windows 15.625ms timer-tick failures — reproduced identically on unmodified Stage 3a source). `README.md` is an older document written during Supabase hardening; treat THIS handoff as authoritative. Supabase project ref `nvbaykuuxjzjeafpoexi` appears in docs/tests as a public identifier (no keys are in the archive).

### 0.13 How to run & verify (from the project root)
```
cp .env.example .env && npm ci          # or npm install
npm run sync:test-source                  # regenerates test-src/AppUnderTest.jsx (also runs as `pretest`)
npx vitest run --config vitest.config.ts  # full suite (long; run in file chunks if the shell has a time limit)
npx vite build --outDir /tmp/dist_check   # production build without touching dist/
```
Browser/computed-style harness: see `handoff-evidence/stage3-0/README.md` (needs Python Playwright + Chromium; set `BV_PROJECT` to the repo path).

### 0.14 Working protocol with the user (Yashu)
One stage at a time; stop and wait for explicit approval; short replies (2-5 lines) unless a full report is requested; be honest about failures and unverified checks; no commits/pushes/deploys; Claude has no access to the user's Supabase — SQL/code is handed over for the user to run.

---

## 1. Project purpose

BioVerse is a Karnataka PU (Pre-University) Biology learning platform targeting KCET/NEET exam preparation. It combines a Diagram Center (interactive labeled-diagram games), a Virtual Biology Lab, an AI Tutor, a Notes/PDF library, and Supabase-backed gamification (XP, streaks, achievements, tests/results) and Question Bank features, built on a React + Vite frontend with a Supabase backend (Auth, Postgres, Storage, Edge Functions).

## 2. Current architecture

- **Frontend**: a single large React component file, `src/App.jsx` (~24,600 lines), compiled via Vite. Entry point `src/main.tsx` mounts the app (wrapped in `React.StrictMode`). `src/pwa/InstallPrompt.jsx` and `src/pwa/usePWAInstall.js` implement the PWA install prompt.
- **Build tool**: Vite 5, with `vite-plugin-pwa` (PWA/service worker generation) and `vite-plugin-singlefile` (optional single-file HTML export — see Section 11).
- **Styling**: inline JS style objects (a `T` theme-token object and an `S` shared-styles object defined in `App.jsx`); no Tailwind or shadcn/ui.
- **Supabase integration**: a single `sb` object in `App.jsx` (around line 806) wraps all Supabase REST/Storage/Auth/RPC calls (fetch-based, using `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`). `supabase/migrations/` holds SQL schema/RLS/storage-bucket/security-hardening scripts; `supabase/functions/ai-tutor/index.ts` is a Deno Edge Function for the AI Tutor (uses the `GEMINI_API_KEY` secret, set in the Supabase project, never in frontend code).
- **PWA**: configured via `VitePWA({ registerType: "autoUpdate", ... })` in `vite.config.ts`.
- **AI Tutor**: client-side UI in `App.jsx` calls the `ai-tutor` Edge Function, which calls the Gemini API server-side.
- **Diagram Center**: see Sections 3–7.
- **Virtual Labs**: a Three.js/`@react-three/fiber`/`@react-three/drei`-based 3D module in `App.jsx`, separate from the 2D SVG Diagram Center. Phase 3 (a proper `WebGLRenderer`-based 3D viewer, as opposed to `three.core.min.js` which lacks it) was investigated but not completed — see Section 13.
- **Notes/PDF architecture**: teacher/admin-uploaded PDFs live in a private Supabase Storage bucket (`notes-pdfs`). `PdfPageRenderer` dynamically imports `pdfjs-dist` (pinned to `3.11.174` — see Section 13) and rasterizes each page to a PNG data URL, device-pixel-ratio aware. `NotesPdfPanel`, `ConnectedNotesTab`, and `NotesView` all use this.
- **Gamification**: `game_sessions`, `users.xp`/`streak`/`last_active_at`, `achievements`/`user_achievements`, driven entirely through four SECURITY DEFINER RPCs (`start_game_session`, `submit_game_session`, `award_xp`, `unlock_achievement`) — no client-writable XP/streak/session path exists. See Section 8.
- **Question Bank / Tests**: students read questions through the `student_questions` view (no answer key) and reveal answers only via the `reveal_answer` RPC, gated on having actually attempted that question in a completed game session. Tests are server-delivered (`get_test_questions`) and server-graded (`submit_test`), which also inserts the `results` row itself. See Section 8.

## 3. Diagram Center status

All 9 diagrams share one generic engine (`DiagramGame` / `DiagramCenter`). dg1–dg8 each have all 5 interactive game modes (Explore, Label the Diagram, Find Mismatched Labels, Identify the Structure, Exam Challenge) plus Important Points. **dg9 now also has all 6** (see Section 6) — DG9 is COMPLETE and FROZEN.

| id | title | level | chapter | category | structures | XP |
|---|---|---|---|---|---|---|
| dg1 | Animal Cell Structure | Both | Cell: The Unit of Life | Cell | 7 | 50 |
| dg2 | Human Heart | 2nd PU | Body Fluids and Circulation | Human Anatomy | 7 | 60 |
| dg3 | Leaf Cross Section | 1st PU | Anatomy of Flowering Plants | Plant Anatomy | 6 | 45 |
| dg4 | DNA Double Helix | 1st PU | Molecular Basis of Inheritance | Genetics | 7 | 55 |
| dg5 | Flower Structure | 1st PU | Sexual Reproduction in Flowering Plants | Reproduction | 7 | 45 |
| dg6 | Ecosystem Pyramid | 1st PU | Ecosystem | Ecology | 5 | 45 |
| dg7 | Prokaryotic Cell | 1st PU | Chapter 8: Cell: The Unit of Life | Cell Biology | 8 | 55 |
| dg8 | Plant Cell | 1st PU | Ch 8 Cell: The Unit of Life | Cell Biology | 11 | 60 |
| **dg9** | **T.S. of a Dicot Root** | **1st PU** | **Ch 6 Anatomy of Flowering Plants** | **Plant Anatomy** | **9** | **65** |

No `dg10` exists yet. Do not start it without an explicit task.

## 4. Diagram Game Engine

The engine is fully generic and diagram-agnostic — **no diagram should ever need its own per-mode logic or per-diagram conditional**. This was re-verified for dg9 by explicit "source-level reusability check" tests in every one of its mode test files (asserting the relevant mode function's source contains no dg9/structure-name-specific strings).

- `normalizeDiagram(diagram)` — passes through an already-normalized `DIAGRAM_DATA` entry (id, title, level, chapter, category, description, `image: {type, component}`, `xpReward`, `importantPoints[]`, `structures[]`).
- Each `structures[]` entry has: `id`, `name`, `shortDescription`, `explanation`, `position: {xPct, yPct}`, `labelPosition: {xPct, yPct}`, `quiz: {acceptableAnswers: [...]}`.
- `DIAGRAM_SVG_COMPONENTS` — a string-keyed registry mapping `image.component` (e.g. `"dicotRoot"`) to its SVG renderer (e.g. `DicotRootSVG`). Every renderer shares the same generic interaction prop contract: `selectedId`, `onSelectStructure`, `lockedIds`, `flashId`/`flashType`, `onDropStructure`, `dropEnabled`.
- `DiagramGame` — renders the mode tab bar and the active mode component (`ExploreMode`, `LabelMode`, `MismatchMode`, `IdentifyMode`, `ExamMode`, `ImportantPointsMode`), all driven purely by the normalized diagram object.
- Generic per-mode data builders: `buildMismatchChallenge(structures)`, `buildIdentifyQuestions(structures)`, `buildExamOrder(structures)`, `normalizeExamAnswer(s)`.
- `shuffleArray(arr)` — the shared Fisher-Yates helper used by all of the above.
- **A known, harmless characteristic**: `LabelMode`/`MismatchMode`/`IdentifyMode`/`ExamMode` each compute their initial state twice on mount (once via `useState(lazyInitializer)`, once again via a mount-time `useEffect(() => resetGame(), [diagram.id])`) — the second computation is what's actually rendered. Any deterministic RNG-mocking test must pad past the first (discarded) invocation — see Section 5.
- `buildMismatchChallenge` invariant for a diagram with `n` structures: `mismatchCount = min(max(2 + floor(random()*(n-2)), 2), n-1)`, always in `[2, n-1]` — guaranteed, not just probabilistic.

## 5. Important architecture / testing rules (apply to any future diagram, DG10+)

- **Structure IDs are the invariant, not names.** Structure *names* are not guaranteed globally unique across diagrams (e.g. more than one diagram has a structure literally named "Epidermis") — never write a test asserting "no other diagram has this name"; assert on IDs and on the diagram's own known set instead.
- **Test-first, minimal production changes.** For each new diagram/mode, first write tests against the existing generic engine; only touch production code if a genuine, proven bug is found. Every one of DG9's 6 modes (Foundation through Exam) required **zero** production changes beyond the diagram's own data/SVG — the generic engine already supported it in every case.
- **Deterministic randomness for coverage guarantees, never coupon-collector sampling.** Where the engine's randomness is Fisher-Yates-based (`shuffleArray`), mock `Math.random` with a hand-derived sequence to force a specific outcome (e.g. force structure `k` into the Q1 slot) rather than mounting repeatedly and hoping to observe all outcomes. Account for the double mount-invocation (Section 4): pad the mocked sequence with `callsPerInvocation` throwaway values first. `callsPerInvocation` for `IdentifyMode` is `(n-1) + n*((n-2)+(numChoices-1))` (order shuffle + per-question distractor shuffle + choice-order shuffle); for `ExamMode` it's just `(n-1)` (order shuffle only, no choices).
- **This is exactly why one test remains genuinely flaky and un-fixed** — `prokaryoticCellExam.test.jsx`'s "every structure is independently reachable as a target (sampled across sessions)" test still uses the old probabilistic sampling pattern (`for i<25 && seen.size<TOTAL`), not the deterministic technique. It was explicitly left untouched per prior instruction; see Section 13.
- **Exact XP validation, never broad regex.** Never assert with `/XP/i` — "Explore" contains the substring "xp". Use precise selectors, or query the specific XP text node and check its parent's full `textContent` (since "XP earned: **65**" is split across sibling DOM nodes by the `<strong>` tag).
- **Watch for glyph mismatches.** Some buttons use a real arrow character `→` (U+2192), not ASCII `->`; the Question/Score line uses a real middot `·`, not ASCII `-` or `?`. Get exact literals from the source via a raw Python read (not a terminal `iconv`-transliterated view, which silently mangles emoji/glyphs into `?`) before hardcoding any button-text assertion.
- **Mobile (390px), narrow-desktop (1024px), and desktop (1440px)** validation for every mode, tap-only interaction, explicit no-horizontal-overflow checks.
- **Accessibility**: real `<button>`s with meaningful names; selected/completion state as real queryable text/attributes, not color alone.
- **Regression protection**: every new diagram/mode test file explicitly checks the immediately-preceding diagrams' structure counts/XP and that the generic mode still loads for dg1–dg8.

## 6. DG9 — T.S. of a Dicot Root (COMPLETE and FROZEN)

- 9 structures (exact ids/names — **do not rename**): `epidermis` (Epidermis), `cortex` (Cortex), `endodermis` (Endodermis), `pericycle` (Pericycle), `xylem` (Xylem), `phloem` (Phloem), `cambium` (Cambium), `pith` (Pith), `lateralRoot` (Lateral Root).
- XP = 65. 10 Important Points (dicot root organization, epidermis, cortex, endodermis/Casparian strips, pericycle, radial xylem/phloem arrangement, cambium, pith, lateral roots).
- SVG: `DicotRootSVG`, registered as `dicotRoot` in `DIAGRAM_SVG_COMPONENTS` — pure inline SVG (`viewBox="0 0 100 100"`), concentric zones (epidermis ring → cortex fill → dashed endodermis ring → pericycle ring → radial vascular cylinder with a 4-arm star xylem, 4 phloem patches, 4 cambium arcs, small central pith) plus one lateral root emerging outward through the cortex/epidermis.
- All 6 modes complete, each via the generic engine with **zero production changes**:

| Mode | Focused tests | 3-run stability | Notes |
|---|---|---|---|
| Foundation | 78/78 | yes | data/SVG/registry integrity |
| Explore | 22/22 | yes | all 9 structures individually reachable, cross-structure isolation, XP-safety |
| Label the Diagram | 30/30 | yes | drag+tap placement, full mismatch matrix, exact 65 XP, Play Again |
| Find Mismatched Labels | 31/31 | yes | permutation validity, mismatch-count invariant (2–8, guaranteed not sampled), cycle decomposition proving both transpositions and longer cycles occur naturally |
| Identify the Structure | 30/30 | yes | deterministic RNG-forced Q1 coverage (all 9), 4-choice distractor validation |
| Exam Challenge | 50/50 | yes | deterministic RNG-forced Q1 coverage (all 9, no sampling loop), full answer-safety matrix (case/whitespace/substring/prefix/suffix/empty rejection) per structure |

Each mode's dedicated test file lives at `test-src/dicotRoot<Mode>.test.jsx` (`dicotRootFoundation`, `dicotRootExplore`, `dicotRootLabel`, `dicotRootMismatch`, `dicotRootIdentify`, `dicotRootExam`).

## 7. DG7 / DG8 (unchanged, still frozen)

- **DG7 Prokaryotic Cell**: 8 structures (`capsule`, `cellWall`, `plasmaMembrane`, `cytoplasm`, `nucleoid`, `ribosomes`, `plasmid`, `flagellum`), XP 55, 6 Important Points. All 5 modes complete via the generic engine.
- **DG8 Plant Cell**: 11 structures (`cellWall`, `plasmaMembrane`, `cytoplasm`, `nucleus`, `nucleolus`, `chloroplast`, `centralVacuole`, `mitochondrion`, `endoplasmicReticulum`, `golgiApparatus`, `ribosomes`), XP 60, 8 Important Points. All 5 modes complete via the generic engine.
- Both were reconfirmed unmodified as part of every DG9 mode's regression checks in this session (structure counts, XP values, and that their own modes still load).

## 8. Supabase security hardening (Steps 1–7B, all live and verified)

A full read-only audit of the **live** Supabase project (`nvbaykuuxjzjeafpoexi`) found the live database had drifted significantly ahead of the repo's migration files (many tables/functions/policies existed live with no corresponding migration). Hardening proceeded as a sequence of small, individually-verified, rolled-back-tested checkpoints against the live project — nothing here was ever run against a placeholder/local database. All of the following are **currently live**:

1. **`update_user_xp(uuid,integer)`** — EXECUTE revoked from `anon`/`authenticated` (was an unguarded SECURITY DEFINER XP-write path the frontend never called).
2. **`notifs_own`** RLS policy dropped from `notifications` (allowed anyone to mutate broadcast notifications).
3. **`posts_auth_write`/`replies_auth_write`** RLS policies dropped from community tables (allowed authenticated users to post as another author).
4. **`users`** broad profile-read policy replaced with a narrow **`public_profiles`** view (`id`, `full_name`, `avatar_url` only) — students can no longer read other users' email/phone/role/XP/etc.
5. **`questions`** — anonymous read access removed (5A), then, after building the safe student-facing layer, the remaining authenticated-read policy was replaced with a staff-only one (`questions_select_staff`, using `is_teacher_or_admin()`). Students now read questions only through:
   - **`student_questions`** view (no `correct_answer`/`explanation` columns)
   - **`reveal_answer(p_question_id)`** RPC — returns the answer only if the caller is staff, or has a completed `game_sessions` row containing that question with a real (non-empty) submitted answer for it
   - **`get_test_questions(p_test_id)`** RPC — server-selects a test's question set (from `test_questions` if populated, else the chapter's questions ordered `created_at, id`, limited to `total_questions`), no answer key
   - **`submit_test(p_test_id, p_answers, p_time_taken)`** RPC — grades server-side and inserts the `results` row itself; ignores injected question IDs, client-supplied score, and any answer for a question outside the test's own set
6. **`results`** — `results_own`/`results_insert_own` (direct student write access) dropped; students can now only `SELECT` their own rows (via `submit_test`'s SECURITY DEFINER insert, since RLS is not forced).
7. **XP/game-session farming hardening (Step 7B)**:
   - `protect_sensitive_user_columns` trigger extended to also block direct student writes to `users.last_active_at` (previously only `role`/`xp`/`streak`/`subscription_plan` were protected — this was the direct cause of a streak-farming exploit found in the Step 7A audit).
   - `start_game_session` gained a server-side creation rate limit: max 10 new sessions per student per 10-minute rolling window (via the existing `idx_game_sessions_student(student_id, created_at DESC)` index — no schema change), raising `session_creation_rate_limited` when exceeded. This reduced (but, honestly, does not fully eliminate — see Section 13) answer-reveal farming from ~99% question-bank exposure in one attempt to ~27% per 10-minute window.
   - `unlock_achievement` tightened: `first_challenge` and `bio_explorer` now require `score >= 1` on the qualifying session(s), not merely `status = 'completed'` (a zero-correct session no longer earns these). `streak_7`, `speed_demon`, `top_10` were left unchanged — they already gate on real performance or are covered by the `last_active_at` fix above.
   - `submit_game_session` gained lazy session expiry: an `in_progress` session older than 24 hours (by `started_at`) can no longer be submitted (`session_expired`), with no background job and no accidental deletion of session history.
   - Two small frontend catch-block additions in `src/App.jsx` (`QuizPlayer`'s start/finish handlers) map `session_creation_rate_limited`/`session_expired` to friendly user-facing messages — the security mechanism itself is entirely server-side.

`award_xp(p_session_id)`, `start_game_session`/`submit_game_session`'s core grading logic, and `results`' staff/admin policies were never modified beyond what's listed above. `service_role` retains full bypass-RLS access throughout, as intended.

## 9. Latest full checkpoint (this session)

```
DG9 Exam:      50/50, 3 consecutive clean runs
Full suite:    1215/1215, 50 test files — clean on the first of two consecutive
               full-suite runs; the known prokaryoticCellExam.test.jsx flaky
               test (Section 13) reappeared on the second run, confirmed
               genuinely flaky (not a regression) by 3x isolated reruns of
               just that file (2/3 clean, 1/3 the same known failure)
Build:         clean, 628 modules (npm run build)
Production changes across all of DG9 (Foundation through Exam Challenge): NONE
  beyond DG9's own new data/SVG/registry entry added during Foundation --
  every mode after that required zero further production changes.
```

## 10. Environment setup

```bash
# REQUIRED FIRST STEP — the app will not run/build/test without this.
cp .env.example .env
# Values do not need to be real for the test suite (no live network calls
# in tests), but must be non-empty strings.

npm install
npm run dev              # development server
npm run test              # full suite (vitest run --config vitest.config.ts)
npm run test:watch        # watch mode
npx vitest run test-src/<file>.test.jsx   # one focused file
npm run build              # production build (dist/), 628 modules
npm run build:singlefile   # single self-contained HTML (dist-singlefile/) --
                            # see Section 13 for the pdfjs/ folder caveat
npm run preview
```

## 11. Environment variables

Names only — no values are included in this package.

| Variable | Where used | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | frontend (`import.meta.env`) | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | frontend (`import.meta.env`) | Supabase anon/publishable key |
| `GEMINI_API_KEY` | `supabase/functions/ai-tutor/index.ts` (Deno Edge Function, server-side) | Set as a Supabase Edge Function secret — never in frontend code |

## 12. Supabase & deployment status

- Project reference: `nvbaykuuxjzjeafpoexi` (project URL `https://nvbaykuuxjzjeafpoexi.supabase.co`) — safe to expose, this is a public identifier, not a secret.
- Schema/RLS/storage/hardening migrations: `supabase/migrations/` (`01_core_schema.sql` through `09_ai_tutor_rate_limit.sql`, including `03_rls_policies.sql`; no `README_MISSING_03.txt` is present in this archive). **Note**: these numbered files are manual-run SQL scripts, not files tracked by the Supabase CLI's real migration history (5 separate timestamp-named entries, predating this folder) — this is a pre-existing gap, not something introduced this session, and applies to every migration file in the folder.
- Edge Functions: `supabase/functions/ai-tutor/`.
- No service-role key, anon key value, or any other secret is included anywhere in this package.
- **GitHub/Vercel deployment is currently postponed.** The known repository (`gowdasyashavanth62-cloud/Bioverse.in`) was audited and found to be a stale, much older snapshot of the app (see the warning at the top of this document) — it is unclear whether it's even the repository Vercel's production deployment actually builds from. No new repository was created and the existing one was not overwritten. **This must be resolved (confirm the real deployment source, or get push credentials to it) before any GitHub/Vercel sync is attempted** — do not guess or force a push in a future session without first re-confirming this.

## 13. Known issues (genuine, not hidden)

- **`prokaryoticCellExam.test.jsx`'s "every structure is independently reachable as a target (sampled across sessions)" test is genuinely, currently flaky.** It uses probabilistic sampling (`for i<25 && seen.size<TOTAL`) rather than the deterministic RNG-forcing technique used everywhere else in the same file and in every DG9 mode test. Reconfirmed this session: failed on one of two full-suite runs, and failed 1 of 3 isolated single-file reruns. Left untouched per explicit prior instruction ("do not weaken or alter that unrelated test"). The fix (when authorized) is straightforward: apply the same deterministic technique already proven in that same file's other target-coverage test.
- **Answer-reveal farming is slowed, not eliminated** (Section 8, Step 7B). A script working continuously across many 10-minute windows could still approach high question-bank coverage over roughly an hour. No true daily/session cap or reveal-attempt ledger exists yet.
- **`speed_demon`/`top_10` achievements** were not touched in the Step 7B tightening — they already gate on real performance (an 80%+ ratio, or leaderboard rank) so no change was justified, but they weren't independently re-audited this session either.
- **Important Points mode has dedicated test coverage for only dg2/dg3/dg4 and dg9** among the original set — dg7/dg8's `importantPoints` data is verified (6 and 8 points respectively) but neither has a dedicated test file exercising the mode's actual rendered UI the way the other 5 modes do.
- **`pdfjs-dist` is intentionally pinned to `3.11.174`** — v4+ ships an ESM-only worker with unreliable real-Android-WebView/PWA support. Do not upgrade without re-verifying on a real device.
- **The single-file HTML export is not a pure single file**: `public/pdfjs/` (fonts/cmaps) and `public/icons/` are copied as separate folders alongside `index.html` even in singlefile mode. For manual/offline use, ship all three together.
- **No TypeScript type-checking or lint script** exists in `package.json` (`tsconfig*.json` files are present but unused by any script). `vite build` (esbuild) is the only build-time check.
- **Virtual Lab Phase 3** (a proper `WebGLRenderer`-based Three.js viewer) was investigated but not implemented — `three.core.min.js` was confirmed to lack `WebGLRenderer`, `three.module.js` has it; this work was paused in favor of the security hardening in this session and has not been resumed.
- This project has never been verified on an actual physical device or real browser by Claude — verification is at the automated-test (jsdom/Vitest) and build level only. Device/browser testing remains the user's responsibility.

## 14. Handoff rules

**This package is the current source-of-truth snapshot for continuing BioVerse development in another Claude session. The next session must inspect this package before making changes and must not assume older project versions (including the GitHub repository — see Section 12) are authoritative.**


---

## MY VIZZION redesign -- Patch 1 notes (logo, labels, known issues)

**Logo asset (protected).** `public/brand/myvizzion-logo.png` is the original supplied file, copied byte-for-byte (PNG, 1220x1159, RGBA, 471,919 bytes, SHA-256 `efa35b306e8e2ecc192e84cb484061a203283c9b4430ca8ea0d02a79f0a4716e`). It must never be recreated, converted, re-encoded, cropped, recoloured or filtered. `test-src/myvizzionLogo.test.jsx` enforces the hash and dimensions. Changing the logo requires explicit approval and a matching hash update.

**UI labels.** "BioVizzion-style UI" (default, mode `biovision`) and "BioVizzion-style UI-2" (mode `current`). Storage key `bioverse-ui-mode` and the mode values are unchanged.

**Mobile header adjustments (approved).** UI 1 hides the "BioVerse" wordmark text on phones (icon stays). UI 2's topbar wraps its controls to a second row on phones so the logo keeps the top-right corner.

**KNOWN ISSUE -- UI-2 horizontal overflow at 360px (open).** At a 360px viewport the UI-2 shell scrolls ~4px sideways (scrollWidth 364). Measured in Chromium: the header itself fits; the cause is the Dashboard page body (padding + grid min-widths) inside the UI-2 layout. This predates Patch 1 and is not yet fixed. UI 1 shows no overflow at 360/390/768/1280.

**KNOWN ISSUE -- UI-2 "Daily" button** calls `handleNav("challenge")`, which has no matching page (pre-existing, untouched).

---

## MY VIZZION redesign -- Patch 2 notes (default BioVizzion-style UI shell)

**Scope.** Only the default UI's shell was redesigned (header, nav, mobile menu, page surface, footer). Shared pages, `BioVisionHome` content, global `T`/`S` tokens, and the whole UI-2 shell are untouched. Page-level restyling is Patch 3.

**Tokens.** `BV` (and `--bv-*` CSS custom properties on the `[data-ui="biovizzion"]` root) in `src/App.jsx`: orange `#FF8C00`, green `#16A34A`, charcoal `#12141A`, ivory `#F5F3EE`. Scoped to UI 1 only; never merged into global `T`.

**Shell.** Charcoal header with 3px orange rule (logo tile blends with the dark strip); active nav = orange with charcoal text (AA contrast, tested); Ask AI = orange CTA; ivory page surface; charcoal footer with the PDF tagline. Hover/focus styles use scoped `.bvx-*` classes.

**Logo.** Unchanged (SHA-256 lock still passes).

**Open issues carried forward.** UI-2 4px overflow at 360px (Dashboard body); UI-2 "Daily" -> nonexistent `challenge` page; shared pages still use the old green/white palette inside the ivory shell (Patch 3); `FloatingAIButton` and `XPBadge` are shared components and keep their purple/amber colours.

---

## MY VIZZION redesign -- Patch 3 stage 3a notes (logo positions) -- approved scope

**Done (3a only; 3b-3f not started).**
- UI 1 (BioVizzion-style UI): original logo is the first item at the top-left of the header (44px desktop / 34px mobile); the BioVerse tile + wordmark and the old right-hand logo were removed. The charcoal footer now carries the original logo (same sizes), the PDF tagline and "Karnataka PU · KCET · NEET" (no BioVerse text).
- UI-2 (BioVizzion-style UI-2): desktop/tablet (>=768px) logo is the first row at the top-left of the green sidebar, replacing the entire BioVerse block; phones: logo is the first item of the horizontal topbar and the drawer header keeps only the standalone close button (backdrop click still closes). No footer was added. The topbar no longer carries a logo on desktop/tablet.
- Logo asset unchanged (SHA-256 lock test + `harness/verify_frozen.py`). Frozen diagram-engine hashes unchanged.

**Known baseline exceptions (documented, NOT fixed by 3a; acceptance rule = no new overflow vs the stage 3-0 baseline).** See `stage3-0/reports/responsive-baseline.md`. To be fixed later per approval: Practice grid in UI-1 and UI-2 (3f) and the UI-1 AI Tutor (3e). Left as-is: UI-2 Dashboard at 360px and every other UI-2 overflow in the baseline.

**Open observation (pre-existing since Patch 2, not changed in 3a).** The shared floating AI button (fixed bottom-right, purple) overlaps the right-hand footer caption / tagline when the page is scrolled to the bottom. Candidate for 3c (shared widget restyle).

**Verification assets.** `stage3-0/harness/*` (snapshot/compare/verify), allowlists `allowlist.stage3a.{desktop,mobile,ui1}.json`, `handoff-evidence/stage3a/browser-measurements.json`.
**UI-1 reachability reminder.** Pages with no path from UI-1 navigation are verified in UI-2 browser runs and by unit-rendering inside BioVisionShell (from 3c onward).

---

## MY VIZZION redesign -- Patch 3 stage 3b notes (token architecture) -- awaiting review

**Implemented (`src/App.jsx` + tests; zero visual change; no Stage 3c overrides).**
- Converted remappable `T` tokens (`g600`–`g900`, `surface`, `text`, `textMid`, `textLight`, `textFaint`, `border`) to `var(--bv-t-*, <exact legacy hex>)` to avoid colliding with existing `BV_CSS_VARS` (`--bv-border`, `--bv-ink`, etc.). Kept `g25`–`g500`, `bg` (0 usages), `purple`, `blue`, `amber`, `red`, `sky` as literal hex values.
- Added `BV_ROLES` (primary action, accent, Biology green, AI accent, input surface, `--bv-serif`) with exact legacy fallbacks and `BV_LEGACY_RESET_VARS` (`--bv-serif` explicitly `"initial"` so it cannot inherit from `[data-ui="biovizzion"]`, plus all `BV_CSS_VARS` keys reset to `"initial"`).
- Updated 4 `S` entries (`S.btnPrimary`, `S.btnOutline`, `S.input`, `S.pBar`); preserved exact legacy literals in `S.pFill`, `S.tag`, `S.authCard`.
- Alpha-suffix safety fixes: `MODE_META.daily_challenge` (`colorEnd: "var(--bv-t-g600-80, rgba(10, 92, 54, 0.8))"`) and `QuestionsView` PU card (`borderIdle: "var(--bv-t-g600-13, #0A5C3622)"`) — fixing the 30 `border-*` regressions caught by `compare.py` on the first pass.
- Diagram isolation: applied `BV_LEGACY_RESET_VARS` and `data-diagram-isolated="true"` to `BioVisionShell`'s existing content `div` only when `page === "diagrams"` (no extra DOM wrapper).
- Tests: added `test-src/diagramEngineFrozen.test.jsx` (6 tests: frozen SHA-256 locks, alpha-suffix guard, isolation reset assertions); restored both dropped logo-integrity guards in `test-src/myvizzionLogo.test.jsx` (18 → 20 tests); added Stage 3b boundary/persistence/fallback checks in `test-src/bioVizzionShellDesign.test.jsx` (15 tests).

**Verification evidence (`handoff-evidence/stage3b/` and `handoff-evidence/diffs/patch3b_token_indirection.diff`).**
- Production build: 628 modules transformed, built in 8.41s, PWA precache 16 entries (4083.16 KiB).
- Frozen hashes & logo SHA-256 (`verify_frozen.py`): `diagram_engine` (`97e05ddd…`, L17237–20192), `DIAGRAM_DATA` (`7ff4a81d…`, L106–923), `normalizeDiagram` (`1c928d68…`, L931–951), logo (`efa35b30…`) — all UNCHANGED.
- 445-state Chromium comparison (Windows same-OS unmodified Stage 3a reference vs Stage 3b, EMPTY allowlist, incl. re-capture of `biovision` `diagram-center` after `--bv-serif: "initial"` fix): `identical: 445 | with unexpected differences: 0 | baseline-skipped: 0`; 0 console/page errors; 0 overflow diffs.
- Cross-OS note (Stage 3a Linux archive vs Stage 3b Windows): differences were limited to Windows-vs-Linux font metrics (`margin-left`/`margin-right`/`grid-template-columns`), countdown timer tick (`9:58`/`9:57`), and 1 hover-state artifact on `biovision__1280__diagram-center` `div[10]` (confirmed idle `rgb(229, 247, 239)` in BOTH Stage 3a Windows and Stage 3b Windows).
- Live Chromium checks (`browser-checks.json`): `PU Board Questions` border `rgba(10, 92, 54, 0.133) / 1px`; simulated Stage 3c overrides on `[data-ui="biovizzion"]` confirmed reset inside `[data-diagram-isolated="true"]` (`--bv-orange: ""`, `--bv-serif: ""`, `--bv-t-g600: #0A5C36`, `h1 color: rgb(13, 31, 23)`); UI-mode switching & `localStorage["bioverse-ui-mode"]` reload persistence verified both ways.
- Vitest (94 files / 2,473 tests in 4 chunks): Chunks 2 (24/24, 707 tests), 3 (24/24, 632 tests), and 4 (22/22, 499 tests) passed 100%; Chunk 1 had 22/24 files and 633/635 tests passed due to two pre-existing Windows `settle()` timer-tick failures (neither test altered; tracked separately in `handoff-evidence/stage3b/backnav-comparison.txt`):
  1. `backNavigationSession.test.jsx` L46 — reproduced on unmodified Stage 3a (`expected 2 to be +0`, `settle(60ms)`).
  2. `backNavigation.test.jsx` L91 — reproduced on unmodified Stage 3a (`0/10 PASS, 10/10 FAIL` on Stage 3a vs `2/10 PASS, 8/10 FAIL` on Stage 3b across 10 sequential Windows runs each; `expected 'notes|-|closed' to be 'dashboard|-|closed'`, intermittent `settle(40ms)` timing).
- Pre-existing historical note: `DiagramCenter` currently renders 13 diagrams (`dg1`–`dg13`); Section 3 above only lists `dg1`–`dg9` (untouched).

---

## MY VIZZION redesign -- Patch 3 stage 3c notes (palette, typography infra, widgets, Home) -- awaiting review

**Implemented (`src/App.jsx` + tests; UI-2 untouched; no Stage 3d/3e/3f work).**
- Scoped UI-1 CSS overrides added to `BV_CSS_VARS` on `[data-ui="biovizzion"]`: `--bv-t-g900: #12141A`, `--bv-t-g800: #1E2028`, `--bv-t-g700: #272A33`, `--bv-t-g600: #15803D` (kept green-dark per locked decision), `--bv-t-g600-80: rgba(21, 128, 61, 0.8)`, `--bv-t-g600-13: rgba(255, 140, 0, 0.25)`, `--bv-t-text: #12141A`, `--bv-t-text-mid: #3F4350`, `--bv-t-text-light: #525763`, `--bv-t-text-faint: #5B616E`, `--bv-t-border: #E4DFD3`, `--bv-role-primary-bg: #FF8C00`, `--bv-role-primary-text: #12141A`, `--bv-role-accent: #FF8C00`, `--bv-role-accent-soft: #FFF1DC`, `--bv-role-accent-text: #9A4B00`, `--bv-role-bio-green: #166534`, `--bv-role-bio-green-soft: #E8F6EC`, `--bv-role-ai-bg: linear-gradient(135deg,#12141A,#272A33)`, `--bv-role-ai-accent: #FF8C00`, `--bv-role-ai-shadow: 0 6px 20px rgba(18,20,26,0.35)`, `--bv-role-ai-ripple: rgba(255,140,0,0.28)`, `--bv-ai-border: 1.5px solid #FF8C00`, `--bv-role-input-bg: #FFFFFF`, `--bv-serif: Georgia,'Times New Roman',Times,serif`, `--bv-xp-bg: #FFF1DC`, `--bv-xp-color: #9A4B00`, `--bv-level4-bg: #FFF1DC`, `--bv-level4-color: #9A4B00`.
- Added every new variable to `BV_LEGACY_RESET_VARS` with exact legacy fallbacks and updated `test-src/diagramEngineFrozen.test.jsx` to verify every `BV_CSS_VARS` key is reset/pinned inside `[data-diagram-isolated="true"]`.
- `S.btnOutline`: switched text color from `BV_ROLES.accent` to `BV_ROLES.accentText` (`#9A4B00` on white/ivory, `6.212:1` / `5.602:1` AA; legacy `#0A5C36` in UI-2).
- Shared widgets via CSS vars with exact legacy fallbacks: `XPBadge`, `CircleProgress`, `FloatingAIButton`, `LevelBadge` (Level 4).
- `BioVisionHome` redesigned with `BV` / `BV_ROLES` tokens (orange primary CTA with charcoal text, orange top-accent stats cards, orange hero underline, AA-safe muted labels, Level 4 non-purple styling).
- `BioVisionFooter`: clearance padding (`paddingRight: 104px` desktop, `paddingBottom: 96px` mobile) resolving the `FloatingAIButton` overlap at all 5 widths.
- Scoped `[data-ui="biovizzion"]` focus/input/scrollbar CSS added in `BioVisionShell` (`GlobalAppStyles` untouched).
- Evidence in `handoff-evidence/stage3c/`: UI-2 `270/270` identical (EMPTY allowlist), UI-1 `175/175` passed (`allowlist.stage3c.json`; `0` diagram style/struct/visible-geom diffs), `OVERFLOW_DIFFS=0`, `CONSOLE_ERRORS=0`, all 9 live WCAG AA contrast checks passed (`5.581:1`–`18.41:1`), `FloatingAIButton` footer overlap `hits: []` across all 5 widths, frozen hashes & logo SHA-256 unchanged, build ok (`9.98s`), Vitest 94 files / 2,476 tests (Chunks 2/3/4 100%, Chunk 1 22/24 with the 2 pre-existing Windows `backNavigation*` baseline timer failures).

---

## MY VIZZION redesign -- Patch 3 stages 3d, 3e & 3f summary notes

- **Stage 3d (approved; `handoff-evidence/stage3d/SUMMARY.md`):** UI-1-only redesign of 8 learning pages (`QuestionsView`, `PYQCenter`, `TestsView`, `SyllabusView`, `ChapterPage` + sub-tabs, `NotesView`, `FlashcardSystem`, `GameHub` + related). Focused Vitest `10/10` (`236/236`), build `7.32s`, frozen hashes & logo unchanged, targeted Chrome checks PASS.
- **Stage 3e (approved; `handoff-evidence/stage3e/SUMMARY.md`):** UI-1-only redesign of 20 distinct component functions (8 browser-reachable + 12 unreachable UI-1 parent pages unit-rendered inside `BioVisionShell`) + UI-1 `AITutor` overflow fix via `--bv-ai-minw: "0"` (`20/20` tab×width combinations = `0px` overflow). `BV_CSS_VARS` = `BV_LEGACY_RESET_VARS` = `124` entries. Focused Vitest `6/6` (`96/96`), build `9.61s`, frozen hashes & logo unchanged, system Chrome (`channel="chrome"`) checks PASS (`27/27` new vars reset in `DiagramCenter`, UI-2 legacy intact, `0` errors).
- **Stage 3f (awaiting final review; `handoff-evidence/stage3f/SUMMARY.md`):**
  - `src/App.jsx` (`27,091` lines, SHA-256 `ee0fbae15c9e1b6abbcd914365ad82c227bbb99ca19e4bab6f0d186500f0b3b9`): 2-line `QuestionsView` fix (`const isCompact = useIsNarrow(640);` + `gridTemplateColumns: isCompact ? "1fr" : "repeat(3,1fr)"`).
  - Focused Vitest: `6/6` files (`112/112` tests PASS, incl. 8 new `QuestionsView` responsive unit tests).
  - Build: `628 modules`, `7.10s`, PWA precache `16 entries` (`4097.47 KiB`).
  - Frozen hashes & logo SHA-256: all 4 UNCHANGED.
  - Chrome (`160.0.8195.44`, `channel="chrome"`): `0px` overflow across ALL 8 widths (`1280/1024/768/700/641/640/390/360px`) for UI-1 unrevealed, UI-1 revealed, and UI-2 unrevealed (`3` cols at `≥640px`, `1` col at `390/360px`); filters & answer reveal verified in both UIs; `0px` overflow on all checked UI-1 sibling pages incl. `AITutor`; UI-2 legacy styles intact; `0` console/page errors.
  - **Open finding reported (untouched per scope):** UI-2 `practice-revealed` at `360px` shows `13px` overflow (`1` col; down from `+82px` baseline) caused by the pre-existing 2-column options grid (`L20437`, `gridTemplateColumns: "1fr 1fr"`): `A. Phenylalanine` (`132.3px`) + `B. Tryptophan ✓` (`131.4px`) + `7px` gap = `271px` → `373px` inside `S.page` (`30px` horizontal padding). Matches documented baseline `chapter-questions-revealed: +13@360`. All other UI-2 known overflow exceptions remain untouched.
