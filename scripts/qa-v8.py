import sys
import time
from playwright.sync_api import sync_playwright

TARGET_URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173/douae-portfolio/#digital-twin"
CAPTURE_SHOTS = "--shots" in sys.argv

VIEWPORTS = [
    ("desktop", 1440, 900),
    ("tablet", 768, 1024),
    ("mobile", 375, 812),
]

def run_viewport_check(browser, name, width, height):
    context = browser.new_context(viewport={"width": width, "height": height})
    page = context.new_page()
    page.add_init_script("localStorage.setItem('dr-visitor-dismissed', '1');")
    console_errors = []
    page_errors = []
    failed_requests = []

    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on("requestfailed", lambda req: failed_requests.append(f"{req.url} ({req.failure})"))

    page.goto(TARGET_URL, wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(800)

    overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
    assert not overflow, f"[{name}] Horizontal overflow detected on main page"

    # Open Digital Twin Cinematic Experience
    open_btn = page.locator('[data-testid="open-virtual-office-btn"]')
    open_btn.scroll_into_view_if_needed()
    open_btn.click()

    page.wait_for_selector('[data-testid="cinematic-intro-overlay"]', timeout=15000)
    page.wait_for_timeout(900)

    if CAPTURE_SHOTS and name == "desktop":
        page.screenshot(path="/workspace/cinematic-intro-preview.png", full_page=False)

    # Test START EXPERIENCE -> transitions smoothly into Watch My World
    page.click('[data-testid="start-experience-btn"]')
    page.wait_for_selector('[data-testid="watch-player-bar"]', timeout=15000)
    page.wait_for_timeout(600)

    # Mode 1: Watch My World controls
    page.click('[data-testid="watch-play-pause-btn"]')  # Pause
    page.wait_for_timeout(200)
    page.click('[data-testid="watch-play-pause-btn"]')  # Resume
    page.click('[data-testid="watch-next-btn"]')
    page.wait_for_timeout(250)
    page.click('[data-testid="watch-prev-btn"]')
    page.wait_for_timeout(250)

    # Chapters selector -> Jump to Scene 10 Finale
    page.click('[data-testid="watch-chapters-btn"]')
    page.wait_for_selector('[data-testid="chapter-item-9"]', timeout=5000)
    page.click('[data-testid="chapter-item-9"]')
    page.wait_for_selector('[data-testid="watch-finale-card"]', timeout=5000)

    # Subtitles toggle
    page.click('[data-testid="watch-subtitles-btn"]')
    page.wait_for_timeout(150)
    page.click('[data-testid="watch-subtitles-btn"]')

    # Test Home -> Skip Intro -> Play My World
    page.click('[data-testid="hud-home-btn"]')
    page.wait_for_selector('[data-testid="skip-intro-btn"]', timeout=5000)
    page.click('[data-testid="skip-intro-btn"]')
    page.wait_for_selector('[data-testid="inventory-btn"]', timeout=8000)
    page.wait_for_timeout(600)

    if CAPTURE_SHOTS and name == "desktop":
        page.screenshot(path="/workspace/cinematic-watch-play-preview.png", full_page=False)

    # Mode 2: Play My World (100% Point-and-Click, ZERO keyboard movement!)
    # Collect Lobby Key #1 and Fragment #1
    page.click('[data-testid="hotspot-dock-hs-lobby-key1"]')
    page.wait_for_timeout(250)
    page.click('[data-testid="hotspot-dock-hs-lobby-frag1"]')
    page.wait_for_timeout(250)

    # Click Panoramic Elevator -> Switch to Command Center (F12)
    page.click('[data-testid="hotspot-dock-hs-lobby-elevator"]')
    page.wait_for_selector('[data-testid="elevator-floor-command"]', timeout=5000)
    page.click('[data-testid="elevator-floor-command"]')
    page.wait_for_timeout(450)

    # Open Project Dossier in Command Center
    page.click('[data-testid="hotspot-dock-hs-cmd-dossier"]')
    page.wait_for_selector('[data-testid="object-inspector-modal"]', timeout=5000)
    page.click('[data-testid="object-inspector-modal"] button[aria-label="Close inspector"]')
    page.wait_for_timeout(200)

    # Open Inventory -> Jump to Secret Vault (F36)
    page.click('[data-testid="inventory-btn"]')
    page.wait_for_selector('[data-testid="inventory-modal"]', timeout=5000)
    page.click('[data-testid="inventory-modal"] button:has-text("F36")')
    page.wait_for_timeout(450)

    # Click Secret Vault Lock -> Solve 3-ring visual puzzle!
    page.click('[data-testid="hotspot-dock-hs-vault-lock"]')
    page.wait_for_selector('[data-testid="vault-puzzle-modal"]', timeout=5000)
    # Initial rings are [1, 2, 3]; click ring 0 x3, ring 1 x2, ring 2 x1 -> all 0!
    for _ in range(3):
        page.click('[data-testid="vault-ring-btn-0"]')
    for _ in range(2):
        page.click('[data-testid="vault-ring-btn-1"]')
    page.click('[data-testid="vault-ring-btn-2"]')
    page.wait_for_timeout(500)
    vault_text = page.locator('[data-testid="vault-puzzle-modal"]').inner_text()
    assert ("Déverrouillé" in vault_text or "Unlocked" in vault_text), f"[{name}] Vault did not unlock: {vault_text[:120]}"
    page.click('[data-testid="vault-puzzle-modal"] button[aria-label="Close vault puzzle"]')

    # Mode 3: Quick Explore + Ambiances + 2D Panorama fallback
    page.click('[data-testid="mode-quick-btn"]')
    page.wait_for_selector('[data-testid="quick-explore-bar"]', timeout=5000)
    page.click('[data-testid="quick-space-rooftop"]')
    page.wait_for_timeout(300)

    if name == "desktop":
        page.click('[data-testid="ambiance-golden-btn"]')
        page.wait_for_timeout(200)
        page.click('[data-testid="ambiance-midnight-btn"]')
        page.wait_for_timeout(200)
        page.click('[data-testid="ambiance-morning-btn"]')

    # Test 2D Panoramic Mode toggle
    page.click('[data-testid="toggle-2d-btn"]')
    page.wait_for_selector('[data-testid="panorama-2d-stage"]', timeout=5000)
    page.click('[data-testid="toggle-2d-btn"]')
    page.wait_for_timeout(250)

    # Test Recruiter CV shortcut from Quick Explore
    page.click('[data-testid="quick-cv-btn"]')
    page.wait_for_timeout(500)

    modal_overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
    assert not modal_overflow, f"[{name}] Horizontal overflow after modal interactions"

    context.close()
    assert len(console_errors) == 0, f"[{name}] Console errors: {console_errors}"
    assert len(page_errors) == 0, f"[{name}] Page errors: {page_errors}"
    assert len(failed_requests) == 0, f"[{name}] Failed requests: {failed_requests}"
    print(f"PASS [{name} {width}x{height}]: 0 console errors, 0 page errors, 0 failed requests, 0 overflow, Intro+Watch+Play+Vault+Quick+2D verified!")

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
        )
        try:
            for name, w, h in VIEWPORTS:
                run_viewport_check(browser, name, w, h)
        finally:
            browser.close()

if __name__ == "__main__":
    main()
