
import json, re
from playwright.sync_api import sync_playwright
BASE = "https://rahmanidouae2005-source.github.io/douae-portfolio/"
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True)
    pg = b.new_page(viewport={"width":1440,"height":900}); errs=[]
    pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "#digital-twin", wait_until="networkidle"); pg.wait_for_timeout(1500)
    skip = pg.locator("[role='dialog'] button[aria-label='Ignorer']")
    if skip.count(): skip.first.click()
    pg.locator("#digital-twin button", has_text="The DR Experience").first.click(); pg.wait_for_timeout(2500)
    out["game_buttons_start"] = pg.locator("[role='dialog'] button").all_inner_texts()[:30]
    # try clicking mission 5 entries if selectable
    m5 = pg.locator("[role=dialog] button", has_text=re.compile(r"^M5$"))
    out["m5_candidates"] = m5.count()
    for i in range(m5.count()):
        try:
            if m5.nth(i).is_enabled():
                m5.nth(i).click(timeout=3000); pg.wait_for_timeout(1200); break
        except Exception as e:
            pass
    txt = pg.evaluate("document.body.innerText")
    out["beyond_text_found"] = [l.strip() for l in txt.splitlines() if "réalisations ci-dessous" in l or "Beyond the Desk —" in l]
    out["admin_hits"] = [l.strip() for l in txt.splitlines() if re.search(r"admin studio|\badmin\b", l, re.I)]
    out["errors"] = errs
    pg.screenshot(path="/workspace/douae-portfolio/qa-admin-daygame.png")
    b.close()
print(json.dumps(out, indent=1, ensure_ascii=False))
