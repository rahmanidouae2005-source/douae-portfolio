import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    page = browser.new_page()
    cdp = page.context.new_cdp_session(page)
    cdp.send("Network.enable")
    ids = {}
    ev = []
    def rr(e):
        if "web3forms" in e["response"]["url"]:
            ev.append(["resp", e["requestId"], e["response"]["status"], e["response"]["headers"]])
    cdp.on("Network.responseReceived", rr)
    cdp.on("Network.loadingFailed", lambda e: ev.append(["fail", e.get("requestId"), e.get("corsErrorStatus")]))
    cdp.on("Network.requestWillBeSent", lambda e: ev.append(["req", e["requestId"], e["request"]["method"], dict(e["request"]["headers"])]) if "web3forms" in e["request"]["url"] else None)
    page.goto("https://rahmanidouae2005-source.github.io/douae-portfolio/", wait_until="domcontentloaded")
    page.evaluate("""async () => {
      const fd = new FormData();
      fd.append('access_key', 'invalid-probe-key');
      try { await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd }); } catch (e) {}
    }""")
    page.wait_for_timeout(2000)
    for e in ev:
        if e[0] == "fail":
            try:
                info = cdp.send("Network.getResponseBody", {"requestId": e[1]})
                e.append(info)
            except Exception as ex:
                e.append("nobody " + str(ex)[:200])
    print(json.dumps(ev, indent=1)[:6000])
    browser.close()
