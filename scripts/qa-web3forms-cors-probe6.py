import json
from playwright.sync_api import sync_playwright
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36"
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    for label, ua in [("default-headless", None), ("normal-chrome-ua", UA)]:
        ctx = browser.new_context(user_agent=ua) if ua else browser.new_context()
        page = ctx.new_page()
        page.goto("https://rahmanidouae2005-source.github.io/douae-portfolio/", wait_until="domcontentloaded")
        res = page.evaluate("""async () => {
          const nav = navigator.userAgent;
          try {
            const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: 'invalid-probe-key' }) });
            return { nav, status: r.status, body: await r.text() };
          } catch (e) { return { nav, error: String(e) }; }
        }""")
        print(label, json.dumps(res))
        ctx.close()
    browser.close()
