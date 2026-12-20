# BIOVERSE — Remaining Issues Register (Read-Only Audit)

*Post-Stages `3a`–`3f` (`src/App.jsx`: `27,091` lines, SHA-256 `ee0fbae15c9e1b6abbcd914365ad82c227bbb99ca19e4bab6f0d186500f0b3b9`). Evidence status labels: **Verified** (directly measured in Stage 3a–3f artifacts or current source), **Documented** (carried forward from `BIOVERSE_HANDOFF.md` / Stage 3-0 baseline without re-measurement), **Not verified** (no execution evidence on current build).*

---

## 1. Confirmed Fixed in Stages 3c–3f (Closed)

| Item | UI / Widths | Before | After | Evidence |
|---|---|---|---|---|
| `FloatingAIButton` / `BioVisionFooter` overlap | UI-1 (`1280–360px`) | Overlapped footer tagline | `hits: []`, `scrollOverflowPx: 0` | **Verified** (`stage3c/browser-checks.json`) |
| `Quiz` `Daily Challenge` gradient end-stop contrast | UI-1 | `3.604:1` (FAIL, 3c regression) | `#166534` (`5.016:1` / `7.130:1` PASS) | **Verified** (`stage3c/SUMMARY.md`, `stage3d/targeted-browser-checks.json`) |
| `Flashcards` hint, `S.tag`, `PYQ` `"Showing"`, `Speed Quiz` contrast | UI-1 | `2.408:1`–`4.415:1` (legacy) | `5.022:1`–`9.814:1` (UI-1 overrides) | **Verified** (`stage3d/SUMMARY.md`, `src/App.jsx` `L26506–26528`) |
| `AITutor` horizontal overflow (all 4 tabs) | UI-1 (`1280–360px`) | `+107/+118@1024`, `+47/+58@768`, `+425/+436@390`, `+455/+466@360` | **`0px` (`20/20` tab×width)** via `--bv-ai-minw: "0"` | **Verified** (`stage3e/SUMMARY.md`, `stage3f/targeted-browser-checks.json`) |
| `QuestionsView` count-card grid overflow | UI-1 (`390/360px`), UI-2 (`390/360px`) | UI-1 `+22/+52` (3d: `+19/+49`); UI-2 `+52/+82` | **`0px`** on UI-1 (all 8 widths, unrevealed & revealed) and UI-2 unrevealed (all 8 widths); `3` cols preserved at `≥640px` | **Verified** (`stage3f/SUMMARY.md`, `stage3f/targeted-browser-checks.json`) |

---

## 2. Open Issues Register (20 Items)

### Critical (2) — Blocks Release
| ID | Area | Status | Description & Evidence | Severity Justification |
|---|---|---|---|---|
| **REL-01** | Deployment / Config | Documented | GitHub repo `gowdasyashavanth62-cloud/Bioverse.in` is stale (~9,000 lines vs `27,091`), unclear if Vercel builds from it; workspace has no `.env` (only `.env.example`), so no real Supabase build was created (`BIOVERSE_HANDOFF.md` §12, file listing). | Deploying from an unconfirmed repo or without verified prod env vars risks shipping stale/broken code or losing security hardening. |
| **REL-02** | Live Verification | Not verified | Zero live Supabase/Auth/Edge Function/Storage/PDF/real-device verification on the Stage 3a–3f build. All browser checks used mocked `fixtures.py` in headless Chromium on Windows (`stage3-0`–`stage3f/SUMMARY.md`, `BIOVERSE_HANDOFF.md` §13). | Mocked fixtures cannot prove real RLS policies, RPC grading/reveal, Gemini AI Tutor Edge Function, or PDF worker loading work in production. |

### High (4) — Should Be Fixed Before Release
| ID | Area | Status | Description & Evidence | Severity Justification |
|---|---|---|---|---|
| **A11Y-01** | Contrast / WCAG AA | Verified (3c audit) + Documented | Remaining `< 4.5:1` pairings: **(a) UI-1 & shared:** `BioVisionNav` Account avatar `#FFFFFF` on `#16A34A` (`3.296:1`, Patch 2); unrefactored `T.g600 → T.g400` worst end `#FFFFFF` on `#10B981` (`2.537:1`); unmapped `#F59E0B` on `#FFFFFF` (`2.148:1`, e.g., `src/App.jsx` `L2624`). **(b) UI-2 legacy:** `S.tag` Easy (`3.577:1`), Medium (`2.861:1`), KCET (`3.995:1`), Hard (`4.415:1`); `PYQ` `"Showing"` `#10B981`/`#ECFDF5` (`2.408:1`); `Flashcards` hint `rgba(255,255,255,0.4)` (`2.903–3.832:1`); `Speed Quiz` `#FFFFFF`/`#D97706` (`3.186:1`). *(Note: UI-1 `Daily Challenge`, `S.tag`, `PYQ`, `Flashcards` hint & `Speed Quiz` were fixed in 3c/3d.)* Evidence: `stage3c/audit-report.md` §2C, `src/App.jsx` `L1143–1159`, `L2624`. | Multiple normal-text UI elements fail WCAG AA (`4.5:1`), harming readability on mobile/bright screens. |
| **FUNC-01** | Navigation (UI-2) | Documented | UI-2 `"🔥 Daily"` topbar button calls `handleNav("challenge")`, which maps to a nonexistent page (`BIOVERSE_HANDOFF.md` §0.9, Patch 1/2 notes). | Visible dead button in UI-2 topbar breaks user flow. |
| **SEC-01** | Security / Anti-farming | Documented | Answer-reveal farming is slowed (`start_game_session` capped at 10 sessions / 10 min), not eliminated; no daily/session cap or reveal-attempt ledger exists (`BIOVERSE_HANDOFF.md` §8, §13). | Determined scripts can still extract high question-bank coverage over ~1 hour. |
| **RESP-01** | Responsive (UI-2) | **Verified (3f)** | **UI-2 `QuestionsView` `practice-revealed` overflows `13px` at `360px`** (`sw: 373`, count-card grid already `1` col). Root cause: pre-existing 2-column options grid (`src/App.jsx` `L20437`, `gridTemplateColumns: "1fr 1fr"`): revealing `✓` on `B. Tryptophan` makes `A. Phenylalanine` (`132.3px`) + `B. Tryptophan ✓` (`131.4px`) + `7px` gap = `271px` → `373px` inside `S.page`. Matches baseline `chapter-questions-revealed: +13@360`. **Explicitly retained open (NOT fixed).** | Core question-bank view overflows horizontally on `360px` phones in UI-2 when an answer is revealed. |

### Medium (7) — Should Be Addressed, May Not Block Release
| ID | Area | Status | Description & Evidence | Severity Justification |
|---|---|---|---|---|
| **RESP-02** | Responsive (UI-2) | Documented + Verified @1280 (3e) | UI-2 `ai-tutor-chat` / `page-ai-biology-tutor` overflows at **all 5 widths**: `+137@1280` (Stage 3e live: `+148`), `+393@1024`, `+333@768`, `+455@390`, `+485@360` (`stage3-0/reports/responsive-baseline.md`, `stage3e/SUMMARY.md`). | Severe horizontal scroll on a flagship feature across desktop and mobile in UI-2 (accepted exception under Patch 3). |
| **RESP-03** | Responsive (UI-2) | Documented | Remaining UI-2 overflow exceptions in `stage3-0/reports/responsive-baseline.md`: `page-neet-analyzer` (`+96@390/+126@360`), `community-feed`/`page-community-forum` (`+59@390/+89@360`), `page-rewards-store` (`+49@390/+79@360`), `page-quick-revision` (`+17@390/+47@360`), `page-weekly-challenges` (`+14@390/+44@360`), `page-kcet-analyzer` (`+12@390/+42@360`), `page-ai-dashboard` (`+8@390/+38@360`), `page-live-classes` (`+29@360`), `page-pyq-center`/`pyq-list`/`pyq-revealed` (`+24@360`), `chapter-questions`/`-revealed` (`+7/+13@360`), `landing`/`page-dashboard` (`+3@360`). | Degraded mobile ergonomics in UI-2 (accepted baseline exceptions; UI-1 has `0px` across all reachable pages). |
| **TEST-01** | Regression Coverage | Not verified | Full Vitest suite (`94` files / `2,476` tests at Stage 3c) has **not** been rerun after Stages `3d`, `3e`, or `3f`. Only focused suites ran: 3d `10/10` (`236`), 3e `6/6` (`96`), 3f `6/6` (`112`). | Low risk for 3f (2-line change), but full suite has not confirmed zero cross-file regressions post-3d–3f. |
| **TEST-02** | Test Reliability | Documented | `prokaryoticCellExam.test.jsx` "every structure is independently reachable" test uses probabilistic sampling (`for i<25 && seen.size<TOTAL`) and flakes intermittently (1/3 isolated failures noted in `BIOVERSE_HANDOFF.md` §13). | Causes false CI/test failures until converted to deterministic RNG-mocking. |
| **TEST-03** | Test Reliability (Windows) | Verified (3b/3c) | Two Windows `settle()` timing failures reproduce on unmodified Stage 3a: `backNavigationSession.test.jsx` L46 (`settle(60ms)`) and `backNavigation.test.jsx` L91 (`settle(40ms)`, `0/10` on Stage 3a vs `2/10` on Stage 3b; `stage3b/backnav-comparison.txt`). | Pre-existing test-harness timing fragility on Windows (`15.625ms` timer granularity). |
| **A11Y-02** | Accessibility | Documented | UI-2 mobile drawer close button (`✕`) has no accessible name (`BIOVERSE_HANDOFF.md` §0.8). Full keyboard/screen-reader audit not performed. | Impacts assistive-tech users on mobile UI-2. |
| **TECH-01** | Build / Tooling | Verified (`package.json`, 3f build/test) | No TypeScript (`tsc`) or lint script in `package.json`; `vite build` (esbuild) is the only build-time check. Non-fatal warnings: `pdfjs-dist` `eval` warning during Vite build (`stage3f` build log) and `Multiple instances of Three.js being imported` in Vitest stderr. | Reduces automated static safety before release. |

### Low (4) — Optional Improvement
| ID | Area | Status | Description & Evidence | Severity Justification |
|---|---|---|---|---|
| **TECH-02** | React Warnings | Verified (3f Vitest) + Documented | React warns on mixed shorthand/non-shorthand `paddingTop` vs `padding` in `QuestionsView` (`step5bQuestionAccess.test.jsx` stderr); `ConnectedVideosTab` shorthand bug also noted in `stage3d/SUMMARY.md`. | Cosmetic console warning; no verified runtime breakage. |
| **TECH-03** | Documentation / DB Ops | Verified (`src/App.jsx` `L643, 855`) + Documented | `BIOVERSE_HANDOFF.md` §3 lists `dg1–dg9`, while `DIAGRAM_DATA` contains `dg10–dg13`. SQL files in `supabase/migrations/` (`01–09`) are manual scripts outside Supabase CLI's real timestamp migration history (§12). | Increases onboarding/maintenance error risk; no student-facing impact. |
| **TECH-04** | Packaging | Documented | `npm run build:singlefile` copies `public/pdfjs/` and `public/icons/` as external folders alongside `index.html` (`BIOVERSE_HANDOFF.md` §13). | Caveat only for offline single-file distribution. |
| **TECH-05** | Deferred Features / Minor Audit Gaps | Documented | Virtual Lab Phase 3 (`WebGLRenderer` upgrade from `three.core.min.js`) paused; `Important Points` mode lacks dedicated test files for `dg7`/`dg8`; `speed_demon`/`top_10` achievements were not independently re-audited in Step 7B (`BIOVERSE_HANDOFF.md` §13). | Non-blocking backlog items. |

### Informational (3) — Known Limitation or Accepted Exception
| ID | Area | Status | Description & Evidence | Severity Justification |
|---|---|---|---|---|
| **INFO-01** | UI-1 Reachability | Verified (3e) | 12 UI-1 parent pages + `NotesView` have no navigation path from UI-1 (`BIOVERSE_HANDOFF.md` §0.2/§0.4). Verified via unit-render inside `BioVisionShell` (`stage3e/SUMMARY.md`) and UI-2 browser checks. | Explicit approved product/navigation boundary. |
| **INFO-02** | Browser / Device Matrix | Not verified | Safari/iOS, Firefox, Android WebView, and real-device PWA/service-worker caching (with pinned `pdfjs-dist@3.11.174`) have not been tested (`BIOVERSE_HANDOFF.md` §0.8, §13). | Verification gap to close during staging QA before broad launch. |
| **INFO-03** | Redesign Boundaries | Verified | `Admin`, `Auth`, `RoleSelect`, `Landing`, `GlobalAppStyles`, and frozen `DiagramCenter` legacy appearance were intentionally excluded from Patch 3 redesign. | Accepted scope boundary (not defects). |
