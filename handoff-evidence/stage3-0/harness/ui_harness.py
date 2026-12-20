"""Chromium computed-style snapshot harness (outside the repo; no package.json change).
Usage: python3 ui_harness.py --dist /tmp/dist_baseline --out ../baseline --modes current biovision --widths 1280 1024 768 390 360
Every state = one snapshot. A snapshot = computed style + rounded geometry of every element under #root,
a per-state hash, and horizontal-overflow metrics. Mocked data only (fixtures.py)."""
import argparse, gzip, hashlib, json, re, subprocess, sys, time, os
from playwright.sync_api import sync_playwright
import fixtures as F

PROPS = ["color","background-color","background-image","border-top-color","border-right-color","border-bottom-color","border-left-color",
 "border-top-width","border-right-width","border-bottom-width","border-left-width","border-top-style","border-top-left-radius","box-shadow",
 "font-family","font-size","font-weight","font-style","line-height","letter-spacing","text-align","text-transform","text-decoration-line",
 "opacity","display","position","margin-top","margin-right","margin-bottom","margin-left","padding-top","padding-right","padding-bottom","padding-left",
 "gap","flex-direction","justify-content","align-items","grid-template-columns","overflow-x","z-index","cursor","fill","stroke"]
SNAP_JS = """(props)=>{
 const root=document.getElementById('root'); const table=[], idx=new Map(), els=[];
 const walk=(el,path)=>{ if(['STYLE','SCRIPT','NOSCRIPT'].includes(el.tagName)) return;
   const cs=getComputedStyle(el); const sv=props.map(p=>cs.getPropertyValue(p)).join('|');
   let i=idx.get(sv); if(i===undefined){i=table.length; idx.set(sv,i); table.push(sv);}
   const r=el.getBoundingClientRect(); const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim().slice(0,24);
   els.push([path,el.tagName.toLowerCase(),own,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),i]);
   [...el.children].forEach((c,k)=>walk(c,path+'/'+c.tagName.toLowerCase()+'['+k+']')); };
 walk(root,'root');
 return {props, styleTable:table, els, scrollW:document.documentElement.scrollWidth, innerW:innerWidth, docH:document.documentElement.scrollHeight};}"""

def hsh(s): return hashlib.sha256(s.encode()).hexdigest()[:16]

class Run:
    def __init__(s, dist, out, port):
        s.out = out; s.port = port; os.makedirs(out, exist_ok=True); os.makedirs(os.path.join(out, "dumps"), exist_ok=True)
        s.srv = subprocess.Popen(["npx", "vite", "preview", "--outDir", dist, "--port", str(port), "--strictPort"], cwd=os.environ.get("BV_PROJECT", "."), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(4); s.summary = []
    def close(s): s.srv.terminate()

    def ctx(s, b, mode, w):
        h = 900 if w >= 768 else 844
        c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", locale="en-IN", timezone_id="Asia/Kolkata", reduced_motion="reduce")
        c.add_init_script("localStorage.setItem('bv_session', %s); localStorage.setItem('bioverse-ui-mode', '%s');" % (json.dumps(json.dumps(F.SESSION)), mode))
        c.add_init_script("""(()=>{let a=123456789;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};})();""")
        c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';document.head.appendChild(s)});")
        c.route(F.BASE + "/**", F.handler)
        return c

    def settle(s, pg, need=4, gap=220, limit=40):
        """Wait until the DOM (node count + text length) is unchanged for `need` consecutive reads -- avoids snapshotting mid-load."""
        last, same = None, 0
        for _ in range(limit):
            sig = pg.evaluate("(()=>{const r=document.getElementById('root');return r.getElementsByTagName('*').length+':'+r.innerText.length})()")
            same = same + 1 if sig == last else 0; last = sig
            if same >= need: return True
            pg.wait_for_timeout(gap)
        return False
    def snap(s, pg, mode, w, name, errs):
        s.settle(pg)
        d = pg.evaluate(SNAP_JS, PROPS)
        key = f"{mode}__{w}__{name}"
        blob = json.dumps(d, separators=(",", ":"))
        with gzip.open(os.path.join(s.out, "dumps", key + ".json.gz"), "wt") as f: f.write(blob)
        h = hsh(json.dumps([d["styleTable"], d["els"]]))
        s.summary.append({"key": key, "mode": mode, "width": w, "state": name, "hash": h, "elements": len(d["els"]),
                          "scrollW": d["scrollW"], "innerW": d["innerW"], "overflowPx": max(0, d["scrollW"] - d["innerW"]), "docH": d["docH"], "consoleErrors": len(errs)})
        return h

    def skip(s, mode, w, name, why): s.summary.append({"key": f"{mode}__{w}__{name}", "mode": mode, "width": w, "state": name, "skipped": why})

UI2_PAGES = ["Dashboard","AI Biology Tutor","AI Dashboard","1st PU Biology","2nd PU Biology","Notes","Diagram Center","PYQ Center","Flashcards","Quick Revision",
 "Question Bank","Tests","Game Hub","Memory Game","Community Forum","Live Classes","Progress","Study Planner","KCET Analyzer","NEET Analyzer","Leaderboard",
 "Weekly Challenges","Achievements","Rewards Store","Profile"]
UI1_PAGES = ["Home","Chapters","Practice","PYQ's","Flashcards","Quiz","Progress","Profile"]
def slug(x): return re.sub(r"[^a-z0-9]+", "-", x.lower()).strip("-")

NAV_JS = """(label)=>{const norm=t=>t.replace(/^[^A-Za-z0-9]+/,'').trim();
 const btns=[...document.querySelectorAll('nav button')].filter(b=>norm(b.textContent).startsWith(label)).sort((a,b)=>a.textContent.length-b.textContent.length);
 if(!btns.length) return false; btns[0].click(); return true;}"""

def open_drawer_if_needed(pg, mode, w):
    if w >= 768: return
    if mode == "biovision": pg.get_by_role("button", name=re.compile("navigation menu")).click()
    else: pg.locator("div[style*='sticky'] button").first.click()
    pg.wait_for_timeout(250)

def go(pg, mode, w, label):
    open_drawer_if_needed(pg, mode, w)
    ok = pg.evaluate(NAV_JS, label)
    if not ok: raise RuntimeError(f"nav item '{label}' not found")
    pg.wait_for_timeout(500)

def fresh(r, b, mode, w):
    c = r.ctx(b, mode, w); pg = c.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("console", lambda m: errs.append(m.text[:160]) if m.type == "error" and "Failed to load resource" not in m.text else None)
    pg.goto(f"http://localhost:{r.port}/"); pg.wait_for_selector("[data-testid=myvizzion-logo]", timeout=20000); pg.wait_for_timeout(700)
    return c, pg, errs

def click_text(pg, pattern, timeout=4000, exact=False, nth=0):
    loc = pg.get_by_text(pattern, exact=exact) if isinstance(pattern, str) else pg.get_by_text(pattern)
    loc.nth(nth).click(timeout=timeout); pg.wait_for_timeout(450)

def tab(pg, name):
    pg.get_by_role("button", name=name, exact=True).first.click(timeout=4000); pg.wait_for_timeout(450)

def deep_states(r, b, mode, w, only=None):
    """Interaction states. Each is isolated in a fresh page; failures are recorded, never hidden."""
    chap_label = "Chapters" if mode == "biovision" else "1st PU Biology"
    prac_label = "Practice" if mode == "biovision" else "Question Bank"
    pyq_label = "PYQ's" if mode == "biovision" else "PYQ Center"
    quiz_label = "Quiz" if mode == "biovision" else "Game Hub"
    fc_label = "Flashcards"
    def chapter_page(pg):
        go(pg, mode, w, chap_label); click_text(pg, re.compile("Unit I –")); click_text(pg, "The Living World", exact=True, nth=0)
    scenarios = {}
    def sc(name):
        def deco(fn): scenarios[name] = fn; return fn
        return deco
    @sc("chapter-videos")
    def _(pg, snap): chapter_page(pg); snap("chapter-videos")
    @sc("chapter-notes")
    def _(pg, snap): chapter_page(pg); tab(pg, "📝 Notes"); snap("chapter-notes")
    @sc("chapter-questions")
    def _(pg, snap): chapter_page(pg); tab(pg, "❓ Questions"); snap("chapter-questions"); click_text(pg, "Show Answer", nth=0); snap("chapter-questions-revealed")
    @sc("chapter-tests")
    def _(pg, snap):
        chapter_page(pg); tab(pg, "🧪 Tests"); snap("chapter-tests"); click_text(pg, "Start Test"); snap("test-running")
        pg.get_by_text(re.compile("^[A-D]\\.")).first.click(); snap("test-running-answered")
    @sc("chapter-lab")
    def _(pg, snap): chapter_page(pg); tab(pg, "🧬 Virtual Lab"); pg.wait_for_timeout(1200); snap("chapter-lab")
    @sc("practice")
    def _(pg, snap): go(pg, mode, w, prac_label); snap("practice-list"); click_text(pg, "Show Answer", nth=0); snap("practice-revealed")
    @sc("pyq")
    def _(pg, snap): go(pg, mode, w, pyq_label); snap("pyq-list"); click_text(pg, "Show Solution", nth=0); snap("pyq-revealed")
    @sc("quiz")
    def _(pg, snap):
        go(pg, mode, w, quiz_label); snap("quiz-hub"); click_text(pg, re.compile("Daily Challenge")); pg.wait_for_selector("text=Question 1 of", timeout=6000); snap("quiz-playing")
        pg.get_by_role("button", name=re.compile("^A\\.")).first.click(); snap("quiz-playing-selected")
    @sc("flashcards")
    def _(pg, snap):
        go(pg, mode, w, fc_label); snap("flashcards-browse"); click_text(pg, re.compile("tap to reveal", re.I)); snap("flashcards-flipped")
        click_text(pg, re.compile("Learn$")); snap("flashcards-learn")
    @sc("diagram-center")
    def _(pg, snap):
        if mode == "biovision": pg.get_by_role("button", name=re.compile("Diagram Center")).first.click(); pg.wait_for_timeout(500)
        else: go(pg, mode, w, "Diagram Center")
        snap("diagram-center"); pg.get_by_text("Animal Cell Structure", exact=False).first.click(timeout=6000); pg.wait_for_timeout(600); snap("diagram-opened")
    @sc("ai-tutor")
    def _(pg, snap):
        if mode == "biovision":
            (pg.get_by_role("button", name=re.compile("Ask AI")) if w >= 768 else pg.locator("button", has_text="🤖").last).first.click(timeout=6000); pg.wait_for_timeout(500)
        else: go(pg, mode, w, "AI Biology Tutor")
        snap("ai-tutor-chat")
        for lab, key in (("AI Notes Generator", "ai-notes"), ("AI Question Generator", "ai-questions"), ("AI Test Creator", "ai-test")):
            click_text(pg, re.compile(lab)); snap(key)
    @sc("profile-edit")
    def _(pg, snap): go(pg, mode, w, "Profile"); snap("profile"); click_text(pg, "Edit Profile"); snap("profile-editing")
    if mode == "current":
        @sc("community")
        def _(pg, snap): go(pg, mode, w, "Community Forum"); snap("community-feed"); click_text(pg, re.compile("Confused about semi")); snap("community-post"); 
    for name, fn in scenarios.items():
        if only and name not in only: continue
        c = pg = None
        try:
            c, pg, errs = fresh(r, b, mode, w)
            made = []
            def snap(n, _pg=pg, _errs=errs): made.append(n); r.snap(_pg, mode, w, n, _errs)
            fn(pg, snap)
        except Exception as e:
            r.skip(mode, w, name, f"{type(e).__name__}: {str(e).splitlines()[0][:140]}")
        finally:
            if c: c.close()

def run(args):
    r = Run(args.dist, args.out, args.port)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            for mode in args.modes:
                for w in args.widths:
                    if not args.only:
                        c, pg, errs = fresh(r, b, mode, w)
                        r.snap(pg, mode, w, "landing", errs)
                        pages = UI2_PAGES if mode == "current" else UI1_PAGES
                        for label in pages:
                            try: go(pg, mode, w, label); r.snap(pg, mode, w, "page-" + slug(label), errs)
                            except Exception as e: r.skip(mode, w, "page-" + slug(label), f"{type(e).__name__}: {str(e).splitlines()[0][:140]}")
                        c.close()
                    if not args.no_deep: deep_states(r, b, mode, w, args.only)
                    print(f"done {mode} {w}", flush=True)
            b.close()
    finally:
        r.close()
        path = os.path.join(args.out, f"summary_{'_'.join(args.modes)}_{'_'.join(map(str,args.widths))}{'_only' if args.only else ''}.json")
        json.dump(r.summary, open(path, "w"), indent=1); print("wrote", path, len(r.summary), "records")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--dist", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--modes", nargs="+", default=["current", "biovision"]); ap.add_argument("--widths", nargs="+", type=int, default=[1280, 1024, 768, 390, 360])
    ap.add_argument("--port", type=int, default=4180); ap.add_argument("--no-deep", action="store_true"); ap.add_argument("--only", nargs="*", help="run only these deep scenarios (skips the page sweep)"); run(ap.parse_args())
