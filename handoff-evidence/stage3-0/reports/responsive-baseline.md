# Responsive baseline (stage 3-0) — horizontal overflow before any Patch 3 change

Source: Patch 2 build, mocked-Supabase fixture, Chromium. 445 captured states (0 skipped). Overflow = `document.documentElement.scrollWidth − viewport width` in px. **These are pre-existing conditions, not regressions.**

## Count of states with overflow

| UI | 1280px | 1024px | 768px | 390px | 360px |
|---|---:|---:|---:|---:|---:|
| UI-1 (BioVizzion-style) | 0 / 35 | 1 / 35 | 1 / 35 | 4 / 35 | 4 / 35 |
| UI-2 | 2 / 54 | 2 / 54 | 2 / 54 | 13 / 54 | 21 / 54 |

## Every overflowing state (px over viewport)

### UI-1

| state | 1280px | 1024px | 768px | 390px | 360px |
|---|---:|---:|---:|---:|---:|
| ai-tutor-chat |  | 107 | 47 | 425 | 455 |
| page-practice |  |  |  | 22 | 52 |
| practice-list |  |  |  | 22 | 52 |
| practice-revealed |  |  |  | 22 | 52 |

### UI-2

| state | 1280px | 1024px | 768px | 390px | 360px |
|---|---:|---:|---:|---:|---:|
| ai-tutor-chat | 137 | 393 | 333 | 455 | 485 |
| chapter-questions |  |  |  |  | 7 |
| chapter-questions-revealed |  |  |  |  | 13 |
| community-feed |  |  |  | 59 | 89 |
| landing |  |  |  |  | 3 |
| page-ai-biology-tutor | 137 | 393 | 333 | 455 | 485 |
| page-ai-dashboard |  |  |  | 8 | 38 |
| page-community-forum |  |  |  | 59 | 89 |
| page-dashboard |  |  |  |  | 3 |
| page-kcet-analyzer |  |  |  | 12 | 42 |
| page-live-classes |  |  |  |  | 29 |
| page-neet-analyzer |  |  |  | 96 | 126 |
| page-pyq-center |  |  |  |  | 24 |
| page-question-bank |  |  |  | 52 | 82 |
| page-quick-revision |  |  |  | 17 | 47 |
| page-rewards-store |  |  |  | 49 | 79 |
| page-weekly-challenges |  |  |  | 14 | 44 |
| practice-list |  |  |  | 52 | 82 |
| practice-revealed |  |  |  | 52 | 82 |
| pyq-list |  |  |  |  | 24 |
| pyq-revealed |  |  |  |  | 24 |

## Notes
- The brief names two known/target items: the Practice count-card overflow (`page-practice` UI-1, `page-question-bank` UI-2 at 390px) and the UI-2 Dashboard overflow at 360px (`landing`/`page-dashboard`). **Everything else in this table is additional pre-existing overflow that the brief does not mention** — see the stage 3-0 report for the scope question.
- Measurements use fixture data (short lists). Real data with long titles may overflow more.
- The 4 cards for diagram states are the frozen engine's own layout and are reported, not to be fixed.