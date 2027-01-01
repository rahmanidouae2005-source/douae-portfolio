
import json, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4173/douae-portfolio/"
TAG = sys.argv[2] if len(sys.argv) > 2 else "local"
ENDPOINT = "https://formsubmit.co/ajax/rahmanidouae2005@gmail.com"
VIEWPORTS = [(1440, 900), (390, 844), (360, 800)]
out = {"base": BASE, "results": [], "passed": True}

def check(res, name, ok, detail=None):
    res["checks"][name] = {"pass": bool(ok), "detail": detail}
    if not ok:
        res["pass"] = False
        out["passed"] = False

def overflow(page):
    return page.evaluate("""() => {
      const vw = document.documentElement.clientWidth;
      const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
      const clipped = [];
      const root = document.getElementById('contact');
      root.querySelectorAll('a, button, input, textarea').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.right > vw + 1 || r.left < -1) clipped.push((el.innerText || el.id || el.tagName).trim().slice(0, 40));
        if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible' && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') clipped.push('inner:' + (el.innerText || '').trim().slice(0, 40));
      });
      return {vw, sw, clipped};
    }""")

def shot(page, name):
    page.locator('[data-testid="digital-envelope"]').scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    page.locator('[data-testid="digital-envelope"]').screenshot(path=f"/workspace/douae-portfolio/qa-envelope-{TAG}-{name}.png")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    for (w, h) in VIEWPORTS:
        res = {"viewport": f"{w}x{h}", "checks": {}, "pass": True, "console_errors": [], "page_errors": [], "failed_requests": []}
        ctx = browser.new_context(viewport={"width": w, "height": h}, locale="fr-FR")
        page = ctx.new_page()
        page.on("console", lambda m, r=res: r["console_errors"].append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e, r=res: r["page_errors"].append(str(e)))
        page.on("requestfailed", lambda rq, r=res: r["failed_requests"].append(rq.url) if "formsubmit" not in rq.url else None)
        captured = []
        def handler(route, request):
            if request.method == "OPTIONS":
                route.fulfill(status=200, headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept"}, body="")
                return
            captured.append({"method": request.method, "url": request.url, "body": json.loads(request.post_data or "{}")})
            page.wait_for_timeout(500)
            route.fulfill(status=200, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps({"success": "true", "message": "ok"}))
        page.route("https://formsubmit.co/**", handler)

        page.goto(BASE + "#contact", wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1000)
        env = page.locator('[data-testid="digital-envelope"]')
        env.scroll_into_view_if_needed()
        closed = page.locator('[data-testid="envelope-closed"]').is_visible()
        form_visible = page.locator('[data-testid="contact-form"]').count() > 0
        check(res, "envelope_closed_by_default", closed and not form_visible, {"closed": closed, "form": form_visible})
        seal_txt = page.locator('[data-testid="envelope-seal-btn"] svg text').all_text_contents()
        check(res, "wax_seal_DR", "DR" in [t.strip() for t in seal_txt], seal_txt)
        btn_label = page.locator('[data-testid="envelope-toggle-btn"]').inner_text().strip()
        check(res, "open_button_label", "Ouvrir l’enveloppe" in btn_label or "Ouvrir l'enveloppe" in btn_label, btn_label)
        mast = env.inner_text()
        check(res, "correspondence_card_label", "CARTE DE CORRESPONDANCE" in mast.upper())
        o = overflow(page)
        check(res, "no_overflow_closed", o["sw"] <= o["vw"] and not o["clipped"], o)
        # header clearance vs fixed navbar
        hdr = page.evaluate("""() => { const n = document.querySelector('nav, header'); const e = document.querySelector('[data-testid="digital-envelope"]'); const nb = n ? n.getBoundingClientRect().bottom : 0; return {navBottom: nb, envTop: e.getBoundingClientRect().top}; }""")
        res["header_clearance"] = hdr
        shot(page, f"{w}-closed")

        # open via wax seal
        page.locator('[data-testid="envelope-seal-btn"]').click()
        page.wait_for_timeout(250)
        shot(page, f"{w}-opening")
        page.locator('[data-testid="contact-form"]').wait_for(state="visible", timeout=5000)
        page.wait_for_timeout(600)
        check(res, "form_revealed_after_seal_click", page.locator('[data-testid="contact-form"]').is_visible())
        check(res, "toggle_label_after_open", page.locator('[data-testid="envelope-toggle-btn"]').inner_text().strip() == "Refermer")
        o = overflow(page)
        check(res, "no_overflow_open", o["sw"] <= o["vw"] and not o["clipped"], o)
        shot(page, f"{w}-open")

        # quick buttons
        qa = page.locator('[data-testid="direct-contact-actions"]')
        labels = qa.inner_text()
        hrefs = qa.locator("a").evaluate_all("els => els.map(e => e.getAttribute('href'))")
        check(res, "quick_buttons", all(x in labels for x in ["Copier", "Écrire via Gmail", "LinkedIn", "Télécharger le CV"]) and any((h or "").startswith("mailto:") for h in hrefs), {"labels": labels, "hrefs": hrefs})

        # validation
        page.locator('[data-testid="contact-submit"]').click()
        page.wait_for_timeout(300)
        check(res, "validation_blocks_empty", page.locator('[data-testid="contact-form"] [role="alert"]').count() >= 1 and len(captured) == 0)

        page.fill("#contact-name", "QA Test")
        page.fill("#contact-email", "visiteur.qa@example.com")
        page.fill("#contact-org", "QA Org")
        page.fill("#contact-message", "Bonjour Douae, ceci est un test automatise intercepte.")
        page.locator('[data-testid="contact-submit"]').click()
        page.locator('[data-testid="contact-success"]').wait_for(state="visible", timeout=8000)
        b = captured[0]["body"] if captured else {}
        check(res, "formsubmit_post_intercepted", len(captured) == 1 and captured[0]["url"] == ENDPOINT and captured[0]["method"] == "POST" and b.get("_replyto") == "visiteur.qa@example.com" and b.get("email") == "visiteur.qa@example.com", captured)
        check(res, "success_confirmation", page.locator('[data-testid="contact-success"]').is_visible(), page.locator('[data-testid="contact-success"]').inner_text())
        o = overflow(page)
        check(res, "no_overflow_success", o["sw"] <= o["vw"] and not o["clipped"], o)
        shot(page, f"{w}-success")

        # close & reopen via toggle button
        page.locator('[data-testid="envelope-toggle-btn"]').click()
        page.wait_for_timeout(300)
        check(res, "close_restores_envelope", page.locator('[data-testid="envelope-closed"]').is_visible())
        page.locator('[data-testid="envelope-toggle-btn"]').click()
        page.locator('[data-testid="contact-form"]').wait_for(state="visible", timeout=5000)
        check(res, "reopen_via_toggle", page.locator('[data-testid="contact-form"]').is_visible())

        # EN label
        check(res, "no_console_errors", not res["console_errors"] and not res["page_errors"], {"console": res["console_errors"], "page": res["page_errors"]})
        check(res, "no_failed_requests", not res["failed_requests"], res["failed_requests"])
        out["results"].append(res)
        ctx.close()

    # EN check on desktop
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, locale="en-US")
    page = ctx.new_page()
    page.goto(BASE + "#contact", wait_until="networkidle")
    langbtn = page.locator('button:has-text("EN")').first
    try:
        langbtn.click(timeout=3000)
        page.wait_for_timeout(500)
        out["en_button_label"] = page.locator('[data-testid="envelope-toggle-btn"]').inner_text().strip()
    except Exception as e:
        out["en_button_label"] = "n/a " + str(e)[:80]
    ctx.close()

    # reduced motion: opens immediately
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    page = ctx.new_page()
    page.goto(BASE + "#contact", wait_until="networkidle")
    page.locator('[data-testid="envelope-seal-btn"]').click()
    page.wait_for_timeout(80)
    out["reduced_motion_opens_fast"] = page.locator('[data-testid="contact-form"]').count() > 0
    ctx.close()
    browser.close()

print(json.dumps(out, ensure_ascii=False, indent=1))
