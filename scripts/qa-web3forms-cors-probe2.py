import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    page = browser.new_page()
    logs = []
    page.on("console", lambda m: logs.append(m.text))
    page.on("requestfailed", lambda r: logs.append("FAILED " + r.url + " " + str(r.failure)))
    def onresp(r):
        if "web3forms" in r.url:
            logs.append(f"RESP {r.request.method} {r.status} acao={r.headers.get('access-control-allow-origin')}")
    page.on("response", onresp)
    page.goto("https://rahmanidouae2005-source.github.io/douae-portfolio/", wait_until="domcontentloaded")
    res = page.evaluate("""async () => {
      const fd = new FormData();
      fd.append('access_key', 'invalid-probe-key');
      try { const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd }); return {status: r.status, body: await r.text()}; }
      catch (e) { return {error: String(e)}; }
    }""")
    print(json.dumps({"res": res, "logs": logs}, indent=1))
    # also direct API request via playwright request context (not CORS)
    api = p.request.new_context()
    r = api.post("https://api.web3forms.com/submit", multipart={"access_key": "invalid-probe-key"})
    print("api ctx", r.status, r.text()[:300])
    browser.close()
