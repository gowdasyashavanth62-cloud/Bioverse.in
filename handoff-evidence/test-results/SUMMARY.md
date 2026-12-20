# Test evidence summary
All runs: `npx vitest run --config vitest.config.ts <file list>` in four chunks of test files (the shell had a 300 s limit per command). Raw vitest output per chunk is in this folder.

| run | chunk 1 | chunk 2 | chunk 3 | chunk 4 | total |
|---|---|---|---|---|---|
| Stage 3-0 (untouched Patch 2 project) — `stage3-0-baseline-suite-chunk*.txt` | 24 files / 688 tests | 24 / 659 | 24 / 643 | 21 / 473 | **93 files / 2,463 tests, all passed** |
| Stage 3a (current code) — `stage3a-suite-chunk*.txt` | 24 / 688 | 24 / 659 | 24 / 642 | 21 / 473 | **93 files / 2,462 tests, all passed** |

3a has one fewer test than 3-0 because `myvizzionLogo.test.jsx` was rewritten (19 -> 18 tests).
Not run as a single `npm test` invocation; `npm run sync:test-source` (the `pretest` step) was run separately before the 3a runs.
Browser/computed-style evidence is under `../stage3a/` (comparison-results.txt, hash-verification.txt, browser-measurements.json, screenshots) and `../stage3-0/` (baseline, reports, harness).
