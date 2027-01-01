import json
from playwright.sync_api import sync_playwright

URL = "https://rahmanidouae2005-source.github.io/douae-portfolio/#contact"
out = {"url": URL, "console_errors": [], "page_errors": [], "failed_requests": [], "responses": [], "requests": []}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36")  # real desktop Chrome UA: Web3Forms blocks the "HeadlessChrome" UA
    page = ctx.new_page()
    page.on("console", lambda m: out["console_errors"].append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: out["page_errors"].append(str(e)))
    page.on("requestfailed", lambda r: out["failed_requests"].append({"url": r.url, "err": r.failure}))

    def on_req(r):
        if "web3forms" in r.url or "formsubmit" in r.url:
            body = r.post_data
            try:
                b = json.loads(body)
                if "access_key" in b:
                    b["access_key"] = b["access_key"][:8] + "..."
                body = b
            except Exception:
                pass
            out["requests"].append({"url": r.url, "method": r.method, "headers_ct": r.headers.get("content-type"), "body": body})
    page.on("request", on_req)

    def on_resp(r):
        if "web3forms" in r.url or "formsubmit" in r.url:
            try:
                txt = r.text()
            except Exception as e:
                txt = "ERR " + str(e)
            out["responses"].append({"url": r.url, "status": r.status, "body": txt})
    page.on("response", on_resp)

    page.goto(URL, wait_until="networkidle", timeout=60000)
    out["bundle"] = page.evaluate("() => [...document.scripts].map(s => s.src).filter(Boolean)")
    env = page.locator('[data-testid="digital-envelope"]')
    env.scroll_into_view_if_needed()
    out["closed_before"] = page.locator('[data-testid="envelope-closed"]').count()
    page.locator('[data-testid="envelope-toggle-btn"]').click()
    page.wait_for_selector('[data-testid="contact-form"]', timeout=10000)
    out["honeypot_name"] = page.locator('[data-testid="contact-form"] input[aria-hidden="true"]').first.get_attribute("name")
    page.fill("#contact-name", "Test Portfolio Douae")
    page.fill("#contact-email", "rahmanidouae2005@gmail.com")
    page.fill("#contact-message", "Test automatique en direct : votre enveloppe Contact envoie bien directement vers votre boîte Gmail.")
    with page.expect_response(lambda r: "api.web3forms.com/submit" in r.url, timeout=45000) as ri:
        page.locator('[data-testid="contact-submit"]').click()
    resp = ri.value
    page.wait_for_timeout(2500)
    out["success_banner_visible"] = page.locator('[data-testid="contact-success"]').is_visible()
    out["success_banner_text"] = page.locator('[data-testid="contact-success"]').inner_text() if out["success_banner_visible"] else None
    out["error_banner_visible"] = page.locator('[data-testid="contact-error"]').count() > 0 and page.locator('[data-testid="contact-error"]').is_visible()
    env.scroll_into_view_if_needed()
    env.screenshot(path="/workspace/douae-portfolio/qa-web3forms-live-1440-result.png")
    browser.close()

print(json.dumps(out, ensure_ascii=False, indent=1))
