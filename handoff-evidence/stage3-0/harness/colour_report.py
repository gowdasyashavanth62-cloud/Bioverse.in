"""Static hard-coded-colour report for src/App.jsx (read-only analysis).
python3 colour_report.py PATH/TO/src/App.jsx OUT_DIR"""
import re, sys, json, collections, hashlib
src_path, out_dir = sys.argv[1], sys.argv[2]
L = open(src_path, encoding="utf-8").read().split("\n")
BUCKETS = {
 "neutral": "#FFFFFF #000000 #F3F4F6 #F9FAFB #E5E7EB #D1D5DB #9CA3AF #6B7280 #4B5563 #374151 #1F2937 #111827 #F8FAFC #F1F5F9 #E2E8F0 #CBD5E1 #94A3B8 #64748B #475569 #334155 #1E293B #0F172A #0D1F17 #FAFAFA #F5F5F5 #EEEEEE #E5E5E5",
 "success-green": "#10B981 #059669 #34D399 #6EE7B7 #A7F3D0 #16A34A #ECFDF5 #D1FAE5 #F0FDF4 #065F46 #047857 #22C55E #BBF7D0 #DCFCE7",
 "brand-dark-green": "#0A5C36 #064E3B #022C22 #065F46 #E5F7EF #F8FFFE",
 "error-red": "#DC2626 #EF4444 #FCA5A5 #FEF2F2 #B91C1C #991B1B #FECACA #F87171 #FEE2E2 #7F1D1D",
 "warning-amber": "#F59E0B #D97706 #FEF3C7 #FDE68A #FCD34D #B45309 #92400E #78350F #FBBF24 #FFFBEB #F97316 #FB923C #FED7AA #EA580C",
 "ai-purple": "#7C3AED #6D28D9 #EDE9FE #4C1D95 #A78BFA #C4B5FD #8B5CF6 #5B21B6 #DDD6FE #F5F3FF #A855F7 #9333EA #F472B6 #EC4899",
 "info-blue": "#2563EB #0EA5E9 #EFF6FF #BFDBFE #6366F1 #EEF2FF #4338CA #3730A3 #1E1B4B #312E81 #818CF8 #A5B4FC #E0F2FE #3B82F6 #1D4ED8 #60A5FA #93C5FD #C7D2FE #1E3A8A",
}
B = {h.upper(): k for k, v in BUCKETS.items() for h in v.split()}
def bucket(h): return B.get(h.upper(), "other")
ADMIN = set("AdminPanel AdminPanelFull AdminLoginGated AdminSidebar AdminDashboard ContentCMS VideoManager VideoFormModal NotesManager UploadNoteModal QuestionManager QuestionFormModal TestBuilder StudentManager SubscriptionManager AnalyticsCenter NotificationCenter BulkImport AuditLog AdminSettings PYQManager Modal Confirm AdminBarChart AdminLine".split())
AUTH = set("Landing Auth RoleSelect TeacherAuth StudentAuth".split())
SHELL = set("BioVisionShell BioVisionNav BioVisionFooter MyVizzionLogo CurrentShell SidebarWithAI Sidebar GlobalAppStyles ActivePage App BioVisionHome Dashboard".split())
# frozen engine region (same markers as frozen-hashes.json)
a = next(i for i, l in enumerate(L) if "DIAGRAM ASSETS" in l); 
while a > 0 and L[a-1].startswith("//"): a -= 1
n = next(i for i, l in enumerate(L) if l.startswith("function NotesView")); b = n
while b > 0 and (L[b-1].startswith("//") or not L[b-1].strip()): b -= 1
FROZEN = (a, b)
decl_re = re.compile(r"^(?:export default )?(?:async )?function ([A-Za-z_]\w*)\(|^(?:const|let) ([A-Za-z_]\w*) ?=")
comp_like = re.compile(r"^(?:export default )?function [A-Z]|^const [A-Z]\w* = (?:\(|async|function|React\.memo)")
starts = []; DATA = set()
for i, l in enumerate(L):
    m = decl_re.match(l)
    if m:
        nm = m.group(1) or m.group(2); starts.append((i, nm))
        if not comp_like.match(l): DATA.add(nm)
rows = []; first = starts[0][0]
segs = [(0, first, "(module-level data/tokens/styles before first component)")] + [(s, (starts[k+1][0] if k+1 < len(starts) else len(L)), nm) for k, (s, nm) in enumerate(starts)]
def audience(i0, name):
    if FROZEN[0] <= i0 < FROZEN[1]: return "frozen-diagram-engine"
    if name in ADMIN: return "admin"
    if name in AUTH: return "auth/landing"
    if name in SHELL: return "shell/ui"
    if name.startswith("("): return "module-level"
    if name in DATA: return "data/config (non-component)"
    return "student-facing"
hex_re = re.compile(r"#[0-9A-Fa-f]{6}\b"); rgba_re = re.compile(r"rgba?\([^)]*\)"); T_re = re.compile(r"\bT\.(\w+)"); S_re = re.compile(r"\bS\.(\w+)")
alpha_re = re.compile(r"\$\{T\.\w+\}[0-9A-Fa-f]{2}\b|\bT\.\w+\s*\+\s*[\"']")
totals = collections.defaultdict(lambda: collections.Counter()); purple_sites = []; alpha_sites = []; tpurple_sites = []
for s, e, name in segs:
    txt = "\n".join(L[s:e]); aud = audience(s, name)
    hx = hex_re.findall(txt); bc = collections.Counter(bucket(h) for h in hx)
    tcount = collections.Counter(T_re.findall(txt)); scount = collections.Counter(S_re.findall(txt))
    rows.append({"component": name, "audience": aud, "lines": [s+1, e], "size": e-s, "hex": len(hx), "rgba": len(rgba_re.findall(txt)), "buckets": dict(bc),
                 "T_uses": sum(tcount.values()), "T_by_token": dict(tcount), "S_uses": sum(scount.values())})
    for k, v in bc.items(): totals[aud][k] += v
    totals[aud]["_hex_total"] += len(hx); totals[aud]["_T_uses"] += sum(tcount.values()); totals[aud]["_S_uses"] += sum(scount.values())
    for i in range(s, e):
        l = L[i]
        if aud in ("student-facing", "shell/ui") and any(bucket(h) == "ai-purple" for h in hex_re.findall(l)): purple_sites.append((i+1, name, l.strip()[:110]))
        if aud in ("student-facing", "shell/ui") and re.search(r"\bT\.purple\b", l): tpurple_sites.append((i+1, name, l.strip()[:110]))
        for m in alpha_re.finditer(l): alpha_sites.append((i+1, name, aud, m.group(0), l.strip()[:100]))
json.dump({"source_sha256": hashlib.sha256("\n".join(L).encode()).hexdigest(), "frozen_lines": [FROZEN[0]+1, FROZEN[1]], "components": rows,
           "totals_by_audience": {k: dict(v) for k, v in totals.items()}, "ai_purple_literal_sites": purple_sites, "T_purple_sites": tpurple_sites, "alpha_suffix_sites": alpha_sites},
          open(out_dir + "/colour-report.json", "w"), indent=1, ensure_ascii=False)
md = ["# Hard-coded colour report (stage 3-0, read-only)", "", f"Source: `src/App.jsx`, {len(L):,} lines, sha256 `{hashlib.sha256(chr(10).join(L).encode()).hexdigest()[:16]}…`. "
      f"{len([r for r in rows if not r['component'].startswith('(')])} top-level components. Frozen diagram-engine region: lines {FROZEN[0]+1}–{FROZEN[1]} (analysed, never to be edited).", "",
      "## Totals by audience", "", "| audience | hex literals | T.* uses | S.* uses | neutral | success-green | brand-dark-green | error-red | warning-amber | ai-purple | info-blue | other |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
for aud in ["student-facing", "shell/ui", "frozen-diagram-engine", "admin", "auth/landing", "data/config (non-component)", "module-level"]:
    t = totals.get(aud, {}); md.append(f"| {aud} | {t.get('_hex_total',0)} | {t.get('_T_uses',0)} | {t.get('_S_uses',0)} | " + " | ".join(str(t.get(k, 0)) for k in ["neutral","success-green","brand-dark-green","error-red","warning-amber","ai-purple","info-blue","other"]) + " |")
md += ["", "Reading guide: **neutral / success / error / warning** literals are intended to stay as they are (semantic or neutral). **brand-dark-green**, **ai-purple** and **other** literals in student-facing components are the ones that bypass the token system and may need per-site handling in 3c–3e.", "",
       "## Student-facing components with the most hard-coded colours", "", "| component | lines | hex | rgba() | T.* | S.* | brand-green | ai-purple | other |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
stu = sorted([r for r in rows if r["audience"] == "student-facing" and r["hex"] > 0], key=lambda r: -r["hex"])
for r in stu[:45]: md.append(f"| {r['component']} | {r['lines'][0]}–{r['lines'][1]} | {r['hex']} | {r['rgba']} | {r['T_uses']} | {r['S_uses']} | {r['buckets'].get('brand-dark-green',0)} | {r['buckets'].get('ai-purple',0)} | {r['buckets'].get('other',0)} |")
md += ["", f"({len(stu)} student-facing components contain at least one hex literal; top 45 shown, full list in `colour-report.json`.)", "",
       "## Token (`T.*`) usage across student-facing + shell components", ""]
tt = collections.Counter()
for r in rows:
    if r["audience"] in ("student-facing", "shell/ui"): tt.update(r["T_by_token"])
md.append(", ".join(f"`{k}`={v}" for k, v in sorted(tt.items(), key=lambda x: -x[1])))
dat = sorted([r for r in rows if r["audience"] == "data/config (non-component)" and r["hex"] > 0], key=lambda r: -r["hex"])[:8]
md += ["", "## Largest non-component data/config blocks with colours (e.g. Virtual Lab configs — not restyled by token changes)", "", "| block | lines | hex |", "|---|---:|---:|"] + [f"| {r['component']} | {r['lines'][0]}–{r['lines'][1]} | {r['hex']} |" for r in dat]
md += ["", f"## Purple (AI accent) sites to remap in UI-1 only — {len(purple_sites)} hex-literal lines + {len(tpurple_sites)} `T.purple` lines (student-facing/shell)", ""]
by = collections.Counter(n for _, n, _ in purple_sites + tpurple_sites)
md.append(", ".join(f"{k}: {v}" for k, v in by.most_common())); md.append("")
md += [f"## `T.*` + hex-alpha concatenation sites ({len(alpha_sites)}) — these break if a token becomes `var(...)`", ""]
for ln, nm, aud, m, snip in alpha_sites: md.append(f"- line {ln} · {nm} ({aud}) · `{m}` · `{snip}`")
md += ["", "## Notes", "- Buckets are keyed on exact hex values (see `BUCKETS` in `colour_report.py`); anything not listed is `other` and needs a human decision.",
       "- Semantic review caveat: the same green can mean *brand* or *correct answer*. The report counts literals; it cannot tell intent. Per-site review happens in the stage that touches the component.",
       "- `rgba()` literals (shadows/overlays) are counted but not bucketed."]
open(out_dir + "/colour-report.md", "w", encoding="utf-8").write("\n".join(md))
print("\n".join(md[:24])); print("...\nalpha sites:", len(alpha_sites), "| purple lines:", len(purple_sites), "+", len(tpurple_sites))
