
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

def open_form(page):
    page.goto(BASE + "#contact", wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(800)
    page.locator("#contact").scroll_into_view_if_needed()
    btn = page.locator('[data-testid="envelope-toggle-btn"]')
    if btn.get_attribute("aria-expanded") != "true":
        btn.click()
    page.locator('[data-testid="contact-form"]').wait_for(state="visible", timeout=5000)

def fill(page, name="QA Test", email="visiteur.qa@example.com", msg="Bonjour Douae, ceci est un test automatise intercepte."):
    page.fill("#contact-name", name)
    page.fill("#contact-email", email)
    page.fill("#contact-org", "QA Org")
    page.fill("#contact-message", msg)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    for (w, h) in VIEWPORTS:
        res = {"viewport": f"{w}x{h}", "checks": {}, "pass": True, "console_errors": [], "page_errors": [], "failed_requests": [], "real_formsubmit_posts": 0}
        ctx = browser.new_context(viewport={"width": w, "height": h}, locale="fr-FR")
        page = ctx.new_page()
        page.on("console", lambda m, r=res: r["console_errors"].append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e, r=res: r["page_errors"].append(str(e)))
        page.on("requestfailed", lambda rq, r=res: r["failed_requests"].append({"url": rq.url, "err": rq.failure}) if "formsubmit" not in rq.url else None)

        mode = {"m": "success"}
        captured = []
        mailto_nav = []
        page.on("framenavigated", lambda f: mailto_nav.append(f.url) if f.url.startswith("mailto:") else None)

        def handler(route, request):
            if request.method == "OPTIONS":
                route.fulfill(status=200, headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept"}, body="")
                return
            try:
                body = json.loads(request.post_data or "{}")
            except Exception:
                body = {"raw": request.post_data}
            captured.append({"method": request.method, "url": request.url, "headers": {k: v for k, v in request.headers.items() if k in ("content-type", "accept")}, "body": body})
            page.wait_for_timeout(700)
            if mode["m"] == "success":
                route.fulfill(status=200, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps({"success": "true", "message": "The form was submitted successfully."}))
            elif mode["m"] == "notactivated":
                route.fulfill(status=200, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps({"success": "false", "message": "Make sure you open the activation link sent to your email."}))
            elif mode["m"] == "http500":
                route.fulfill(status=500, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps({"success": "true"}))
            else:
                route.abort("failed")
        page.route("**/formsubmit.co/**", handler)

        open_form(page)

        # Static UI checks
        note = page.locator('[data-testid="contact-delivery-note"]').inner_text()
        check(res, "note_direct_gmail", "transmis directement" in note and "rahmanidouae2005@gmail.com" in note, note)
        body_txt = page.locator("#contact").inner_text()
        check(res, "old_mailto_notice_removed", "n’envoie aucun e-mail" not in body_txt and "Ouvrir dans ma messagerie" not in page.locator('[data-testid="contact-form"]').inner_text())
        actions = page.locator('[data-testid="direct-contact-actions"]')
        atxt = actions.inner_text()
        gmail_href = page.locator('[data-testid="gmail-web-compose"]').get_attribute("href")
        check(res, "quick_actions", all(s in atxt for s in ["rahmanidouae2005@example.com".replace("example.com","gmail.com"), "Copier", "Écrire via Gmail", "LinkedIn", "CV"]) and gmail_href.startswith("https://mail.google.com/mail/?view=cm&fs=1&to=rahmanidouae2005%40gmail.com"), {"text": atxt, "gmail": gmail_href})
        honey = page.locator('input[name="_honey"]')
        check(res, "honeypot_hidden", honey.count() == 1 and not honey.is_visible() and honey.get_attribute("tabindex") == "-1")
        submit_label = page.locator('[data-testid="contact-submit"]').inner_text()
        check(res, "submit_label", "Envoyer le message" in submit_label, submit_label)

        # Validation
        page.fill("#contact-name", "A")
        page.fill("#contact-email", "pas-un-email")
        page.fill("#contact-message", "court")
        page.locator('[data-testid="contact-submit"]').click()
        page.wait_for_timeout(300)
        alerts = page.locator('[data-testid="contact-form"] [role="alert"]').count()
        check(res, "validation_alerts", alerts >= 3 and len(captured) == 0, {"alerts": alerts, "requests": len(captured)})

        # Success path
        mode["m"] = "success"
        fill(page)
        page.locator('[data-testid="contact-submit"]').click()
        page.wait_for_timeout(200)
        sending_txt = page.locator('[data-testid="contact-submit"]').inner_text()
        sending_disabled = page.locator('[data-testid="contact-submit"]').is_disabled()
        page.locator('[data-testid="contact-success"]').wait_for(state="visible", timeout=8000)
        success_txt = page.locator('[data-testid="contact-success"]').inner_text()
        check(res, "sending_state", "Envoi en cours" in sending_txt and sending_disabled, {"label": sending_txt, "disabled": sending_disabled})
        req = captured[-1] if captured else None
        b = req["body"] if req else {}
        payload_ok = bool(req) and req["method"] == "POST" and req["url"] == ENDPOINT \
            and b.get("name") == "QA Test" and b.get("email") == "visiteur.qa@example.com" and b.get("_replyto") == "visiteur.qa@example.com" \
            and "test automatise" in b.get("message", "") and str(b.get("_subject", "")).startswith("[Portfolio]") \
            and b.get("_honey") == "" and b.get("_template") == "table" \
            and "application/json" in req["headers"].get("content-type", "")
        check(res, "success_payload", payload_ok, req)
        check(res, "success_banner", "Message envoyé directement à rahmanidouae2005@gmail.com" in success_txt, success_txt)
        cleared = all(page.input_value(s) == "" for s in ["#contact-name", "#contact-email", "#contact-message", "#contact-org"])
        check(res, "form_reset_after_success", cleared)
        check(res, "no_mailto_navigation_on_submit", len(mailto_nav) == 0 and "github.io" in page.url or "localhost" in page.url, page.url)
        page.locator("#contact").screenshot(path=f"/workspace/douae-portfolio/qa-contact-{TAG}-{w}-success.png")

        # Error path: success false (not activated)
        mode["m"] = "notactivated"
        fill(page, name="QA Erreur", email="erreur.qa@example.com", msg="Message conserve en cas d erreur.")
        page.locator('[data-testid="contact-submit"]').click()
        err = page.locator('[data-testid="contact-error"]')
        err.wait_for(state="visible", timeout=8000)
        role = err.get_attribute("role")
        etxt = err.inner_text()
        gfb = page.locator('[data-testid="contact-gmail-fallback"]')
        ghref = gfb.get_attribute("href") or ""
        mhref = page.locator('[data-testid="contact-mailto-fallback"]').get_attribute("href") or ""
        kept = page.input_value("#contact-message") == "Message conserve en cas d erreur."
        check(res, "error_not_activated_alert", role == "alert" and "n’a pas été transmis" in etxt and page.locator('[data-testid="contact-success"]').count() == 0, {"role": role, "text": etxt})
        check(res, "error_gmail_fallback", ghref.startswith("https://mail.google.com/mail/?view=cm&fs=1&to=rahmanidouae2005%40gmail.com") and "erreur.qa%40example.com" in ghref and gfb.get_attribute("target") == "_blank" and "Ouvrir dans Gmail Web" in gfb.inner_text(), ghref)
        check(res, "error_mailto_fallback", mhref.startswith("mailto:rahmanidouae2005@gmail.com") and "erreur.qa%40example.com" in mhref, mhref)
        check(res, "error_keeps_text", kept)
        page.locator("#contact").screenshot(path=f"/workspace/douae-portfolio/qa-contact-{TAG}-{w}-error.png")

        # Error path: HTTP 500 even if body says success true -> must NOT show success
        mode["m"] = "http500"
        page.locator('[data-testid="contact-submit"]').click()
        page.wait_for_timeout(1500)
        check(res, "http500_not_success", page.locator('[data-testid="contact-error"]').count() == 1 and page.locator('[data-testid="contact-success"]').count() == 0)

        # Error path: network failure / adblock
        mode["m"] = "abort"
        page.locator('[data-testid="contact-submit"]').click()
        page.wait_for_timeout(1500)
        ntxt = page.locator('[data-testid="contact-error"]').inner_text() if page.locator('[data-testid="contact-error"]').count() else ""
        check(res, "network_error_alert", "n’a pas été transmis" in ntxt and page.locator('[data-testid="contact-gmail-fallback"]').count() == 1 and page.locator('[data-testid="contact-success"]').count() == 0, ntxt)

        # Layout
        overflow = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        clipped = page.evaluate("""() => {
          const root = document.querySelector('#contact');
          const bad = [];
          for (const el of root.querySelectorAll('a, button')) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) continue;
            if (r.right > window.innerWidth + 1 || r.left < -1) bad.push((el.innerText||'').trim().slice(0,40));
            if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') bad.push('scroll:' + (el.innerText||'').trim().slice(0,40));
          }
          return bad;
        }""")
        check(res, "no_horizontal_overflow", overflow <= 0, overflow)
        check(res, "no_clipped_buttons", len(clipped) == 0, clipped)
        check(res, "console_clean", len(res["console_errors"]) == 0, res["console_errors"])
        check(res, "page_errors_clean", len(res["page_errors"]) == 0, res["page_errors"])
        check(res, "requests_intercepted_only", len(captured) >= 4, len(captured))
        res["captured_count"] = len(captured)
        if not res["pass"]:
            out["passed"] = False
        out["results"].append(res)
        ctx.close()
    browser.close()

print(json.dumps(out, ensure_ascii=False, indent=1))
