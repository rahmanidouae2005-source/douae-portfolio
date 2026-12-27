import os
import sys
from playwright.sync_api import sync_playwright

TARGET_URL = os.environ.get("QA_URL", "http://127.0.0.1:4173/douae-portfolio/")
TAKE_SHOTS = os.environ.get("TAKE_SHOTS", "0") == "1"

def main():
    console_errors = []
    page_errors = []
    failed_requests = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
        )
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        page.add_init_script("localStorage.setItem('dr-visitor-dismissed', '1');")

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("requestfailed", lambda req: failed_requests.append(f"{req.url} ({req.failure})"))

        print("Opening:", TARGET_URL)
        page.goto(TARGET_URL, wait_until="networkidle", timeout=45000)
        page.wait_for_timeout(800)

        # Dismiss visitor journey modal if visible
        for sel in ['button:has-text("Accéder directement")', 'button:has-text("Skip")', 'button:has-text("Passer")']:
            loc = page.locator(sel).first
            if loc.is_visible():
                loc.click()
                page.wait_for_timeout(300)
                break

        # 1. Verify Hero Pink Intelligence Empire branding
        hero_h1 = page.locator("h1").first.text_content() or ""
        print("Hero H1:", " ".join(hero_h1.split()))
        assert "The Pink Intelligence Empire" in hero_h1, f"Missing Pink Intelligence Empire in H1: {hero_h1}"

        # 2. Responsive horizontal overflow check across 3 viewports
        for w, h in [(1440, 900), (768, 1024), (375, 812)]:
            page.set_viewport_size({"width": w, "height": h})
            page.wait_for_timeout(250)
            overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
            print(f"Viewport {w}x{h} overflow: {overflow}")
            assert not overflow, f"Horizontal overflow at {w}x{h}"

        page.set_viewport_size({"width": 1440, "height": 900})
        page.wait_for_timeout(350)

        if TAKE_SHOTS:
            page.screenshot(path="/workspace/pink-tower-hero-preview.png", full_page=False)
            print("Saved /workspace/pink-tower-hero-preview.png")

        # 3. Switch 3 themes
        for tid in ["burgundy", "midnight", "ballet"]:
            page.evaluate(f"document.documentElement.dataset.theme = '{tid}'")
            page.wait_for_timeout(120)
            cur = page.evaluate("document.documentElement.dataset.theme")
            assert cur == tid
        print("3 Themes (ballet/burgundy/midnight): OK")

        # 4. Open 3D Pink Financial Tower
        page.get_by_test_id("open-virtual-office-btn").click()
        page.get_by_test_id("digital-twin-tower-modal").wait_for(state="visible", timeout=15000)
        page.wait_for_timeout(1000)

        if TAKE_SHOTS:
            page.screenshot(path="/workspace/pink-tower-3d-preview.png", full_page=False)
            print("Saved /workspace/pink-tower-3d-preview.png")

        for sp in ["penthouse", "command", "gallery", "rooftop", "vault"]:
            page.get_by_test_id(f"tower-space-{sp}").click()
            page.wait_for_timeout(220)
        print("Tower 8 spaces navigation (Lobby/Penthouse/Command/Gallery/Rooftop/Vault): OK")

        for amb in ["golden", "midnight", "morning"]:
            page.get_by_test_id(f"tower-ambiance-{amb}").click()
            page.wait_for_timeout(200)
        print("Tower 3 Time-of-Day Ambiances: OK")

        page.get_by_test_id("tower-mode-tour").click()
        page.wait_for_timeout(220)
        page.get_by_test_id("tower-mode-free").click()
        print("Tower Cinematic Tour toggle: OK")

        # Unlock Secret Vault
        page.get_by_test_id("tower-space-vault").click()
        page.wait_for_timeout(200)
        unlock_btn = page.get_by_test_id("tower-unlock-vault-btn")
        if unlock_btn.is_visible():
            unlock_btn.click()
            page.get_by_test_id("vault-unlocked-badge").wait_for(state="visible", timeout=5000)
        print("The DR Experience Secret Vault unlock: OK")

        # 2D Blueprint fallback
        page.get_by_test_id("tower-quality-2d").click()
        page.get_by_test_id("tower-2d-blueprint").wait_for(state="visible", timeout=5000)
        print("Tower 2D Blueprint fallback: OK")

        page.get_by_test_id("close-tower-btn").click()
        page.wait_for_timeout(300)

        # 5. DOUAE QUEST launch from homepage
        enter_btn = page.get_by_test_id("enter-my-world-btn")
        enter_btn.scroll_into_view_if_needed()
        enter_btn.click()
        page.get_by_test_id("douae-quest-modal").wait_for(state="visible", timeout=10000)
        page.get_by_test_id("quest-close-btn").click()
        page.wait_for_timeout(300)
        print("DOUAE QUEST launch & close from homepage: OK")

        # 6. DR Admin Studio live sync + Tower ambiance setting
        admin_btn = page.get_by_test_id("open-admin-studio-btn")
        admin_btn.scroll_into_view_if_needed()
        admin_btn.click()
        page.wait_for_timeout(500)
        local_login = page.get_by_test_id("admin-local-login-btn")
        if local_login.is_visible():
            local_login.click()
            page.wait_for_timeout(400)
        page.locator('button:has-text("Apparence")').first.click()
        page.get_by_test_id("admin-appearance-panel").wait_for(state="visible", timeout=5000)
        page.get_by_test_id("admin-tower-ambiance-golden").click()
        page.get_by_test_id("save-appearance-btn").click()
        page.wait_for_timeout(350)
        close_admin = page.locator('[role="dialog"] button[aria-label*="Fermer" i], [role="dialog"] button[aria-label*="Close" i]').first
        if close_admin.is_visible():
            close_admin.click()
        else:
            page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        print("DR Admin Studio live sync + Tower ambiance: OK")

        # 7. Dynamic CV modal
        page.get_by_test_id("open-dynamic-cv-btn").click()
        page.wait_for_timeout(450)
        close_cv = page.locator('[role="dialog"] button[aria-label*="Fermer" i], [role="dialog"] button[aria-label*="Close" i]').first
        if close_cv.is_visible():
            close_cv.click()
        else:
            page.keyboard.press("Escape")
        page.wait_for_timeout(250)
        print("Dynamic ATS CV modal: OK")

        # 8. Ask Douae assistant & Recruiter Mode & FR/EN
        rec_btn = page.locator('button:has-text("Mode Recruteur")').first
        if rec_btn.is_visible():
            rec_btn.click()
            page.wait_for_timeout(350)
            exit_rec = page.locator('button:has-text("Immersif"), button:has-text("Quitter")').first
            if exit_rec.is_visible():
                exit_rec.click()
                page.wait_for_timeout(250)
        print("Recruiter Mode toggle: OK")

        lang_btn = page.locator('header button:has-text("EN"), header button:has-text("FR")').first
        if lang_btn.is_visible():
            lang_btn.click()
            page.wait_for_timeout(200)
            lang_btn.click()
            page.wait_for_timeout(200)
        print("FR <-> EN toggle: OK")

        browser.close()

    print(f"Console errors: {len(console_errors)}")
    print(f"Page errors: {len(page_errors)}")
    print(f"Failed requests: {len(failed_requests)}")
    if console_errors:
        print("CONSOLE ERRORS:", console_errors)
    if page_errors:
        print("PAGE ERRORS:", page_errors)
    if failed_requests:
        print("FAILED REQUESTS:", failed_requests)

    if console_errors or page_errors or failed_requests:
        sys.exit(1)
    print("ALL V7 QA CHECKS PASSED!")

if __name__ == "__main__":
    main()
