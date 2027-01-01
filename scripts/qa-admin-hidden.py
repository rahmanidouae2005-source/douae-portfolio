
import json, re, sys
from playwright.sync_api import sync_playwright

BASE = "https://rahmanidouae2005-source.github.io/douae-portfolio/"
ADMIN_RE = re.compile(r"admin", re.I)
report = {}

def collect_errors(page, bucket):
    page.on("console", lambda m: bucket.append("console:" + m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: bucket.append("pageerror:" + str(e)))
    page.on("requestfailed", lambda r: bucket.append("reqfailed:" + r.url))
    page.on("response", lambda r: bucket.append(f"http{r.status}:{r.url}") if r.status >= 400 else None)

def visible_admin(page):
    hits = []
    txt = page.evaluate("document.body.innerText")
    for line in txt.splitlines():
        if ADMIN_RE.search(line) and not re.search(r"conseil d.administration|administrat", line, re.I):
            hits.append("text:" + line.strip())
        elif re.search(r"admin studio|\badmin\b", line, re.I):
            hits.append("text:" + line.strip())
    attrs = page.evaluate("""() => {
      const out = [];
      for (const el of document.querySelectorAll('[title],[aria-label],[placeholder],[data-testid],alt')) {
        const r = el.getBoundingClientRect();
        const vis = r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        if (!vis) continue;
        for (const a of ['title','aria-label','placeholder','data-testid']) {
          const v = el.getAttribute(a);
          if (v && /admin/i.test(v)) out.push(a + ':' + v);
        }
      }
      return out;
    }""")
    hits += attrs
    return hits

def dismiss(page):
    page.wait_for_timeout(1500)
    for sel in ["button[aria-label*='Fermer']", "button[aria-label*='Close']"]:
        pass
    # close visitor journey modal if present by pressing Escape
    skip = page.locator("[role='dialog'] button[aria-label='Ignorer'], [role='dialog'] button[aria-label='Skip']")
    if skip.count():
        skip.first.click()
    page.wait_for_timeout(600)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True)
    for name, vp in [("desktop", {"width":1440,"height":900}), ("mobile", {"width":375,"height":812})]:
        ctx = browser.new_context(viewport=vp, locale="fr-FR")
        page = ctx.new_page()
        errs = []
        collect_errors(page, errs)
        res = {}
        page.goto(BASE, wait_until="networkidle")
        dismiss(page)
        res["home_initial"] = visible_admin(page)
        if name == "mobile":
            btn = page.locator("header button:has(svg.lucide-menu)")
            if btn.count():
                btn.first.click(force=True); page.wait_for_timeout(600)
                res["mobile_menu"] = visible_admin(page)
                page.keyboard.press("Escape")
        # scroll through page
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(1500)
        res["home_scrolled"] = visible_admin(page)
        res["admin_btn_testids"] = page.locator("[data-testid='navbar-admin-btn'], [data-testid='open-admin-studio-btn']").count()
        # command palette
        page.keyboard.press("Control+k")
        page.wait_for_timeout(800)
        res["command_palette_open"] = page.locator("[role='dialog'], [cmdk-root]").count()
        res["command_palette"] = visible_admin(page)
        page.keyboard.press("Escape"); page.wait_for_timeout(400)
        # CV
        page.goto(BASE + "#cv", wait_until="networkidle"); page.wait_for_timeout(2000)
        res["cv"] = visible_admin(page)
        res["cv_subtitle"] = page.evaluate("""() => { const h=[...document.querySelectorAll('h2')].find(x=>/CV Digital|Dynamic Digital/.test(x.textContent)); return h ? h.parentElement.innerText : null }""")
        page.keyboard.press("Escape")
        # digital twin
        page.goto(BASE + "#digital-twin", wait_until="networkidle"); page.wait_for_timeout(2500)
        page.locator("#digital-twin").scroll_into_view_if_needed()
        page.wait_for_timeout(1000)
        res["digital_twin"] = visible_admin(page)
        # switch to EN and recheck home + cv
        page.goto(BASE, wait_until="networkidle"); dismiss(page)
        lang_btn = page.locator("header button", has_text=re.compile(r"^EN$"))
        if lang_btn.count():
            lang_btn.first.click(); page.wait_for_timeout(800)
            res["home_en"] = visible_admin(page)
            page.goto(BASE + "#cv", wait_until="networkidle"); page.wait_for_timeout(2000)
            res["cv_en"] = visible_admin(page)
        else:
            res["home_en"] = "EN toggle not found"
        res["errors"] = errs
        page.screenshot(path=f"/workspace/douae-portfolio/qa-admin-hidden-{name}.png")
        report[name] = res

        # private access: #admin
        page2 = ctx.new_page(); e2 = []; collect_errors(page2, e2)
        page2.goto(BASE + "#admin", wait_until="networkidle"); page2.wait_for_timeout(3000)
        res["hash_admin_dialog"] = page2.locator("[aria-label='DR Admin Studio']").count()
        res["hash_admin_text_visible"] = "DR Admin Studio" in page2.evaluate("document.body.innerText")
        res["hash_admin_robots"] = page2.evaluate("document.querySelector('meta[name=robots]')?.content")
        res["hash_admin_errors"] = list(e2)
        page2.screenshot(path=f"/workspace/douae-portfolio/qa-admin-hash-{name}.png")
        page2.close()

        # private access: Ctrl+Shift+A
        page3 = ctx.new_page(); e3 = []; collect_errors(page3, e3)
        page3.goto(BASE, wait_until="networkidle"); dismiss(page3)
        res["shortcut_before"] = page3.locator("[aria-label='DR Admin Studio']").count()
        page3.keyboard.press("Control+Shift+A"); page3.wait_for_timeout(3000)
        res["shortcut_open"] = page3.locator("[aria-label='DR Admin Studio']").count()
        res["shortcut_text_visible"] = "DR Admin Studio" in page3.evaluate("document.body.innerText")
        page3.screenshot(path=f"/workspace/douae-portfolio/qa-admin-shortcut-{name}.png")
        page3.keyboard.press("Control+Shift+A"); page3.wait_for_timeout(1200)
        res["shortcut_toggle_close"] = page3.locator("[aria-label='DR Admin Studio']").count()
        # Meta+Shift+A (Mac)
        page3.keyboard.press("Meta+Shift+A"); page3.wait_for_timeout(2500)
        res["meta_shortcut_open"] = page3.locator("[aria-label='DR Admin Studio']").count()
        res["shortcut_errors"] = list(e3)
        page3.close()
        ctx.close()
    browser.close()
print(json.dumps(report, indent=1, ensure_ascii=False))
