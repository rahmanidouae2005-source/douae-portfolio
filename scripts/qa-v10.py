import sys
import json
import time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173/douae-portfolio/"
VIEWPORTS = [
    (360, 800),
    (390, 844),
    (768, 1024),
    (1440, 900),
    (1920, 1080),
]

report = {"url": URL, "viewports": {}, "checks": {}, "passed": True}

def fail(msg):
    report["passed"] = False
    report.setdefault("failures", []).append(msg)
    print(f"FAIL: {msg}")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")

    # 1. Viewport matrix: console/page/network errors, overflow, CLS, unnamed buttons
    for w, h in VIEWPORTS:
        ctx = browser.new_context(viewport={"width": w, "height": h})
        page = ctx.new_page()
        console_errs = []
        page_errs = []
        failed_reqs = []
        page.on("console", lambda m: console_errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errs.append(str(e)))
        page.on("requestfailed", lambda r: failed_reqs.append(f"{r.url}: {r.failure}"))

        page.add_init_script("""
          window.__cls = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__cls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        """)

        page.goto(URL, wait_until="networkidle")
        page.wait_for_timeout(500)

        metrics = page.evaluate("""() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth;
          const unnamed = [];
          for (const btn of document.querySelectorAll('button')) {
            if (btn.offsetParent === null) continue;
            const name = (btn.getAttribute('aria-label') || btn.innerText || btn.getAttribute('title') || '').trim();
            if (!name) unnamed.push(btn.outerHTML.slice(0, 120));
          }
          const journeyModal = document.querySelector('[data-testid="visitor-journey-modal"]');
          return {
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            overflow,
            cls: Number((window.__cls || 0).toFixed(4)),
            unnamedCount: unnamed.length,
            unnamed: unnamed.slice(0, 5),
            hasJourneyModal: Boolean(journeyModal),
          };
        }""")

        # Mobile contact clipping & assistant overlap check
        mobile_contact = None
        if w <= 390:
            page.locator("#contact").scroll_into_view_if_needed()
            page.wait_for_timeout(350)
            btn_closed = page.locator('[data-testid="envelope-toggle-btn"]').bounding_box()
            ask_visible_at_contact = page.locator('[data-testid="ask-douae-toggle-btn"]').is_visible()
            page.locator('[data-testid="envelope-toggle-btn"]').click()
            page.wait_for_timeout(200)
            btn_open = page.locator('[data-testid="envelope-toggle-btn"]').bounding_box()
            clipped_closed = (btn_closed["x"] + btn_closed["width"]) > w + 1 if btn_closed else True
            clipped_open = (btn_open["x"] + btn_open["width"]) > w + 1 if btn_open else True
            mobile_contact = {
                "clippedClosed": clipped_closed,
                "clippedOpen": clipped_open,
                "askVisibleAtContact": ask_visible_at_contact,
            }
            if clipped_closed or clipped_open:
                fail(f"{w}x{h} contact envelope button clipped: {mobile_contact}")
            if ask_visible_at_contact:
                fail(f"{w}x{h} Ask Douae button still visible over #contact")

        vp_res = {
            "consoleErrors": len(console_errs),
            "pageErrors": len(page_errs),
            "failedRequests": len(failed_reqs),
            "overflow": metrics["overflow"],
            "cls": metrics["cls"],
            "unnamedButtons": metrics["unnamedCount"],
            "hasJourneyModal": metrics["hasJourneyModal"],
            "mobileContact": mobile_contact,
        }
        report["viewports"][f"{w}x{h}"] = vp_res

        if console_errs or page_errs or failed_reqs:
            fail(f"{w}x{h} errors: console={console_errs}, page={page_errs}, net={failed_reqs}")
        if metrics["overflow"]:
            fail(f"{w}x{h} horizontal overflow: {metrics['scrollWidth']} > {metrics['innerWidth']}")
        if metrics["cls"] > 0.05:
            fail(f"{w}x{h} CLS too high: {metrics['cls']}")
        if metrics["unnamedCount"] > 0:
            fail(f"{w}x{h} unnamed buttons: {metrics['unnamed']}")
        if metrics["hasJourneyModal"]:
            fail(f"{w}x{h} VisitorJourney modal still appeared on first visit")

        ctx.close()

    # 2. Functional checks on Desktop 1440x900
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(400)

    # SEO Check
    seo = page.evaluate("""() => {
      const title = document.title;
      const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
      return { title, sameAs: ld.sameAs };
    }""")
    report["checks"]["seo"] = seo
    if not seo["title"].startswith("Douae Rahmani"):
        fail(f"Title does not lead with Douae Rahmani: {seo['title']}")
    if "https://www.linkedin.com/in/douae-rahmani-706a262aa/" not in seo["sameAs"]:
        fail(f"JSON-LD LinkedIn URL mismatch: {seo['sameAs']}")

    # IPO Event Study Sandbox + Focus Trap Check
    page.locator('[data-testid="flagship-card-ipo-cash-plus"] button', has_text="Tester le modèle").click()
    page.wait_for_selector('[data-testid="ipo-event-study-sandbox"]')
    ipo_check = page.evaluate("""() => {
      const rows = Array.from(document.querySelectorAll('[data-testid="ipo-event-study-sandbox"] tbody tr'));
      const ars = rows.map(r => parseFloat(r.children[4].textContent.replace('%','').replace('+','')));
      const carText = document.querySelector('[data-testid="ipo-car-value"]').textContent;
      const carVal = parseFloat(carText.replace('%','').replace('+',''));
      const sumAr = Number(ars.reduce((a, b) => a + b, 0).toFixed(2));
      return { rowCount: rows.length, ars, sumAr, carVal };
    }""")
    report["checks"]["ipoSandbox"] = ipo_check
    if ipo_check["rowCount"] != 5 or abs(ipo_check["sumAr"] - ipo_check["carVal"]) > 0.02:
        fail(f"IPO CAR mismatch: {ipo_check}")

    # Keyboard Focus Trap inside Case Study Dialog
    for _ in range(12):
        page.keyboard.press("Tab")
    inside_dialog = page.evaluate("""() => {
      const dlg = document.querySelector('[data-testid="case-study-dialog"]');
      return Boolean(dlg && dlg.contains(document.activeElement));
    }""")
    page.keyboard.press("Escape")
    page.wait_for_timeout(150)
    dialog_closed = page.locator('[data-testid="case-study-dialog"]').count() == 0
    report["checks"]["focusTrap"] = {"stayedInside": inside_dialog, "closedOnEscape": dialog_closed}
    if not inside_dialog or not dialog_closed:
        fail(f"Focus trap failed: {report['checks']['focusTrap']}")

    # Theme Switch Latency Measurement
    theme_ms = page.evaluate("""() => new Promise((resolve) => {
      const btn = document.querySelector('[data-testid="theme-midnight"]');
      const t0 = performance.now();
      btn.click();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const dt1 = performance.now() - t0;
        const btn2 = document.querySelector('[data-testid="theme-ballet"]');
        const t1 = performance.now();
        btn2.click();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const dt2 = performance.now() - t1;
          resolve({ toDarkMs: Number(dt1.toFixed(1)), toLightMs: Number(dt2.toFixed(1)) });
        }));
      }));
    })""")
    report["checks"]["themeSwitchLatency"] = theme_ms

    # Recruiter Mode Scroll Reset + Main Landmark + H1 Focus
    page.locator("#creative-space").scroll_into_view_if_needed()
    page.wait_for_timeout(200)
    page.locator('[data-testid="recruiter-mode-toggle"]').click()
    page.wait_for_selector('[data-testid="recruiter-heading"]')
    page.wait_for_timeout(200)
    recruiter_check = page.evaluate("""() => ({
      scrollY: window.scrollY,
      hasMainContent: Boolean(document.querySelector('main#main-content')),
      h1Focused: document.activeElement === document.querySelector('[data-testid="recruiter-heading"]'),
      hash: window.location.hash,
    })""")
    report["checks"]["recruiterMode"] = recruiter_check
    if recruiter_check["scrollY"] > 5 or not recruiter_check["hasMainContent"]:
        fail(f"Recruiter mode navigation failed: {recruiter_check}")

    # Security Containment: #admin MUST NOT open local demo on production build
    page.goto(URL.rstrip("/") + "/#admin", wait_until="networkidle")
    page.wait_for_timeout(400)
    admin_check = page.evaluate("""() => ({
      hash: window.location.hash,
      hasAdminDemoBtn: Boolean(document.querySelector('[data-testid="admin-local-login-btn"]')),
      bodyContainsDemoText: document.body.innerText.includes('Mode Demo Local') || document.body.innerText.includes('DR Admin Studio'),
    })""")
    report["checks"]["adminContainment"] = admin_check
    if admin_check["hasAdminDemoBtn"] or admin_check["bodyContainsDemoText"]:
        fail(f"Admin Studio local demo still exposed on production build: {admin_check}")

    ctx.close()
    browser.close()

print(json.dumps(report, indent=2, ensure_ascii=False))
sys.exit(0 if report["passed"] else 1)
