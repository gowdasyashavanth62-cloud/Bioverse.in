"""Compare two harness output folders (baseline vs candidate).
python3 compare.py BASELINE_DIR CANDIDATE_DIR [--allow allowlist.json] [--mode current]
Exit 0 only if no unexpected differences. An allowlist entry = {"state": "<regex>", "width": [..optional..], "path_prefix": "<dom path prefix>", "reason": "..."}.
Elements are matched by DOM path. Rule kinds (first matching path_prefix wins):
  "structure" (default): everything under the prefix may change (approved replaced/moved block).
  "styles":    nodes may appear/disappear and move, but surviving nodes must keep identical computed styles.
  "height_only": (with "path_exact") the container's height may change; nothing else. With "allow_y": true + "ref", it may also move vertically (shift recorded under ref).
  "height_follows_dy": (with "path_exact": [...], "ref": "<dy prefix>") container height may change, and only by the same amount as the content shift of the ref rule.
  "dy":        nodes must be unchanged except for a vertical shift, and all shifts under the prefix must be the SAME value.
               optional "bottom_fixed_ok": a flex-fill node may change top+height if its bottom edge is unchanged; optional "ignore_props": computed props to ignore (e.g. margin-right resolved from auto).
Anything not covered by a rule must be byte-identical."""
import argparse, glob, gzip, json, os, re, sys
def load_summary(d):
    out = {}
    files = sorted(glob.glob(os.path.join(d, "summary_*.json")), key=lambda f: f.endswith("_only.json"))   # *_only.json (targeted re-captures) are applied last and override
    for f in files:
        for r in json.load(open(f)):
            if f.endswith("_only.json") or r["key"] not in out or "skipped" in out[r["key"]]: out[r["key"]] = r
    return out
def load_dump(d, key):
    with gzip.open(os.path.join(d, "dumps", key + ".json.gz"), "rt") as f: return json.load(f)
def allowed(entry, key, state, width, path):
    return re.fullmatch(entry["state"], state) and (not entry.get("width") or width in entry["width"]) and (not entry.get("path_prefix") or path.startswith(entry["path_prefix"]))
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("base"); ap.add_argument("cand"); ap.add_argument("--allow"); ap.add_argument("--mode"); ap.add_argument("--width", type=int); ap.add_argument("--max-detail", type=int, default=8)
    a = ap.parse_args(); allow = json.load(open(a.allow)) if a.allow else []
    B, C = load_summary(a.base), load_summary(a.cand); bad = 0; same = 0; skipped = 0; report = []
    for key, rb in sorted(B.items()):
        if a.mode and rb["mode"] != a.mode: continue
        if a.width and rb["width"] != a.width: continue
        if "skipped" in rb: skipped += 1; continue
        rc = C.get(key)
        if rc is None or "skipped" in rc: report.append((key, "MISSING/SKIPPED in candidate")); bad += 1; continue
        if rb["hash"] == rc["hash"]: same += 1; continue
        db, dc = load_dump(a.base, key), load_dump(a.cand, key)
        sb = {e[0]: (e, db["styleTable"][e[7]]) for e in db["els"]}; sc = {e[0]: (e, dc["styleTable"][e[7]]) for e in dc["els"]}
        rules = [x for x in allow if re.fullmatch(x.get("state", ".*"), rb["state"]) and (not x.get("width") or rb["width"] in x["width"])]
        diffs = []; dys = {}; hd = {}
        names = db["props"]
        rob = sb["root"][0][4]; roc = sc["root"][0][4]; rxb = sb["root"][0][3]; rxc = sc["root"][0][3]                          # root.y == -scrollY: lets us compare document-relative positions
        for p in sorted(set(sb) | set(sc)):
            rule = next((x for x in rules if (p in x["path_exact"] if "path_exact" in x else p.startswith(x.get("path_prefix", "")))), None)
            kind = rule.get("kind", "structure") if rule else None
            if kind == "structure": continue                                   # approved region: anything may change
            if p not in sb or p not in sc:
                if kind == "styles": continue                                  # approved region: nodes may appear/disappear, surviving nodes must keep their styles
                diffs.append((p, "ADDED" if p not in sb else "REMOVED")); continue
            (eb, stb), (ec, stc) = sb[p], sc[p]
            if rule and rule.get("scroll_normalised"):
                eb = list(eb); ec = list(ec); eb[4] -= rob; ec[4] -= roc; eb[3] -= rxb; ec[3] -= rxc      # remove the scroll offset, vertical and horizontal (not a layout change)
            ign = set(rule.get("ignore_props", [])) if rule else set()
            tp = rule.get("ignore_text_pattern") if rule else None
            if tp and eb[1] == ec[1] and re.fullmatch(tp, eb[2] or "") and re.fullmatch(tp, ec[2] or ""): ec = list(ec); ec[2] = eb[2]   # time-dependent text (countdown)
            ch = [f"{names[i]}: {x} -> {y}" for i, (x, y) in enumerate(zip(stb.split('|'), stc.split('|'))) if x != y and names[i] not in ign]
            if kind == "styles":
                if ch: diffs.append((p, "style " + "; ".join(ch)[:200]))
                continue
            if kind == "height_only":                                          # container grows/shrinks (e.g. a taller footer); nothing else may change
                if eb[1:6] == ec[1:6] and not ch: continue
                if rule.get("allow_y") and eb[1:4] == ec[1:4] and eb[5] == ec[5] and not ch:   # ...optionally also moves vertically (e.g. a shorter header above it); the shift is recorded
                    dys.setdefault(rule["ref"], set()).add(ec[4] - eb[4]); continue
                diffs.append((p, f"container changed more than height: {eb[1:7]} -> {ec[1:7]} {'; '.join(ch)[:100]}")); continue
            if kind == "height_follows_dy":                                    # container whose height is the sum of shifted children: only its height may change
                if eb[1:6] == ec[1:6] and not ch:
                    hd.setdefault(rule["ref"], set()).add(ec[6] - eb[6]); continue
                diffs.append((p, f"container changed more than height: {eb[1:7]} -> {ec[1:7]} {'; '.join(ch)[:100]}")); continue
            same_layout = eb[1:5] == ec[1:5] and eb[5:7] == ec[5:7]            # tag,text,x,y? (see below)
            if kind == "dy" and eb[5] == 0 and eb[6] == 0 and ec[5] == 0 and ec[6] == 0 and not ch: continue   # un-rendered nodes (e.g. <option>) have no layout position
            if kind == "dy":                                                   # only a vertical shift is allowed; record it for the uniformity check
                if eb[1] == ec[1] and eb[2] == ec[2] and eb[3] == ec[3] and eb[5:7] == ec[5:7] and not ch:
                    if eb[4] != ec[4]: dys.setdefault(rule["path_prefix"], set()).add(ec[4] - eb[4])
                    continue
                # flex-fill element whose top moved but whose BOTTOM edge did not (e.g. a flex:1 nav under a taller header)
                if rule.get("bottom_fixed_ok") and eb[1] == ec[1] and eb[2] == ec[2] and eb[3] == ec[3] and eb[5] == ec[5] and not ch and eb[4] + eb[6] == ec[4] + ec[6]:
                    continue
                diffs.append((p, f"not a pure vertical shift: {eb[1:7]} -> {ec[1:7]} {'; '.join(ch)[:120]}")); continue
            if eb[1:7] != ec[1:7]: diffs.append((p, f"geometry/text {eb[1:7]} -> {ec[1:7]}"))
            elif ch: diffs.append((p, "; ".join(ch)[:200]))
        for pref, vals in dys.items():
            if len(vals) > 1: diffs.append((pref, f"vertical shift is not uniform: {sorted(vals)}"))
        for ref, vals in hd.items():                                            # container height change must equal the content shift
            exp = dys.get(ref, {0})
            lo, hi = (min(exp | {0}), max(exp | {0})) if len(exp) == 1 else (0, 0)
            if len(exp) == 1 and not all(lo <= v <= hi for v in vals): diffs.append((ref, f"container height change {sorted(vals)} is outside [0, content shift {sorted(exp)}] (min-height pages change by less than the shift)"))
            elif len(exp) > 1: diffs.append((ref, "no single content shift to compare container heights with"))
        rb["_dys"] = {k: sorted(v) for k, v in dys.items()}
        if diffs: bad += 1; report.append((key, f"{len(diffs)} unexpected differences", diffs[:a.max_detail]))
        else: same += 1
    print(f"identical: {same} | with unexpected differences: {bad} | baseline-skipped (not comparable): {skipped}")
    for r in report:
        print("-", r[0], "::", r[1])
        for d in (r[2] if len(r) > 2 else []): print("     ", d[0], "=>", d[1])
    sys.exit(1 if bad else 0)
main()
