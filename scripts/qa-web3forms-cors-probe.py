import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
    page = browser.new_page()
    page.goto("https://rahmanidouae2005-source.github.io/douae-portfolio/", wait_until="domcontentloaded")
    res = page.evaluate("""async () => {
      const out = {};
      // multipart FormData, invalid key => no email sent
      try {
        const fd = new FormData();
        fd.append('access_key', 'invalid-probe-key');
        fd.append('botcheck', '');
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd });
        out.multipart = { status: r.status, body: await r.text() };
      } catch (e) { out.multipart = { error: String(e) }; }
      // urlencoded, invalid key
      try {
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'access_key=invalid-probe-key' });
        out.urlencoded = { status: r.status, body: await r.text() };
      } catch (e) { out.urlencoded = { error: String(e) }; }
      // text/plain JSON body, invalid key
      try {
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ access_key: 'invalid-probe-key' }) });
        out.textplain = { status: r.status, body: await r.text() };
      } catch (e) { out.textplain = { error: String(e) }; }
      return out;
    }""")
    print(json.dumps(res, indent=1))
    browser.close()
