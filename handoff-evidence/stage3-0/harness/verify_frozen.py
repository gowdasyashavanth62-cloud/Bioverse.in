"""Recompute the frozen-region hashes on a candidate src/App.jsx and compare with frozen-hashes.json.
python3 verify_frozen.py PATH/TO/src/App.jsx PATH/TO/logo.png ../frozen-hashes.json"""
import re, sys, hashlib, json
src_p, logo_p, ref_p = sys.argv[1:4]
src = open(src_p, encoding="utf-8").read(); L = src.split("\n"); ref = json.load(open(ref_p))
sha = lambda t: hashlib.sha256(t.encode("utf-8")).hexdigest()
def find(pat, start=0): return next(i for i in range(start, len(L)) if re.search(pat, L[i]))
a = find(r"DIAGRAM ASSETS")
while a > 0 and L[a-1].startswith("//"): a -= 1
b = find(r"^function NotesView")
while b > 0 and (L[b-1].startswith("//") or L[b-1].strip() == ""): b -= 1
d0 = find(r"^const DIAGRAM_DATA ?="); depth = 0; d1 = d0
for i in range(d0, len(L)):
    depth += L[i].count("[") - L[i].count("]")
    if depth <= 0 and i > d0 or (depth <= 0 and "]" in L[i]): d1 = i; break
n0 = find(r"normalizeDiagram")
while not re.match(r"^(function|const) ", L[n0]): n0 -= 1
depth = 0; n1 = n0
for i in range(n0, len(L)):
    depth += L[i].count("{") - L[i].count("}")
    if depth <= 0 and i > n0: n1 = i; break
got = {"diagram_engine": sha("\n".join(L[a:b])), "DIAGRAM_DATA": sha("\n".join(L[d0:d1+1])), "normalizeDiagram": sha("\n".join(L[n0:n1+1]))}
ok = True
for k, h in got.items():
    same = h == ref["regions"][k]["sha256"]; ok &= same
    print(f"{k:18} lines {a+1 if k=='diagram_engine' else (d0+1 if k=='DIAGRAM_DATA' else n0+1)}-{b if k=='diagram_engine' else (d1+1 if k=='DIAGRAM_DATA' else n1+1)}  sha256 {h[:16]}…  {'UNCHANGED' if same else 'CHANGED !!!'}")
lg = hashlib.sha256(open(logo_p, "rb").read()).hexdigest(); lok = lg == ref["logo_sha256"]; ok &= lok
print(f"logo               sha256 {lg}  {'UNCHANGED' if lok else 'CHANGED !!!'}")
sys.exit(0 if ok else 1)
