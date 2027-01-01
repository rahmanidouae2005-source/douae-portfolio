
import json, re
from playwright.sync_api import sync_playwright
BASE = "https://rahmanidouae2005-source.github.io/douae-portfolio/"
out = {}
def adm(page):
    t = page.evaluate("document.body.innerText")
    hits = [l.strip() for l in t.splitlines() if re.search(r"admin studio|\badmin\b", l, re.I)]
    hits += page.evaluate("""() => [...document.querySelectorAll('[title],[aria-label],[data-testid]')].filter(e=>e.getBoundingClientRect().width>0).flatMap(e=>['title','aria-label','data-testid'].map(a=>e.getAttribute(a)).filter(v=>v&&/admin/i.test(v)))""")
    return hits
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True)
    ctx = b.new_context(viewport={"width":1440,"height":900})
    pg = ctx.new_page(); errs=[]
    pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE, wait_until="networkidle"); pg.wait_for_timeout(1500)
    skip = pg.locator("[role='dialog'] button[aria-label='Ignorer']")
    if skip.count(): skip.first.click()
    pg.wait_for_timeout(500)
    pg.locator("header button[aria-label='Toggle language']").first.click(); pg.wait_for_timeout(800)
    out["lang_after_toggle"] = pg.locator("header button[aria-label='Toggle language']").first.inner_text()
    out["home_en"] = adm(pg)
    pg.goto(BASE + "#cv", wait_until="networkidle"); pg.wait_for_timeout(2000)
    out["cv_en_subtitle"] = pg.evaluate("""() => { const h=[...document.querySelectorAll('h2')].find(x=>/CV Digital|Dynamic Digital/.test(x.textContent)); return h ? h.parentElement.innerText : null }""")
    out["cv_en"] = adm(pg)
    pg.goto(BASE + "#digital-twin", wait_until="networkidle"); pg.wait_for_timeout(2000)
    out["twin_en"] = adm(pg)
    # recruiter mode
    pg.goto(BASE, wait_until="networkidle"); pg.wait_for_timeout(1500)
    skip = pg.locator("[role='dialog'] button[aria-label='Ignorer'], [role='dialog'] button[aria-label='Skip']")
    if skip.count(): skip.first.click()
    rec = pg.locator("header button", has_text=re.compile("Recruteur|Recruiter"))
    if rec.count():
        rec.first.click(); pg.wait_for_timeout(1500)
        out["recruiter"] = adm(pg)
    # A Day with Douae mission 5 via initialMission is internal; open game and try to reach mission 5 text
    pg.goto(BASE, wait_until="networkidle"); pg.wait_for_timeout(1500)
    skip = pg.locator("[role='dialog'] button[aria-label='Ignorer'], [role='dialog'] button[aria-label='Skip']")
    if skip.count(): skip.first.click()
    sec = pg.locator("#digital-twin")
    sec.scroll_into_view_if_needed(); pg.wait_for_timeout(800)
    btns = pg.locator("#digital-twin button").all_inner_texts()
    out["twin_buttons"] = btns
    out["errors"] = errs
    b.close()
print(json.dumps(out, indent=1, ensure_ascii=False))
