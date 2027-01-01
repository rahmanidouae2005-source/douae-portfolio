import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    page = browser.new_page()
    cdp = page.context.new_cdp_session(page)
    cdp.send("Network.enable")
    ev = []
    cdp.on("Network.responseReceived", lambda e: ev.append({"url": e["response"]["url"], "status": e["response"]["status"], "headers": {k.lower(): v for k, v in e["response"]["headers"].items() if k.lower().startswith(("access-control", "content-type", "server"))}}) if "web3forms" in e["response"]["url"] else None)
    page.goto("https://rahmanidouae2005-source.github.io/douae-portfolio/", wait_until="domcontentloaded")
    page.evaluate("""async () => {
      const fd = new FormData();
      fd.append('access_key', 'invalid-probe-key');
      try { await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd }); } catch (e) {}
    }""")
    page.wait_for_timeout(1500)
    print(json.dumps(ev, indent=1))
    browser.close()
