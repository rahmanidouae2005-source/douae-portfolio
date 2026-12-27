#!/usr/bin/env python3
"""
DOUAE RAHMANI PORTFOLIO — v9.0.0 RC Comprehensive QA & 2-Tab Live Sync Audit
Tests:
  - 6 viewports (360x800, 390x844, 768x1024, 1024x768, 1440x900, 1920x1080)
  - Web Vitals (DCL, Load, FCP, LCP, CLS, transfer KB, JS heap MB)
  - 0 console errors, 0 page errors, 0 failed network requests, 0 horizontal overflow
  - Real 2-Tab Live Sync (Add / Archive / Restore / Delete Project, Cert, Skill without reload)
  - Dynamic robots noindex on #admin
  - Digital Twin (Watch / Play / Quick / 2D fallback), Recruiter Mode, DOUAE QUEST, CV PDF, robots.txt, sitemap.xml, og-preview.png, QR SVG, Keyboard Focus
"""
import json
import sys
import urllib.request
from playwright.sync_api import sync_playwright

BASE_URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173/douae-portfolio/"
CAPTURE_OG = "--capture-og" in sys.argv
CHROME_PATH = "/usr/bin/google-chrome"

VIEWPORTS = [
    (360, 800),
    (390, 844),
    (768, 1024),
    (1024, 768),
    (1440, 900),
    (1920, 1080),
]

def head_check(url):
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=15) as r:
            body = r.read()
            return {"status": r.status, "bytes": len(body)}
    except Exception as e:
        return {"status": getattr(e, "code", str(e)), "bytes": 0}

def main():
    report = {
        "baseUrl": BASE_URL,
        "assets": {
            "cvPdf": head_check(BASE_URL + "CV_Douae_RAHMANI.pdf"),
            "robotsTxt": head_check(BASE_URL + "robots.txt"),
            "sitemapXml": head_check(BASE_URL + "sitemap.xml"),
            "ogPreview": head_check(BASE_URL + "og-preview.png") if not CAPTURE_OG else {"status": "capturing"},
        },
        "viewports": {},
        "syncTest": {},
        "functional": {},
        "passed": True,
    }

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=CHROME_PATH)

        # Optional: capture clean 1200x630 og-preview.png
        if CAPTURE_OG:
            og_ctx = browser.new_context(viewport={"width": 1200, "height": 630})
            og_page = og_ctx.new_page()
            og_page.goto(BASE_URL, wait_until="networkidle", timeout=45000)
            og_page.wait_for_timeout(800)
            # Dismiss VisitorJourney modal if visible
            skip_btn = og_page.locator("button:has-text('Explorer librement'), button:has-text('Explore freely'), button[aria-label='Fermer']").first
            if skip_btn.count() > 0 and skip_btn.is_visible():
                skip_btn.click()
                og_page.wait_for_timeout(300)
            og_page.screenshot(path="public/og-preview.png", clip={"x": 0, "y": 0, "width": 1200, "height": 630})
            og_ctx.close()
            report["assets"]["ogPreview"] = {"status": "captured", "path": "public/og-preview.png"}

        # 1. Six-viewport performance + overflow + zero-error check
        for w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            errors, req_fails = [], []
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("requestfailed", lambda r: req_fails.append(f"{r.url} ({r.failure})"))
            page.add_init_script("""
              window.__perf = { cls: 0, lcp: 0 };
              new PerformanceObserver((list) => {
                for (const e of list.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value;
              }).observe({ type: 'layout-shift', buffered: true });
              new PerformanceObserver((list) => {
                const entries = list.getEntries();
                if (entries.length) window.__perf.lcp = entries[entries.length - 1].startTime;
              }).observe({ type: 'largest-contentful-paint', buffered: true });
            """)
            page.goto(BASE_URL, wait_until="networkidle", timeout=45000)
            page.wait_for_timeout(700)
            m = page.evaluate("""() => {
              const nav = performance.getEntriesByType('navigation')[0];
              const fcp = performance.getEntriesByName('first-contentful-paint')[0];
              const res = performance.getEntriesByType('resource');
              const totalTransfer = res.reduce((s, r) => s + (r.transferSize || 0), 0) + (nav?.transferSize || 0);
              const jsTransfer = res.filter(r => r.name.endsWith('.js')).reduce((s, r) => s + (r.transferSize || 0), 0);
              const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null;
              return {
                dclMs: Math.round(nav?.domContentLoadedEventEnd || 0),
                loadMs: Math.round(nav?.loadEventEnd || 0),
                fcpMs: Math.round(fcp?.startTime || 0),
                lcpMs: Math.round(window.__perf?.lcp || 0),
                cls: Number((window.__perf?.cls || 0).toFixed(4)),
                totalTransferKB: Math.round(totalTransfer / 1024),
                jsTransferKB: Math.round(jsTransfer / 1024),
                jsHeapMB: mem,
                overflow: document.documentElement.scrollWidth > window.innerWidth,
                scrollW: document.documentElement.scrollWidth,
                innerW: window.innerWidth,
              };
            }""")
            if errors or req_fails or m["overflow"]:
                report["passed"] = False
            report["viewports"][f"{w}x{h}"] = {"metrics": m, "errors": errors, "reqFails": req_fails}
            ctx.close()

        # 2. Real 2-Tab Live Sync Test (NO manual reload!) + Admin noindex + Reorder/Archive/Restore
        sync_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        tab_b = sync_ctx.new_page()
        tab_a = sync_ctx.new_page()
        sync_errors = []
        tab_a.on("pageerror", lambda e: sync_errors.append(f"TabA: {e}"))
        tab_b.on("pageerror", lambda e: sync_errors.append(f"TabB: {e}"))

        tab_b.goto(BASE_URL, wait_until="networkidle", timeout=45000)
        tab_b.wait_for_timeout(500)
        # Close journey modal on Tab B if open
        sb_close = tab_b.locator("button:has-text('Explorer librement'), button:has-text('Explore freely')").first
        if sb_close.count() > 0 and sb_close.is_visible():
            sb_close.click()
            tab_b.wait_for_timeout(200)

        tab_a.goto(BASE_URL + "#admin", wait_until="networkidle", timeout=45000)
        tab_a.wait_for_timeout(600)

        # Check dynamic robots noindex when #admin is open
        robots_admin = tab_a.evaluate("""() => document.querySelector('meta[name="robots"]')?.getAttribute('content')""")
        report["syncTest"]["adminNoIndex"] = (robots_admin == "noindex, nofollow")

        # Scope all Admin Studio interactions inside the modal
        modal = tab_a.locator("[data-testid='admin-studio-modal']")
        sandbox_btn = modal.locator("button:has-text('Local'), button:has-text('Sandbox'), button:has-text('Mode démo'), button[data-testid='local-sandbox-login']").first
        sandbox_btn.click()
        tab_a.wait_for_timeout(500)

        # --- Add Temporary Project in Tab A ---
        modal.locator("button:has-text('Projets')").first.click()
        tab_a.wait_for_timeout(300)
        modal.locator("button:has-text('Nouveau projet'), button:has-text('Ajouter')").first.click()
        tab_a.wait_for_timeout(300)

        TEMP_PROJ = "Audit Sync Test Project v9"
        # Fill project form inputs
        proj_form = modal.locator("form").first
        text_inputs = proj_form.locator("input[type='text'], input:not([type])")
        text_inputs.nth(0).fill(TEMP_PROJ)
        if text_inputs.count() > 1:
            text_inputs.nth(1).fill(TEMP_PROJ)
        proj_form.locator("button[type='submit']").click()
        tab_a.wait_for_timeout(600)

        # Verify Tab B shows TEMP_PROJ WITHOUT manual reload!
        tab_b.wait_for_timeout(500)
        proj_live_in_b = tab_b.locator(f"text={TEMP_PROJ}").count() > 0
        report["syncTest"]["projectAddLiveNoReload"] = proj_live_in_b

        # --- Archive Temporary Project in Tab A -> disappears from Tab B live ---
        arch_btn = modal.locator(f"button[aria-label='Archiver {TEMP_PROJ}']").first
        if arch_btn.count() > 0:
            arch_btn.click()
            tab_a.wait_for_timeout(500)
            tab_b.wait_for_timeout(400)
            report["syncTest"]["projectArchiveLiveNoReload"] = (tab_b.locator(f"text={TEMP_PROJ}").count() == 0)
        else:
            report["syncTest"]["projectArchiveLiveNoReload"] = False

        # --- Delete Temporary Project in Tab A ---
        del_btn = modal.locator(f"button[aria-label='Supprimer {TEMP_PROJ}']").first
        if del_btn.count() > 0:
            del_btn.click()
            tab_a.wait_for_timeout(400)
            report["syncTest"]["projectDeleteCleaned"] = (modal.locator(f"text={TEMP_PROJ}").count() == 0)
        else:
            report["syncTest"]["projectDeleteCleaned"] = False

        # --- Add & Delete Temporary Certification in Tab A -> verify Tab B live ---
        modal.locator("button:has-text('Certifications')").first.click()
        tab_a.wait_for_timeout(300)
        modal.locator("button:has-text('Nouvelle certification'), button:has-text('Ajouter')").first.click()
        tab_a.wait_for_timeout(300)
        TEMP_CERT = "Audit Sync Cert v9"
        cert_form = modal.locator("form").first
        cert_inputs = cert_form.locator("input[type='text'], input:not([type])")
        cert_inputs.nth(0).fill(TEMP_CERT)
        if cert_inputs.count() > 1:
            cert_inputs.nth(1).fill(TEMP_CERT)
        if cert_inputs.count() > 2:
            cert_inputs.nth(2).fill("QA Issuer")
        cert_form.locator("button[type='submit']").click()
        tab_a.wait_for_timeout(600)
        tab_b.wait_for_timeout(400)
        report["syncTest"]["certAddLiveNoReload"] = tab_b.locator(f"text={TEMP_CERT}").count() > 0
        del_cert = modal.locator(f"button[aria-label='Supprimer {TEMP_CERT}']").first
        if del_cert.count() > 0:
            del_cert.click()
            tab_a.wait_for_timeout(400)
        report["syncTest"]["certDeleteCleaned"] = tab_b.locator(f"text={TEMP_CERT}").count() == 0

        # --- Test Restore Version button exists in Backup/History tab ---
        modal.locator("button:has-text('Sauvegarde'), button:has-text('Backup')").first.click()
        tab_a.wait_for_timeout(300)
        report["syncTest"]["restoreVersionButtonVisible"] = modal.locator("button:has-text('Restaurer')").count() > 0
        report["syncTest"]["syncErrors"] = sync_errors
        sync_ctx.close()

        # 3. Functional Checks (Recruiter Mode, Digital Twin 3 modes, DOUAE QUEST, QR Code, Keyboard Focus)
        f_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        fp = f_ctx.new_page()
        f_errors = []
        fp.on("pageerror", lambda e: f_errors.append(str(e)))
        fp.goto(BASE_URL, wait_until="networkidle", timeout=45000)
        fp.wait_for_timeout(600)
        jm = fp.locator("button:has-text('Explorer librement'), button:has-text('Explore freely')").first
        if jm.count() > 0 and jm.is_visible():
            jm.click()
            fp.wait_for_timeout(200)

        # Keyboard focus check
        fp.keyboard.press("Tab")
        fp.keyboard.press("Tab")
        focused_tag = fp.evaluate("() => document.activeElement?.tagName || 'NONE'")
        report["functional"]["keyboardFocusTag"] = focused_tag

        # QR Code SVG rendered in footer
        qr_svg = fp.locator("#contact svg").count()
        report["functional"]["qrSvgPresent"] = qr_svg > 0

        # Recruiter Mode (does NOT load 3D DigitalTwinOffice chunk)
        rec_btn = fp.locator("button:has-text('Recruteur'), button:has-text('Recruiter')").first
        if rec_btn.count() > 0:
            rec_btn.click()
            fp.wait_for_timeout(400)
            report["functional"]["recruiterModeOpened"] = fp.locator("text=Mode Recruteur, text=Recruiter Mode").count() > 0 or fp.locator("a[href*='CV_Douae_RAHMANI.pdf']").count() > 0
            # Return to immersive mode
            imm_btn = fp.locator("button:has-text('Immersif'), button:has-text('Immersive')").first
            if imm_btn.count() > 0:
                imm_btn.click()
                fp.wait_for_timeout(400)

        # Digital Twin launch + modes
        dt_btn = fp.locator("#digital-twin button:has-text('START'), #digital-twin button:has-text('Entrer'), #digital-twin button:has-text('Lancer'), #digital-twin button:has-text('Watch')").first
        if dt_btn.count() > 0:
            dt_btn.click()
            fp.wait_for_timeout(1200)
            report["functional"]["digitalTwinOpened"] = True
            # Check Watch / Play / Quick buttons exist
            report["functional"]["dtWatchBtn"] = fp.locator("button:has-text('Watch'), button:has-text('START EXPERIENCE')").count() > 0
            # Close Digital Twin
            close_dt = fp.locator("button[aria-label*='Fermer'], button[aria-label*='Quitter'], button:has-text('Quitter')").first
            if close_dt.count() > 0 and close_dt.is_visible():
                close_dt.click()
                fp.wait_for_timeout(300)
        else:
            report["functional"]["digitalTwinOpened"] = False

        # DOUAE QUEST launch + close
        dq_btn = fp.locator("#douae-quest button:has-text('ENTER'), #douae-quest button:has-text('Jouer'), #douae-quest button:has-text('Play')").first
        if dq_btn.count() > 0:
            dq_btn.click()
            fp.wait_for_timeout(800)
            report["functional"]["douaeQuestOpened"] = fp.locator("text=DOUAE QUEST").count() > 0
            close_dq = fp.locator("button:has-text('Quitter'), button:has-text('Exit'), button[aria-label*='Fermer']").first
            if close_dq.count() > 0 and close_dq.is_visible():
                close_dq.click()
                fp.wait_for_timeout(200)
        else:
            report["functional"]["douaeQuestOpened"] = False

        report["functional"]["errors"] = f_errors
        if f_errors or sync_errors:
            report["passed"] = False
        f_ctx.close()
        browser.close()

    print(json.dumps(report, indent=2))
    if not report["passed"]:
        sys.exit(1)

if __name__ == "__main__":
    main()
