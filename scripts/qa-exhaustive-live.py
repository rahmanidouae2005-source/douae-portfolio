import json
import re
import sys
from playwright.sync_api import sync_playwright

URL = "https://rahmanidouae2005-source.github.io/douae-portfolio/"

results = {
    "url": URL,
    "passed": True,
    "console_errors": [],
    "page_errors": [],
    "failed_requests": [],
    "checks": {},
    "failures": [],
}

def record(name, ok, detail=None):
    results["checks"][name] = {"pass": bool(ok), "detail": detail}
    if not ok:
        results["passed"] = False
        results["failures"].append({"check": name, "detail": detail})

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome")
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, locale="fr-FR")
        page = ctx.new_page()

        page.on("console", lambda m: results["console_errors"].append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: results["page_errors"].append(str(e)))
        page.on("requestfailed", lambda r: results["failed_requests"].append({"url": r.url, "err": r.failure}))

        page.goto(URL, wait_until="networkidle", timeout=30000)
        page.wait_for_timeout(600)

        # 0. Capture full-page desktop screenshot first (clean initial state)
        page.screenshot(path="/workspace/v10-live-desktop.png", full_page=True)

        # 1. All <a href> links & SEO basics
        links_info = page.evaluate(r"""() => {
            const anchors = Array.from(document.querySelectorAll('a'));
            const dead = [];
            const brokenAnchors = [];
            const hrefs = [];
            for (const a of anchors) {
                const href = a.getAttribute('href') || '';
                hrefs.push(href);
                if (href === '#' || href === '') dead.push({text: (a.innerText || a.getAttribute('aria-label') || '').trim(), href});
                if (href.startsWith('#') && href.length > 1) {
                    const id = href.slice(1);
                    if (!document.getElementById(id)) {
                        brokenAnchors.push({text: (a.innerText || '').trim(), href});
                    }
                }
            }
            const linkedin = hrefs.find(h => h.includes('linkedin.com')) || '';
            const github = hrefs.find(h => h.includes('github.com')) || '';
            const mailto = hrefs.find(h => h.startsWith('mailto:')) || '';
            const cv = hrefs.find(h => h.includes('CV_Douae_RAHMANI.pdf')) || '';
            return {
                total: anchors.length,
                dead,
                brokenAnchors,
                linkedin,
                github,
                mailto,
                cv,
                title: document.title,
            };
        }""")
        record(
            "1_links_and_seo",
            len(links_info["dead"]) == 0
            and len(links_info["brokenAnchors"]) == 0
            and "douae-rahmani-706a262aa" in links_info["linkedin"]
            
            and links_info["mailto"].startswith("mailto:")
            and bool(links_info["cv"])
            and "Douae Rahmani" in links_info["title"],
            links_info,
        )

        # 2. Hero & Top Navigation (FR/EN, Light/Dark)
        hero_info = page.evaluate(r"""() => {
            const img = document.querySelector('#top img');
            const h1 = document.querySelector('#top h1');
            const bodyText = document.body.innerText;
            return {
                imgLoaded: Boolean(img && img.complete && img.naturalWidth > 0),
                imgWidth: img ? img.naturalWidth : 0,
                h1Text: h1 ? h1.innerText.trim() : '',
                hasProjectsCta: Boolean(document.querySelector('[data-testid="hero-projects-cta"]')),
                hasCvCta: Boolean(document.querySelector('[data-testid="hero-cv-cta"]')),
                hasNoPhonePii: !/\+212\s*[567]\d{2}/.test(bodyText) && !/0[567]\d{2}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}/.test(bodyText),
            };
        }""")
        record(
            "2a_hero_and_pii",
            hero_info["imgLoaded"] and hero_info["hasProjectsCta"] and hero_info["hasCvCta"] and hero_info["hasNoPhonePii"],
            hero_info,
        )

        # Test FR -> EN -> FR toggle
        en_btn = page.locator('header button', has_text=re.compile(r'^(EN|FR)$')).first
        before_h1 = page.locator('#top h1').inner_text()
        en_btn.click()
        page.wait_for_timeout(200)
        en_lang = page.evaluate("() => document.documentElement.lang")
        en_projects_cta = page.locator('[data-testid="hero-projects-cta"]').inner_text()
        en_btn.click()
        page.wait_for_timeout(200)
        fr_lang = page.evaluate("() => document.documentElement.lang")
        record(
            "2b_lang_toggle",
            en_lang == "en" and fr_lang == "fr" and ("project" in en_projects_cta.lower() or "case" in en_projects_cta.lower()),
            {"en_lang": en_lang, "fr_lang": fr_lang, "en_projects_cta": en_projects_cta, "h1": before_h1[:60]},
        )

        # Test Dark -> Light toggle
        page.locator('[data-testid="theme-midnight"]').click()
        page.wait_for_timeout(150)
        is_dark = page.evaluate("() => document.documentElement.classList.contains('dark') && document.documentElement.dataset.theme === 'midnight'")
        page.locator('[data-testid="theme-ballet"]').click()
        page.wait_for_timeout(150)
        is_light = page.evaluate("() => !document.documentElement.classList.contains('dark') && document.documentElement.dataset.theme === 'ballet'")
        record("2c_theme_toggle", is_dark and is_light, {"is_dark": is_dark, "is_light": is_light})

        # 3. Projects & ALL 3 Flagship Financial Sandboxes
        cards = page.locator('[data-testid^="flagship-card-"]')
        card_count = cards.count()
        sandbox_results = []
        for i in range(card_count):
            card = cards.nth(i)
            tid = card.get_attribute("data-testid")
            card.scroll_into_view_if_needed()
            card.locator("button").first.click()
            page.wait_for_selector('[data-testid="case-study-dialog"]', timeout=5000)
            page.wait_for_timeout(200)
            sandbox_tab = page.locator('[data-testid="case-sandbox-tab"]')
            has_sandbox = sandbox_tab.count() > 0
            sandbox_ok = True
            detail = {"id": tid, "has_sandbox": has_sandbox}
            if has_sandbox:
                sandbox_tab.click()
                page.wait_for_timeout(250)
                dialog_text_before = page.locator('[data-testid="case-study-dialog"]').inner_text()
                # Check IPO specific CAR
                if page.locator('[data-testid="ipo-car-value"]').count() > 0:
                    detail["ipo_car"] = page.locator('[data-testid="ipo-car-value"]').inner_text().strip()
                # Move first range slider if present
                sliders = page.locator('[data-testid="case-study-dialog"] input[type="range"]')
                detail["sliders"] = sliders.count()
                if sliders.count() > 0:
                    sliders.first.evaluate("""el => {
                        const max = parseFloat(el.max || '100');
                        const min = parseFloat(el.min || '0');
                        const mid = ((min + max) / 2).toString();
                        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                        setter.call(el, mid);
                        el.dispatchEvent(new Event('input', { bubbles: true }));
                        el.dispatchEvent(new Event('change', { bubbles: true }));
                    }""")
                    page.wait_for_timeout(150)
                dialog_text_after = page.locator('[data-testid="case-study-dialog"]').inner_text()
                has_nan = ("NaN" in dialog_text_before) or ("NaN" in dialog_text_after) or ("Infinity" in dialog_text_after)
                detail["has_nan_or_inf"] = has_nan
                sandbox_ok = not has_nan
            sandbox_results.append(detail)
            page.keyboard.press("Escape")
            page.wait_for_timeout(200)
        record(
            "3_projects_and_sandboxes",
            card_count >= 3 and all(not s.get("has_nan_or_inf", False) for s in sandbox_results),
            {"card_count": card_count, "sandboxes": sandbox_results},
        )

        # 4. Financial Lab (ALL 4 tabs)
        page.locator("#lab").scroll_into_view_if_needed()
        page.wait_for_timeout(500)
        lab_tabs = page.locator('#lab [role="tab"], #lab button')
        # Find the 4 tab buttons in #lab
        lab_tab_info = page.evaluate(r"""() => {
            const sec = document.getElementById('lab');
            if (!sec) return [];
            const btns = Array.from(sec.querySelectorAll('button'));
            return btns
              .filter(b => /Markowitz|Frontière|VaR|Monte|VAN|TRI|Risques|5×5|5x5/i.test(b.innerText))
              .map(b => b.innerText.trim());
        }""")
        lab_tested = []
        for label in lab_tab_info[:4]:
            btn = page.locator("#lab button", has_text=label).first
            btn.click()
            page.wait_for_timeout(250)
            # Move a slider if present
            sliders = page.locator('#lab input[type="range"]')
            if sliders.count() > 0:
                sliders.first.evaluate("""el => {
                    const max = parseFloat(el.max || '100');
                    const min = parseFloat(el.min || '0');
                    const val = (min + (max - min) * 0.65).toString();
                    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                    setter.call(el, val);
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true }));
                }""")
                page.wait_for_timeout(150)
            sec_text = page.locator("#lab").inner_text()
            svg_count = page.locator("#lab svg").count()
            lab_tested.append({
                "tab": label,
                "svg_count": svg_count,
                "has_nan": "NaN" in sec_text or "Infinity" in sec_text,
            })
        record(
            "4_financial_lab_4_tabs",
            len(lab_tested) == 4 and all(not t["has_nan"] and t["svg_count"] > 0 for t in lab_tested),
            lab_tested,
        )

        # 5. Experience, Skills & Dashboard
        sections_check = page.evaluate(r"""() => {
            const ids = ['timeline', 'skills', 'dashboard'];
            const out = {};
            for (const id of ids) {
                const el = document.getElementById(id);
                out[id] = el ? { present: true, len: el.innerText.trim().length } : { present: false, len: 0 };
            }
            return out;
        }""")
        # Test Skills domain filter button
        skills_filter_ok = False
        if page.locator("#skills button").count() > 1:
            page.locator("#skills").scroll_into_view_if_needed()
            page.locator("#skills button").nth(1).click()
            page.wait_for_timeout(150)
            page.locator("#skills button").nth(0).click()
            skills_filter_ok = True
        record(
            "5_experience_skills_dashboard",
            all(v["present"] and v["len"] > 100 for v in sections_check.values()) and skills_filter_ok,
            {"sections": sections_check, "skills_filter_ok": skills_filter_ok},
        )

        # 6a. Creative Space -> Digital Twin 3D
        page.locator("#digital-twin").scroll_into_view_if_needed()
        page.wait_for_timeout(300)
        page.locator('[data-testid="open-virtual-office-btn"]').click()
        page.wait_for_selector('[data-testid="digital-twin-modal"]', timeout=10000)
        page.wait_for_timeout(600)
        # Click START EXPERIENCE or Skip Intro if visible
        start_btn = page.locator('[data-testid="digital-twin-modal"] button', has_text=re.compile(r'START EXPERIENCE|Passer|Skip', re.I))
        intro_clicked = False
        if start_btn.count() > 0:
            start_btn.first.click()
            intro_clicked = True
            page.wait_for_timeout(600)
        # Test Watch, Play, Quick, 2D Panorama
        watch_ok = play_ok = quick_ok = pano_ok = False
        if page.locator('[data-testid="mode-watch-btn"]').count() > 0:
            page.locator('[data-testid="mode-watch-btn"]').click()
            page.wait_for_timeout(300)
            watch_ok = True
        if page.locator('[data-testid="mode-play-btn"]').count() > 0:
            page.locator('[data-testid="mode-play-btn"]').click()
            page.wait_for_timeout(300)
            play_ok = True
        if page.locator('[data-testid="mode-quick-btn"]').count() > 0:
            page.locator('[data-testid="mode-quick-btn"]').click()
            page.wait_for_timeout(300)
            quick_ok = True
        if page.locator('[data-testid="toggle-2d-btn"]').count() > 0:
            page.locator('[data-testid="toggle-2d-btn"]').click()
            page.wait_for_timeout(300)
            pano_ok = True
        page.locator('[data-testid="exit-twin-btn"]').click()
        page.wait_for_timeout(300)
        twin_closed = page.locator('[data-testid="digital-twin-modal"]').count() == 0
        record(
            "6a_digital_twin",
            watch_ok and play_ok and quick_ok and pano_ok and twin_closed,
            {"intro_clicked": intro_clicked, "watch": watch_ok, "play": play_ok, "quick": quick_ok, "pano": pano_ok, "closed": twin_closed},
        )

        # 6b. DOUAE QUEST
        quest_launch = page.locator('[data-testid="enter-my-world-btn"]')
        quest_launch.scroll_into_view_if_needed()
        quest_launch.click()
        page.wait_for_selector('[data-testid="douae-quest-modal"]', timeout=10000)
        page.wait_for_timeout(300)
        if page.locator('[data-testid="quest-play-btn"]').count() > 0:
            page.locator('[data-testid="quest-play-btn"]').click()
            page.wait_for_timeout(300)
        if page.locator('[data-testid^="launch-world-"]').count() > 0:
            page.locator('[data-testid^="launch-world-"]').first.click()
            page.wait_for_timeout(500)
        canvas_box = page.locator('[data-testid="douae-quest-canvas"]').bounding_box() if page.locator('[data-testid="douae-quest-canvas"]').count() > 0 else None
        page.locator('[data-testid="quest-close-btn"]').click()
        page.wait_for_timeout(250)
        quest_closed = page.locator('[data-testid="douae-quest-modal"]').count() == 0
        record(
            "6b_douae_quest",
            canvas_box is not None and canvas_box["width"] > 200 and canvas_box["height"] > 150 and quest_closed,
            {"canvas_box": canvas_box, "closed": quest_closed},
        )

        # 6c. Financial Arcade & Financial Challenge
        page.locator("#arcade").scroll_into_view_if_needed()
        page.wait_for_timeout(300)
        arcade_btn = page.locator('[data-testid^="arcade-launch-"]').first
        arcade_launched = False
        if arcade_btn.count() > 0:
            arcade_btn.click()
            page.wait_for_timeout(300)
            arcade_launched = True
            page.keyboard.press("Escape")
            page.wait_for_timeout(200)
            # Also click close button if modal still open
            close_btns = page.locator('#arcade button', has_text=re.compile(r'Fermer|Quitter|Retour|Close', re.I))
            if close_btns.count() > 0:
                close_btns.first.click()
                page.wait_for_timeout(150)

        page.locator("#challenge").scroll_into_view_if_needed()
        page.wait_for_timeout(300)
        chal_btns = page.locator("#challenge button")
        chal_count = chal_btns.count()
        if chal_count > 0:
            chal_btns.first.click()
            page.wait_for_timeout(200)
        record(
            "6c_arcade_and_challenge",
            arcade_launched and chal_count > 0,
            {"arcade_launched": arcade_launched, "challenge_buttons": chal_count},
        )

        # 7a. Recruiter Mode (from #creative-space)
        page.locator("#creative-space").scroll_into_view_if_needed()
        page.wait_for_timeout(200)
        page.locator('[data-testid="recruiter-mode-toggle"]').click()
        page.wait_for_selector('[data-testid="recruiter-heading"]', timeout=5000)
        page.wait_for_timeout(250)
        rec_state = page.evaluate("""() => ({
            scrollY: window.scrollY,
            h1Focused: document.activeElement === document.querySelector('[data-testid="recruiter-heading"]'),
            hasCvPdf: Boolean(document.querySelector('a[href*="CV_Douae_RAHMANI.pdf"]')),
        })""")
        page.locator('[data-testid="recruiter-mode-toggle"]').click()
        page.wait_for_timeout(250)
        exited_recruiter = page.locator('[data-testid="recruiter-heading"]').count() == 0
        record(
            "7a_recruiter_mode",
            rec_state["scrollY"] <= 5 and rec_state["h1Focused"] and rec_state["hasCvPdf"] and exited_recruiter,
            {**rec_state, "exited": exited_recruiter},
        )

        # 7b. Dynamic CV Modal
        page.locator("#digital-twin").scroll_into_view_if_needed()
        page.locator('[data-testid="open-dynamic-cv-btn"]').click()
        page.wait_for_selector('[data-testid="dynamic-cv-modal"]', timeout=5000)
        page.wait_for_timeout(200)
        cv_text = page.locator('[data-testid="dynamic-cv-modal"]').inner_text()
        page.keyboard.press("Escape")
        page.wait_for_timeout(200)
        cv_closed = page.locator('[data-testid="dynamic-cv-modal"]').count() == 0
        record(
            "7b_dynamic_cv_modal",
            ("TMSA" in cv_text or "Tanger Med" in cv_text) and ("EMSI" in cv_text) and cv_closed,
            {"has_tmsa": "TMSA" in cv_text or "Tanger Med" in cv_text, "has_emsi": "EMSI" in cv_text, "closed": cv_closed},
        )

        # 7c. Ask Douae Assistant + hides over #contact
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        page.locator('[data-testid="ask-douae-toggle-btn"]').click()
        page.wait_for_selector('[data-testid="ask-douae-panel"]', timeout=5000)
        page.locator('[data-testid="ask-douae-input"]').fill("Parle-moi de ton stage TMSA et de ton PFE")
        page.locator('[data-testid="ask-douae-send-btn"]').click()
        page.wait_for_timeout(300)
        ask_text = page.locator('[data-testid="ask-douae-messages"]').inner_text()
        page.keyboard.press("Escape")
        page.wait_for_timeout(200)
        if page.locator('[data-testid="ask-douae-panel"]').count() > 0:
            page.locator('[data-testid="ask-douae-toggle-btn"]').click()
            page.wait_for_timeout(200)
        # Scroll to #contact and check if floating toggle hides
        page.locator("#contact").scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        ask_hidden_on_contact = page.locator('[data-testid="ask-douae-toggle-btn"]').count() == 0 or not page.locator('[data-testid="ask-douae-toggle-btn"]').is_visible()
        record(
            "7c_ask_douae",
            ("TMSA" in ask_text or "Tanger Med" in ask_text or "PFE" in ask_text) and ask_hidden_on_contact,
            {"grounded_answer": ("TMSA" in ask_text or "Tanger Med" in ask_text or "PFE" in ask_text), "hidden_on_contact": ask_hidden_on_contact},
        )

        # 7d. Command Palette (Ctrl+K)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(200)
        page.keyboard.press("Control+k")
        page.wait_for_timeout(250)
        cmd_input = page.locator('input[placeholder*="Rechercher"], input[placeholder*="Search"], [role="dialog"] input').first
        cmd_opened = cmd_input.count() > 0 and cmd_input.is_visible()
        if cmd_opened:
            cmd_input.fill("TMSA")
            page.wait_for_timeout(150)
            page.keyboard.press("Escape")
            page.wait_for_timeout(200)
        record("7d_command_palette", cmd_opened, {"opened": cmd_opened})

        # 7e. Contact Section (mailto, copy, QR SVG, vCard, envelope validation)
        page.locator("#contact").scroll_into_view_if_needed()
        page.wait_for_timeout(300)
        contact_info = page.evaluate(r"""() => {
            const sec = document.getElementById('contact');
            if (!sec) return {};
            return {
                hasMailto: Boolean(sec.querySelector('a[href^="mailto:"]')),
                hasCopyBtn: Boolean(sec.querySelector('[data-testid="copy-email-btn"]')),
                hasLinkedin: Boolean(sec.querySelector('a[href*="linkedin.com/in/douae-rahmani-706a262aa"]')),
                hasCvDownload: Boolean(sec.querySelector('a[href*="CV_Douae_RAHMANI.pdf"]')),
            };
        }""")
        page.locator('[data-testid="copy-email-btn"]').click()
        page.wait_for_timeout(150)
        # Open envelope & submit empty to test role="alert"
        page.locator('[data-testid="envelope-toggle-btn"]').click()
        page.wait_for_timeout(250)
        submit_btn = page.locator('#contact form button[type="submit"]')
        alert_appeared = False
        if submit_btn.count() > 0:
            submit_btn.click()
            page.wait_for_timeout(200)
            alert_appeared = page.locator('#contact [role="alert"]').count() > 0
        record(
            "7e_contact_section",
            contact_info.get("hasMailto") and contact_info.get("hasCopyBtn") and contact_info.get("hasLinkedin") and contact_info.get("hasCvDownload") and alert_appeared,
            {**contact_info, "validation_alert": alert_appeared},
        )

        # 7f. /#admin Containment
        page.goto(URL.rstrip("/") + "/#admin", wait_until="networkidle")
        page.wait_for_timeout(400)
        admin_info = page.evaluate("""() => ({
            hash: window.location.hash,
            hasAdminModal: Boolean(document.querySelector('[data-testid="admin-studio-modal"]')),
            hasDemoText: document.body.innerText.includes('DR Admin Studio') || document.body.innerText.includes('Mode Demo Local'),
        })""")
        record(
            "7f_admin_containment",
            admin_info["hash"] == "#top" and not admin_info["hasAdminModal"] and not admin_info["hasDemoText"],
            admin_info,
        )

        ctx.close()

        # 8. Mobile check (360x800 & 390x844) + screenshot /workspace/v10-live-mobile.png
        mobile_results = {}
        for vp in [{"width": 360, "height": 800}, {"width": 390, "height": 844}]:
            mctx = browser.new_context(viewport=vp, locale="fr-FR", is_mobile=True, has_touch=True)
            mpage = mctx.new_page()
            mpage.on("console", lambda m: results["console_errors"].append(f"[mobile-{vp['width']}] {m.text}") if m.type == "error" else None)
            mpage.on("pageerror", lambda e: results["page_errors"].append(f"[mobile-{vp['width']}] {e}"))
            mpage.goto(URL, wait_until="networkidle", timeout=30000)
            mpage.wait_for_timeout(500)
            if vp["width"] == 390:
                mpage.screenshot(path="/workspace/v10-live-mobile.png", full_page=True)
            # Check overflow and contact buttons clipping
            mpage.locator("#contact").scroll_into_view_if_needed()
            mpage.wait_for_timeout(350)
            mcheck = mpage.evaluate(r"""() => {
                const vw = window.innerWidth;
                const overflow = document.documentElement.scrollWidth - vw;
                const actions = Array.from(document.querySelectorAll('[data-testid="direct-contact-actions"] a, [data-testid="direct-contact-actions"] button'));
                const clipped = actions.filter(el => {
                    const r = el.getBoundingClientRect();
                    return r.right > vw + 1 || r.left < -1;
                }).map(el => el.innerText.trim());
                const askBtn = document.querySelector('[data-testid="ask-douae-toggle-btn"]');
                const askVisible = askBtn ? (getComputedStyle(askBtn).display !== 'none' && getComputedStyle(askBtn).visibility !== 'hidden' && askBtn.getBoundingClientRect().width > 0) : false;
                return { overflow, clipped, askVisible };
            }""")
            mobile_results[f"{vp['width']}x{vp['height']}"] = mcheck
            mctx.close()

        record(
            "8_mobile_360_390",
            all(v["overflow"] <= 1 and len(v["clipped"]) == 0 and not v["askVisible"] for v in mobile_results.values()),
            mobile_results,
        )

        # Final zero-error check
        record(
            "9_zero_runtime_errors",
            len(results["console_errors"]) == 0 and len(results["page_errors"]) == 0 and len(results["failed_requests"]) == 0,
            {
                "console_errors": results["console_errors"],
                "page_errors": results["page_errors"],
                "failed_requests": results["failed_requests"],
            },
        )

        browser.close()

    print(json.dumps(results, indent=2, ensure_ascii=False))
    sys.exit(0 if results["passed"] else 1)

if __name__ == "__main__":
    run()
