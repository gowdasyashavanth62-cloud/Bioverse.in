"""Stage 3a browser measurements + screenshots (mocked-Supabase fixture, Chromium)."""
import json, re, sys
import ui_harness as H
from playwright.sync_api import sync_playwright
OUT = "/mnt/user-data/outputs/stage3-0/3a"
MEASURE = """()=>{
 const strips=[...document.querySelectorAll('[data-testid=myvizzion-logo]')];
 const vw=innerWidth, side=document.querySelector('nav')?.parentElement;
 const sb=document.querySelector('div[style*="fixed"]');
 return {viewport:vw, logos:strips.map(s=>{const i=s.querySelector('img'),r=s.getBoundingClientRect(),ir=i.getBoundingClientRect(),cs=getComputedStyle(i);
   const region = s.closest('footer')?'footer': (s.closest('div[style*=sticky]')?'header/topbar': (s.closest('nav')===null && side && side.contains(s)?'sidebar':'other'));
   return {region, stripX:Math.round(r.x), stripY:Math.round(r.y), stripW:Math.round(r.width), stripH:Math.round(r.height), imgH:Math.round(ir.height), imgW:Math.round(ir.width),
           ratio:+(ir.width/ir.height).toFixed(4), naturalRatio:+(i.naturalWidth/i.naturalHeight).toFixed(4), natural:[i.naturalWidth,i.naturalHeight], loaded:i.complete&&i.naturalWidth>0,
           filter:cs.filter, transform:cs.transform, objectFit:cs.objectFit, bg:getComputedStyle(s).backgroundColor, rightGap:Math.round(vw-r.right)}}),
   scrollW:document.documentElement.scrollWidth, text:{brandInHeader:(document.querySelector('div[style*=sticky]')||{}).textContent||''}}}"""
res = []
r = H.Run("/tmp/dist_3a", OUT, 4230)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for mode in ("biovision", "current"):
            for w in (1280, 1024, 768, 390, 360):
                c, pg, errs = H.fresh(r, b, mode, w); pg.wait_for_timeout(500)
                m = pg.evaluate(MEASURE); m.update(mode=mode, width=w, pageErrors=errs[:3]); res.append(m)
                if w in (1280, 768, 390):
                    pg.screenshot(path=f"{OUT}/screenshots/{'ui1' if mode=='biovision' else 'ui2'}_{w}_top.png", clip={"x":0,"y":0,"width":w,"height":260 if w<768 else 300})
                if mode == "biovision" and w in (1280, 390):
                    pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(300)
                    pg.screenshot(path=f"{OUT}/screenshots/ui1_{w}_footer.png", clip={"x":0,"y":max(0,pg.evaluate('innerHeight')-190),"width":w,"height":190})
                c.close()
        # --- UI-2 mobile drawer behaviour (browser): ✕ and backdrop close, header content
        for w in (390, 360):
            c, pg, errs = H.fresh(r, b, "current", w)
            def drawer_open(): return pg.evaluate("(()=>{const nav=document.querySelector('nav'); const sb=nav.parentElement; return getComputedStyle(sb).transform!=='matrix(1, 0, 0, 1, -256, 0)' && !sb.style.transform.includes('-100%')})()")
            pg.locator("div[style*='sticky'] button").first.click(); pg.wait_for_timeout(400)
            opened = drawer_open()
            head = pg.evaluate("(()=>{const sb=document.querySelector('nav').parentElement; const h=sb.firstElementChild; return {text:h.textContent, buttons:h.querySelectorAll('button').length, imgs:h.querySelectorAll('img').length}})()")
            if w == 390: pg.screenshot(path=f"{OUT}/screenshots/ui2_390_drawer_open.png", clip={"x":0,"y":0,"width":390,"height":420})
            pg.evaluate("document.querySelector('nav').parentElement.firstElementChild.querySelector('button').click()"); pg.wait_for_timeout(400)
            closed_by_x = not drawer_open()
            pg.locator("div[style*='sticky'] button").first.click(); pg.wait_for_timeout(400)
            reopened = drawer_open()
            pg.mouse.click(370 if w == 390 else 345, 700); pg.wait_for_timeout(400)      # tap the dimmed backdrop (right of the 256px drawer)
            closed_by_backdrop = not drawer_open()
            res.append({"drawer": w, "opened": opened, "header": head, "closedByX": closed_by_x, "reopened": reopened, "closedByBackdrop": closed_by_backdrop})
            c.close()
        b.close()
finally: r.close()
json.dump(res, open(f"{OUT}/browser-measurements.json", "w"), indent=1)
for m in res:
    if "drawer" in m: print("DRAWER", m); continue
    print(f"{m['mode']:9}{m['width']:5} logos={[ (l['region'], l['stripX'], l['stripY'], l['imgH'], l['ratio'], 'rightGap='+str(l['rightGap'])) for l in m['logos']]} scrollW={m['scrollW']} errs={len(m['pageErrors'])}")
