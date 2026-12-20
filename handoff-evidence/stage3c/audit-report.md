# Stage 3c Evidence-Only Audit: Normal-Text Contrast & `--bv-*` Reset Coverage

*Evidence-only audit. Zero production-code changes, zero test edits, zero changes to Stage 3a/3b evidence, no commit/push/deploy, Stage 3d not started.*

Supporting machine-readable artifacts:
- `audit-vars-and-contrast.json` — complete inventory of all `46` `--bv-*` variables + `61` static pairings
- `audit-live-contrast.json` — live Chromium contrast sweep across all 8 reachable UI-1 pages (`50` unique solid pairings + `12` unique gradient text pairings)

---

## 1. Did the original 9 pairings cover all Stage 3c combinations?

**No.** The original 9 live checks covered only the primary `BioVisionHome` hero, CTAs, `XPBadge`, `Quick access` link, footer text, and Level 3 pill. They did **not** cover:
- Primary CTA hover (`#12141A` on `#E67E00`)
- `BioVisionHome` stat values/labels, chapter/action card titles/subtitles, Level 1–5 progress card states, and Recent Test Results scores
- `S.btnOutline` (`#9A4B00` on `#FFFFFF` / `#F5F3EE`), `S.btnPrimary`, `S.btnGhost`, `S.input`, `S.label`
- `LevelBadge` (Level 4 `#9A4B00` on `#FFF1DC`), `BioVisionNav` active/inactive/mobile-drawer/avatar states
- Downstream UI-1 pages affected by `--bv-t-*` indirection (`T.textMid`, `T.textLight`, `T.textFaint`, `T.g600`–`T.g900`, `--bv-t-g600-80`)

---

## 2. Complete WCAG AA (≥ 4.5:1) Audit Results

### A. Stage 3c-authored & newly-mapped **SOLID** pairings — **ALL PASS**

| Pairing | FG | BG | Ratio | Status |
|---|---|---|---:|---|
| Hero `h1` *(orig #1)* | `#12141A` | `#F5F3EE` | `16.602:1` | PASS |
| Hero subtitle / `T.textLight` on ivory *(orig #2)* | `#525763` | `#F5F3EE` | `6.525:1` | PASS |
| Primary CTA `Continue Learning →` / `S.btnPrimary` *(orig #3)* | `#12141A` | `#FF8C00` | `7.893:1` | PASS |
| Primary CTA hover (`BV.orangeDark`) | `#12141A` | `#E67E00` | `6.442:1` | PASS |
| Secondary CTA `Take a Quiz` / `S.input` / card title *(orig #4)* | `#12141A` | `#FFFFFF` | `18.410:1` | PASS |
| `XPBadge` *(orig #5)* | `#9A4B00` | `#FFF1DC` | `5.581:1` | PASS |
| Quick-action link `Browse →` / `S.btnOutline` on white *(orig #6)* | `#9A4B00` | `#FFFFFF` | `6.212:1` | PASS |
| `S.btnOutline` on ivory | `#9A4B00` | `#F5F3EE` | `5.602:1` | PASS |
| Footer tagline (`rgba(245,243,238,0.72)` on `#12141A`) *(orig #7)* | `#B6B4B1` | `#12141A` | `8.939:1` | PASS |
| Footer `Karnataka PU · KCET · NEET` *(orig #8)* | `#FF8C00` | `#12141A` | `7.893:1` | PASS |
| `BioVisionHome` Level pill (`--bv-role-bio-green`) *(orig #9)* | `#166534` | `#E8F6EC` | `6.392:1` | PASS |
| `BioVisionHome` Level 1 card (`#525763` on `#F3F4F6` / `#FFFFFF`) | `#525763` | `#F3F4F6` / `#FFFFFF` | `6.575:1` / `7.236:1` | PASS |
| `BioVisionHome` Level 2 card / score ≥75% | `#166534` | `#ECFDF5` / `#FFFFFF` | `6.769:1` / `7.130:1` | PASS |
| `BioVisionHome` Level 3 card (`#2563EB` pre-existing) | `#2563EB` | `#EFF6FF` / `#FFFFFF` | `4.749:1` / `5.169:1` | PASS |
| `BioVisionHome` Level 4 card & `LevelBadge` Level 4 | `#9A4B00` | `#FFF1DC` / `#FFFFFF` | `5.581:1` / `6.212:1` | PASS |
| `BioVisionHome` Level 5 card & score 50–74% | `#92400E` | `#FEF3C7` / `#FFFFFF` | `6.370:1` / `7.090:1` | PASS |
| `BioVisionHome` score `<50%` | `#DC2626` | `#FFFFFF` | `4.830:1` | PASS |
| `T.textMid` (`--bv-t-text-mid`) on white / ivory | `#3F4350` | `#FFFFFF` / `#F5F3EE` | `9.859:1` / `8.891:1` | PASS |
| `T.textLight` (`--bv-t-text-light`) / `S.btnGhost` on white / ivory | `#525763` | `#FFFFFF` / `#F5F3EE` | `7.236:1` / `6.525:1` | PASS |
| `T.textFaint` (`--bv-t-text-faint`) on white / ivory / `#F9FAFB` / `#ECFDF5` / `#F0FDF4` | `#5B616E` | *(all 5)* | `5.603:1`–`6.213:1` | PASS |
| `T.g600` (`--bv-t-g600`) on white / ivory / `#ECFDF5` / `#F0FDF4` | `#15803D` | *(all 4)* | `4.523:1`–`5.016:1` | PASS |
| White text on `T.g600` / `T.g700` / `T.g800` / `T.g900` | `#FFFFFF` | `#15803D` / `#272A33` / `#1E2028` / `#12141A` | `5.016:1` / `14.198:1` / `16.059:1` / `18.410:1` | PASS |
| `BioVisionNav` active / inactive desktop / mobile drawer | `#12141A` / `#B6B4B1` | `#FF8C00` / `#12141A` / `#1E2028` | `7.893:1` / `8.939:1` / `8.04:1` | PASS |
| `Flashcards` `"QUESTION — tap to reveal"` (`rgba(255,255,255,0.5)`) | `#8E9094` / `#888A8C` | `#1E2028` / `#12141A` | `5.081:1` / `5.313:1` | PASS |

*(Unused static edge cases: `#15803D` on `#E8F6EC` = `4.496:1` is NOT used because `BioVisionHome` uses `#166534`; `#15803D` on `#A7F3D0` = `3.911:1` is NOT used in `src/App.jsx` — `StudyPlanner` L16952 places `#fff` on `T.g600` and `T.g700` on `T.g100`.)*

### B. **NEW Stage 3c regression caught by audit (1 pairing, `< 4.5:1`)**

| Pairing | Stage 3b (Legacy) | Stage 3c | Status |
|---|---|---|---|
| `Quiz` (`GameHub`) `Daily Challenge` card **gradient end stop** (`#FFFFFF` on `--bv-t-g600-80` over `#F5F3EE`) | `5.111:1` (`rgba(10,92,54,0.8)` / `#F5F3EE`) — start `#0A5C36` = `8.086:1` | **`3.604:1`** (`rgba(21,128,61,0.8)` → `#429760` on `#F5F3EE`; `3.508:1` over `#FFFFFF`) — start `#15803D` = `5.016:1` | **FAIL (Stage 3c regression on end stop)** |

*Cause:* Setting `--bv-t-g600: #15803D` and `--bv-t-g600-80: rgba(21, 128, 61, 0.8)` lightened the translucent end of `MODE_META.daily_challenge` (`L16385`). *Suggested minimal fix (NOT applied yet — awaiting user instruction):* change `--bv-t-g600-80` in `BV_CSS_VARS` to `"#166534"` (solid, `7.130:1`) or `"rgba(21, 128, 61, 1)"` (`5.016:1`), keeping `BV_LEGACY_RESET_VARS["--bv-t-g600-80"]` = `"rgba(10, 92, 54, 0.8)"`.

### C. **Pre-existing failures `< 4.5:1` (NOT introduced by Stage 3c; deferred to Stages 3d/3e or Patch 2 note)**

| Pairing | Ratio | Where | Origin |
|---|---:|---|---|
| `rgba(255,255,255,0.4)` on `T.g800 → T.g900` (`"👆 Tap to flip"`) | `3.741:1` / `3.832:1` *(improved from `2.903:1` / `3.568:1` in 3b)* | `Flashcards` | Pre-existing opacity `0.4` (3d) |
| `#FFFFFF` on `#16A34A` (`BV.green`) | `3.296:1` | `BioVisionNav` Account avatar (`T`) | Pre-existing Patch 2 |
| `#FFFFFF` on `#10B981` (worst end of unrefactored `T.g600 → T.g400` gradients) | `2.537:1` | `Chapters`, `Flashcards`, `Profile` | Pre-existing (3d/3e) |
| `#FFFFFF` on `#D97706` (`MODE_META.speed_quiz` start) | `3.186:1` | `Quiz` (`GameHub`) | Pre-existing (3d) |
| `#F59E0B` on `#FFFFFF` | `2.148:1` | `Flashcards`, `Progress`, `Profile` | Pre-existing (3d/3e) |
| `#10B981` on `#ECFDF5` / `#FFFFFF` | `2.408:1` / `2.537:1` | `PYQ's` (`"Showing"`), `Flashcards` (`"0"`) | Pre-existing (3d) |
| `S.tag` Medium (`#D97706` on `#FEF3C7`) | `2.861:1` | `Practice`, `PYQ's` | Pre-existing (`S.tag` untouched, 3d) |
| `S.tag` Easy (`#059669` on `#ECFDF5`) | `3.577:1` | `Practice`, `PYQ's` | Pre-existing (`S.tag` untouched, 3d) |
| `S.tag` KCET (`#6366F1` on `#EEF2FF`) | `3.995:1` | `Practice`, `PYQ's` | Pre-existing (`S.tag` untouched, 3d) |
| `S.tag` Hard (`#DC2626` on `#FEF2F2`) | `4.415:1` | `Practice` | Pre-existing (`S.tag` untouched, 3d) |

*(Note: 11+ pages unreachable via UI-1 nav were not live-swept in Chromium.)*

---

## 3. Complete `--bv-*` Variable & `BV_LEGACY_RESET_VARS` Audit

- **`BV_CSS_VARS` (`L26444–26470`):** **`46`** entries
  - Patch 2 base `BV` tokens: **`16`** (`--bv-orange`, `--bv-orange-dark`, `--bv-orange-soft`, `--bv-green`, `--bv-green-dark`, `--bv-green-soft`, `--bv-charcoal`, `--bv-charcoal-2`, `--bv-charcoal-3`, `--bv-ivory`, `--bv-ivory-deep`, `--bv-surface`, `--bv-ink`, `--bv-ink-mid`, `--bv-ink-soft`, `--bv-border`)
  - Stage 3b token/role tokens: **`22`** (`--bv-t-g900`, `--bv-t-g800`, `--bv-t-g700`, `--bv-t-g600`, `--bv-t-g600-80`, `--bv-t-g600-13`, `--bv-t-surface`, `--bv-t-text`, `--bv-t-text-mid`, `--bv-t-text-light`, `--bv-t-text-faint`, `--bv-t-border`, `--bv-role-primary-bg`, `--bv-role-primary-text`, `--bv-role-accent`, `--bv-role-accent-soft`, `--bv-role-bio-green`, `--bv-role-bio-green-soft`, `--bv-role-ai-bg`, `--bv-role-ai-accent`, `--bv-role-input-bg`, `--bv-serif`)
  - **Stage 3c NEW tokens: `8`**
    1. `--bv-role-accent-text` → UI-1 `"#9A4B00"`, reset `"#0A5C36"` (exact `var()` fallback match)
    2. `--bv-role-ai-shadow` → UI-1 `"0 6px 20px rgba(18,20,26,0.35)"`, reset `"0 6px 20px rgba(124,58,237,0.45)"` (exact match)
    3. `--bv-role-ai-ripple` → UI-1 `"rgba(255,140,0,0.28)"`, reset `"rgba(124,58,237,0.2)"` (exact match)
    4. `--bv-ai-border` → UI-1 `"1.5px solid #FF8C00"`, reset `"none"` (exact match)
    5. `--bv-xp-bg` → UI-1 `"#FFF1DC"`, reset `"#FEF3C7"` (exact match)
    6. `--bv-xp-color` → UI-1 `"#9A4B00"`, reset `"#D97706"` (exact match)
    7. `--bv-level4-bg` → UI-1 `"#FFF1DC"`, reset `"#EDE9FE"` (exact match)
    8. `--bv-level4-color` → UI-1 `"#9A4B00"`, reset `"#7C3AED"` (exact match)
- **`BV_LEGACY_RESET_VARS` (`L1119–1144`):** **`46`** entries
- **Distinct `var(--bv-...)` references in `src/App.jsx`:** **`31`**
- **Missing in `BV_LEGACY_RESET_VARS` (from `BV_CSS_VARS`):** **`0` (`[]`)**
- **Missing in `BV_LEGACY_RESET_VARS` (from `var()` refs):** **`0` (`[]`)**
- **Extra entries in `BV_LEGACY_RESET_VARS`:** **`0` (`[]`)**
- **Fallback-vs-reset string mismatches:** **`45/46` exact match**. The sole intentional difference is `--bv-serif` (`var()` fallback `inherit` vs reset value `"initial"`, required so `DiagramCenter` breaks CSS inheritance from `[data-ui="biovizzion"]`).
