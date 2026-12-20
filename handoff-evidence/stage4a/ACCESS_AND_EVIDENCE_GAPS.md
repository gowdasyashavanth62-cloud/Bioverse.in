# Stage 4A — Access Requirements & Evidence Gaps

## 1. Why Verification Was Blocked
This environment currently has **three separate account/project contexts**, none of which match the documented BioVerse production assets:

| Context | Connected Account / Org | Project Visible | BioVerse? |
|---|---|---|---|
| Documented BioVerse target (`BIOVERSE_HANDOFF.md` §12) | GitHub `gowdasyashavanth62-cloud` / Supabase ref `nvbaykuuxjzjeafpoexi` | `Bioverse.in` / BioVerse DB | **Target (no access)** |
| Vercel MCP (`vercel-plugin_vercel`) | `gowdasyashavanth-del` (email `[REDACTED]`) | `ece-hub-buddy` (`prj_KC06bwsJmjRKSrgP0AFHiO8HPxaU`) | **No** |
| Supabase MCP (`supabase_mcp`) | `gowdasyashavanth-del's projects` (`vercel_icfg_UAVT2MjIZ2BKTaFSfK3CtoUM`) | `ocsugehwscncdjfcrqrq` (`supabase-beige-coin-ECE-HUB-BUDDY`) | **No** |
| Local Supabase CLI | Org `uyvszfsmguqjdftfpann` | `kklvlujvyyefmydeeuyo` (`chashu6367-tech's Project`) | **No** |

*(No unrelated project was queried, modified, or linked.)*

## 2. Exact Access / Information Required From Project Owner

### For REL-01 (Production Source & Deployment)
1. **Confirm authoritative Git repository & branch** (whether `gowdasyashavanth62-cloud/Bioverse.in` is the real production repo or a stale mirror, and where the authoritative `27,091`-line codebase should live).
2. **Confirm authoritative Vercel team & project** hosting production `bioverse.in` (connect that account to the Vercel plugin, or share read-only deployment metadata: repo URL, production branch, latest deployed commit SHA, timestamp).
3. **Confirm production env-var presence (names only, never values):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
4. **Confirm if a custom Vercel preview URL** needs to be added to `DEFAULT_ALLOWED_ORIGINS` (or `AI_TUTOR_ALLOWED_ORIGINS`) in `supabase/functions/ai-tutor/handler.ts` (`L52–59` currently lists `bioverse.in`, `www.bioverse.in`, `localhost:5173/4173`, `127.0.0.1:5173/4173`).

### For REL-02 (Live Supabase, Auth, Backend, Storage & AI)
1. **Reconnect Supabase MCP or Supabase CLI** with read-only access to the actual BioVerse Supabase project (`nvbaykuuxjzjeafpoexi` — or confirm if the live project ref has changed).
2. **Confirm live Edge Function secret presence (names only):** `GEMINI_API_KEY` (and any optional `AI_TUTOR_*` overrides).
3. **Confirm `MODEL = "gemini-3.8-flash"`** (`supabase/functions/ai-tutor/handler.ts` `L72`) is valid and active for the configured Gemini API project (check without burning unnecessary quota).
4. **Provide an authorized non-privileged test student account** (if live sign-in, `student_questions`, `reveal_answer`, `notes-pdfs`, and `ai-tutor` checks are desired) — never share personal admin passwords or service-role keys in chat.

## 3. Redaction & Safety Compliance
- Zero API keys, anon keys, service-role keys, passwords, OAuth tokens, or personal emails were printed, stored, or copied into any Stage 4A file.
- Unrelated projects (`ece-hub-buddy`, `ocsugehwscncdjfcrqrq`, `kklvlujvyyefmydeeuyo`) were not inspected beyond `list_projects` identity discovery.
- Note: `$env:APPDATA\com.vercel.cli\Data\auth.json` exists on disk but was **not** read.
- Existing `http://localhost:4173` preview uses placeholder `https://fixture.test` and is explicitly **not** counted as live backend verification.

## 4. Recommended Next Step
1. Project owner confirms **which** GitHub repo, Vercel project, and Supabase project ref are the real production BioVerse targets.
2. Owner reconnects the matching account(s) (or runs the read-only checklist directly in their Vercel/Supabase dashboards and provides redacted confirmation outputs).
3. Re-run Stage 4A against the verified BioVerse accounts before approving any Git push, deployment, or Stage 4B remediation work.
