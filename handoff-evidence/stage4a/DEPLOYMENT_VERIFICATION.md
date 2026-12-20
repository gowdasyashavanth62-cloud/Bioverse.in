# Stage 4A — REL-01: Production Source & Deployment Verification (Read-Only)

*Classification legend: **Confirmed** · **Mismatched** · **Missing** · **Not accessible** · **Not verified**. All emails, credentials, and tokens are redacted.*

---

## Check-by-Check Log

| # | Item Inspected | Method Used | Result | Evidence | Verification Basis | Access Limitation |
|---|---|---|---|---|---|---|
| 1 | Local Git repository (`.git`) in workspace root, `BIOVERSE_handoff_stage3a/`, and `Bioverse.in-main/` | PowerShell `Test-Path` | **Missing** (`False` in all 3 locations) | No `.git` directory; extracted ZIP snapshot (`BIOVERSE_handoff_stage3a.zip`) | Independently verified | Not a Git checkout |
| 2 | Local Git branch, `HEAD` commit, working-tree status, remote URLs | PowerShell check (`git` CLI present: `True`) | **Not verified** | Cannot run `git status`/`git remote`/`git log` without a `.git` repository | Independently verified (absence) | No local Git repo |
| 3 | Documented GitHub repo (`gowdasyashavanth62-cloud/Bioverse.in`) & relationship to Stage 3f | `BIOVERSE_HANDOFF.md` §12 (`gh` CLI absent: `False`) | **Mismatched / Not verified** | Handoff documents it as stale (~9,000 lines vs `27,091` post-3f; missing `student_questions`, `reveal_answer`, `get_test_questions`, `session_creation_rate_limited`, DG9). Not independently fetched this session. | Inferred from handoff doc | No GitHub CLI/token/repo access |
| 4 | Local Vercel linkage (`.vercel`) in workspace root and `Bioverse.in-main/` | PowerShell `Test-Path` (`vercel` CLI absent: `False`) | **Missing** (`False` in both locations) | No `.vercel` linkage directory | Independently verified | Workspace not linked to Vercel |
| 5 | Vercel MCP account, teams & projects | `vercel-plugin_vercel`: `get_auth_user`, `list_teams`, `list_projects` | **Mismatched / Not accessible** | Signed in as account handle `gowdasyashavanth-del` (email `[REDACTED]`), 1 team (`gowdasyashavanth-del`, `team_UpuQlpyShLmsA6jo6DMiCy1y`), **1 project only:** `ece-hub-buddy` (`prj_KC06bwsJmjRKSrgP0AFHiO8HPxaU`). **No BioVerse project visible.** | Independently verified | Connected Vercel account does not own/see BioVerse |
| 6 | Latest production deployment status, source commit, timestamp & match to Stage 3f | Blocked by #5 | **Not verified / Not accessible** | Cannot inspect BioVerse deployments without access to the BioVerse Vercel project | Blocked | Wrong Vercel account/team connected |
| 7 | Local workspace environment file (`.env`) | PowerShell `Get-ChildItem -Filter ".env*" -Force` | **Missing** | Only `.env.example` (`90` bytes) exists; **no `.env`**. Values never read/printed. | Independently verified | No local `.env` |
| 8 | Required frontend & Edge Function env-var **names** (no values) | Regex scan of `src/`, `supabase/functions/ai-tutor/index.ts`, `handler.ts`, `.env.example` | **Confirmed (names only)** | Frontend (`.env.example` & `import.meta.env`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (plus Vite built-in `BASE_URL`). Edge Function (`handler.ts` `L29–34`): `GEMINI_API_KEY` (required secret), `SUPABASE_URL` / `SUPABASE_ANON_KEY` (runtime-injected), optional `AI_TUTOR_ALLOWED_ORIGINS`, `AI_TUTOR_RATE_PER_MINUTE`, `AI_TUTOR_RATE_PER_HOUR`. | Independently verified | N/A (local static scan) |
| 9 | Production deployment env-var **names/presence** in Vercel | Blocked by #5 | **Not verified / Not accessible** | Cannot call `filter_project_envs` on BioVerse without BioVerse Vercel project ID | Blocked | Wrong Vercel account/team connected |

## Local Source Identity (Not Confirmed as Production)
- `Bioverse.in-main/src/App.jsx`: **`27,091` lines**, SHA-256 `ee0fbae15c9e1b6abbcd914365ad82c227bbb99ca19e4bab6f0d186500f0b3b9` (approved Stage 3f working snapshot, **not** linked to Git or Vercel).
- `public/brand/myvizzion-logo.png`: SHA-256 `efa35b306e8e2ecc192e84cb484061a203283c9b4430ca8ea0d02a79f0a4716e` (**unchanged**).
- Note: `$env:APPDATA\com.vercel.cli\Data\auth.json` exists locally (`True`), but its contents were **not** read (per secret-safety rules) and `vercel` CLI is not installed (`False`).

## REL-01 Conclusion
**Cannot close REL-01.** Production Git repo, Vercel project, latest deployed commit, and deployment env-var presence are all **Not accessible / Not verified**. Local Stage 3f source cannot be assumed to match the live production deployment.
