import json
from playwright.sync_api import sync_playwright
URL = "https://rahmanidouae2005-source.github.io/douae-portfolio/#contact"
out = {"console": [], "page_errors": [], "failed": [], "reqs": []}
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("console", lambda m: out["console"].append(m.type + ": " + m.text))
    page.on("pageerror", lambda e: out["page_errors"].append(str(e)))
    page.on("requestfailed", lambda r: out["failed"].append({"url": r.url, "err": r.failure}))
    page.on("request", lambda r: out["reqs"].append(r.method + " " + r.url) if r.resource_type in ("fetch", "xhr") or "web3forms" in r.url else None)
    page.goto(URL, wait_until="networkidle", timeout=60000)
    env = page.locator('[data-testid="digital-envelope"]')
    env.scroll_into_view_if_needed()
    page.locator('[data-testid="envelope-toggle-btn"]').click()
    page.wait_for_selector('[data-testid="contact-form"]', timeout=10000)
    page.fill("#contact-name", "Test Portfolio Douae")
    page.fill("#contact-email", "rahmanidouae2005@gmail.com")
    page.fill("#contact-message", "Test automatique en direct : votre enveloppe Contact envoie bien directement vers votre boîte Gmail.")
    btn = page.locator('[data-testid="contact-submit"]')
    out["btn_text"] = btn.inner_text()
    out["btn_disabled"] = btn.is_disabled()
    btn.click()
    page.wait_for_timeout(3000)
    out["btn_text_after"] = btn.inner_text()
    out["success"] = page.locator('[data-testid="contact-success"]').count()
    out["error"] = page.locator('[data-testid="contact-error"]').inner_text() if page.locator('[data-testid="contact-error"]').count() else None
    out["alerts"] = page.locator('[data-testid="contact-form"] [role="alert"]').all_inner_texts()
    env.screenshot(path="/workspace/douae-portfolio/qa-web3forms-live-diag.png")
    browser.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
