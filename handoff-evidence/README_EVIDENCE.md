# handoff-evidence — index
Evidence and tooling for the MY VIZZION redesign (Patch 3). NOT part of the application; safe to delete from a deployment. Authoritative status document: `../Bioverse.in-main/BIOVERSE_HANDOFF.md` (section 0).

| folder | contents |
|---|---|
| `stage3-0/` | `README.md` (how the baseline was built/validated), `harness/` (fixtures, snapshot tool, comparer, colour report, frozen-hash verifier, 3a verification script, allowlists), `baseline/` (445 snapshot records + gz element dumps of the Patch 2 build), `reports/` (colour report, responsive baseline), `frozen-hashes.json` |
| `stage3a/` | `candidate/` (445 snapshot records of the Stage 3a build — **the reference for stage 3b**), `comparison-results.txt`, `hash-verification.txt`, `browser-measurements.json`, `screenshots/` |
| `diffs/` | `patch1_logo_labels.diff`, `patch2_biovizzion_shell.diff`, `patch3a_logo_positions.diff` (each relative to the previous state; PNG not included in diffs, the logo is in `public/brand/`) |
| `test-results/` | raw vitest output per chunk (stage 3-0 baseline and stage 3a), `SUMMARY.md`, `build-result-stage3a.txt` |
| `screenshots_patch2/` | Patch 2 screenshots (both UIs, desktop/tablet/mobile) |

All browser evidence uses a mocked Supabase fixture (`stage3-0/harness/fixtures.py`) — no real data.
