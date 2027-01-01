import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    page = browser.new_page()
    cdp = page.context.new_cdp_session(page)
    cdp.send("Network.enable")
    ev = []
    cdp.on("Network.requestWillBeSent", lambda e: ev.append(["req", e["request"]["method"], e["request"]["url"]]) if "web3forms" in e["request"]["url"] else None)
    cdp.on("Network.responseReceived", lambda e: ev.append(["resp", e["response"]["status"], e["response"]["url"], {k.lower(): v for k, v in e["response"]["headers"].items() if "access-control" in k.lower()}]) if "web3forms" in e["response"]["url"] else None)
    cdp.on("Network.loadingFailed", lambda e: ev.append(["fail", e.get("errorText"), e.get("blockedReason"), e.get("corsErrorStatus")]))
    page.goto("https://rahmanidouae2005-source.github.io/douae-portfolio/", wait_until="domcontentloaded")
    page.evaluate("""async () => {
      const fd = new FormData();
      fd.append('access_key', 'invalid-probe-key');
      try { await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd }); } catch (e) {}
      try { await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({access_key:'invalid-probe-key'}) }); } catch (e) {}
    }""")
    page.wait_for_timeout(3000)
    print(json.dumps(ev, indent=1))
    browser.close()
