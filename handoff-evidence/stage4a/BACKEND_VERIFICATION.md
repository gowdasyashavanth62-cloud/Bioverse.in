# Stage 4A — REL-02: Live Supabase & Backend Verification (Read-Only)

*All checks strictly read-only. Zero unrelated projects were queried, inspected, or modified. All secrets, emails, and tokens are redacted.*

---

## 1. Project Identity & Tool Access Check

| Source Checked | Method Used | Visible Org / Project(s) | Matches Documented BioVerse (`nvbaykuuxjzjeafpoexi`)? | Result |
|---|---|---|---|---|
| Handed-off reference | `BIOVERSE_HANDOFF.md` §12 | Ref `nvbaykuuxjzjeafpoexi` (`https://nvbaykuuxjzjeafpoexi.supabase.co`) | Reference target | **Documented (not independently verified live)** |
| Supabase MCP (`supabase_mcp`) | `list_organizations`, `list_projects` | Org `gowdasyashavanth-del's projects` (`vercel_icfg_UAVT2MjIZ2BKTaFSfK3CtoUM`) → 1 project: `ocsugehwscncdjfcrqrq` (`supabase-beige-coin-ECE-HUB-BUDDY`, `us-east-1`, `ACTIVE_HEALTHY`) | **NO (Mismatched project/account)** | **BioVerse NOT accessible** (unrelated project left untouched) |
| Local Supabase CLI (`supabase`) | `supabase projects list` | Org `uyvszfsmguqjdftfpann` → 1 project: `kklvlujvyyefmydeeuyo` (`chashu6367-tech's Project`, `ap-south-1`, `ACTIVE_HEALTHY`, `linked: false`) | **NO (Mismatched project/account)** | **BioVerse NOT accessible** (unrelated project left untouched) |
| Local `.env` / test account | `Get-ChildItem -Filter ".env*" -Force` | No `.env` file present (only `.env.example`) | N/A | **Missing** |

---

## 2. Read-Only Backend Verification Checklist

| # | Area | Result | Evidence / Basis | Access Limitation |
|---|---|---|---|---|
| 1 | Supabase project identity & live availability (`nvbaykuuxjzjeafpoexi`) | **Not verified / Not accessible** | Project ref absent from both Supabase MCP and Supabase CLI project listings | Wrong accounts connected |
| 2 | Authentication config & safe sign-in flow | **Not verified** | No live access to `nvbaykuuxjzjeafpoexi` and no authorized test student account provided | No project access / no test account |
| 3 | Live RLS status & policy inspection | **Not verified** | Local SQL files exist (`01_core_schema.sql`–`09_ai_tutor_rate_limit.sql`, incl. `03_rls_policies.sql`), **not** verified against live DB | No project access |
| 4 | Existing RPCs (`student_questions`, `reveal_answer`, `get_test_questions`, `submit_test`, `start_game_session`, `submit_game_session`, `award_xp`, `unlock_achievement`, `ai_tutor_consume_quota`) | **Not verified** | Referenced locally in `src/App.jsx` / `handler.ts` / migrations; **not** verified live | No project access |
| 5 | Edge Function `ai-tutor` availability & safe read-only behaviour | **Not verified** | Local code exists (`supabase/functions/ai-tutor/index.ts`, `handler.ts`); **not** checked live. Note: `handler.ts` `L72` specifies `MODEL = "gemini-3.8-flash"` and `L52–59` allows `https://bioverse.in`, `https://www.bioverse.in`, `http://localhost:5173/4173`, `http://127.0.0.1:5173/4173` — both need live verification once deployed URL is confirmed. | No project access |
| 6 | PDF / Storage bucket availability (`notes-pdfs`, `avatars`, `certificates`, `assignments`) | **Not verified** | `04_storage_buckets.sql` present locally; **not** verified live | No project access |
| 7 | AI integration config (`GEMINI_API_KEY` secret presence) | **Not verified** | Required by `supabase/functions/ai-tutor/index.ts` `L21`; live Edge Function secret presence cannot be checked without access to `nvbaykuuxjzjeafpoexi` | No project access |
| 8 | Confirm production app points to verified BioVerse Supabase project | **Not verified** | Depends on REL-01 (Vercel project env vars) and REL-02 #1 | Blocked by both account mismatches |

## 3. Local Migration & Edge Function Inventory (Read-Only)
Present under `Bioverse.in-main/supabase/`:
- **Migrations (manual SQL scripts, `BIOVERSE_HANDOFF.md` §12):** `01_core_schema.sql`, `02_promote_admin.sql`, `03_rls_policies.sql`, `04_storage_buckets.sql`, `05_platform_settings.sql`, `06_audit_log.sql`, `07_check_account.sql`, `08_step7b_xp_farming_hardening.sql`, `09_ai_tutor_rate_limit.sql`.
- **Edge Functions:** `ai-tutor/index.ts`, `ai-tutor/handler.ts`.
- *Note:* Per `BIOVERSE_HANDOFF.md` §12, live DB history has 5 separate timestamp-named CLI entries predating these manual scripts — this must be reconciled during live audit once access is granted.

## REL-02 Conclusion
**Cannot close REL-02.** Zero live checks against `nvbaykuuxjzjeafpoexi` could be executed because **neither** the connected Supabase MCP nor the local Supabase CLI has access to that project. **No placeholder credentials were used as proof of live functionality.**
