import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = require('/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright'));
}

const TARGET_URL = process.env.QA_URL || 'http://127.0.0.1:4173/douae-portfolio/';
const CAPTURE = process.env.QA_CAPTURE === '1';

const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

const browser = await chromium.launch({
  headless: true,
  executablePath: '/usr/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});

try {
  // 1. Multi-viewport check (1440x900, 768x1024, 375x812)
  const viewports = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'mobile', width: 375, height: 812 },
  ];

  const report = {
    url: TARGET_URL,
    viewports: {},
    themes: {},
    features: {},
  };

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`[${vp.name}] ${m.text()}`); });
    page.on('pageerror', (e) => pageErrors.push(`[${vp.name}] ${e.message}`));
    page.on('requestfailed', (req) => {
      const u = req.url();
      if (!u.includes('fonts.googleapis') && !u.includes('fonts.gstatic')) {
        failedRequests.push(`[${vp.name}] ${u}: ${req.failure()?.errorText}`);
      }
    });

    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(800);

    // Dismiss visitor journey modal if it pops up on first visit
    const skipBtn = page.locator('button:has-text("Passer"), button:has-text("Skip"), button:has-text("Explorer librement")').first();
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
      await page.waitForTimeout(300);
    }

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));

    const portraitOk = await page.evaluate(() => {
      const img = document.querySelector('img[alt*="Douae Rahmani"]');
      return img ? { naturalWidth: img.naturalWidth, complete: img.complete } : null;
    });

    report.viewports[vp.name] = { overflow, portraitOk };

    if (vp.name === 'desktop') {
      // Capture Ballet Rose Hero
      if (CAPTURE) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(500);
        await page.screenshot({ path: '/workspace/douae-luxury-hero-preview.png', fullPage: false });
      }

      // Check DR Monogram & Handwritten Signature SVGs
      report.features.drMonogramCount = await page.locator('svg[aria-label="DR Monogram"]').count();
      report.features.signatureCount = await page.locator('svg[aria-label="Signature Douae Rahmani"]').count();

      // Test all 3 themes + localStorage persistence
      for (const t of ['burgundy', 'midnight', 'ballet']) {
        await page.getByTestId(`theme-${t}`).click();
        await page.waitForTimeout(250);
        const state = await page.evaluate(() => ({
          dataTheme: document.documentElement.dataset.theme,
          hasDark: document.documentElement.classList.contains('dark'),
          stored: localStorage.getItem('dr-theme'),
        }));
        report.themes[t] = state;
      }

      // Test Midnight Muse + 3D Virtual Office + 2D Fallback + Screenshot
      await page.getByTestId('theme-midnight').click();
      await page.waitForTimeout(350);
      await page.getByTestId('discover-my-world-btn').click();
      await page.waitForTimeout(1500);
      const officeVisible = await page.locator('text=DOUAE DIGITAL TWIN').first().isVisible().catch(() => false);
      report.features.officeOpened = officeVisible;

      if (CAPTURE) {
        await page.screenshot({ path: '/workspace/douae-luxury-midnight-preview.png', fullPage: false });
      }

      // Close office modal
      const closeOffice = page.locator('[data-testid="digital-twin-office-modal"] button:has(svg.lucide-x)').first();
      if (await closeOffice.isVisible().catch(() => false)) {
        await closeOffice.click();
        await page.waitForTimeout(350);
      }

      // Switch back to Ballet Rose for Contact Envelope & Admin Studio checks
      await page.getByTestId('theme-ballet').click();
      await page.waitForTimeout(250);

      // Test Interactive Contact Envelope
      const envBtn = page.getByTestId('envelope-toggle-btn');
      await envBtn.scrollIntoViewIfNeeded();
      await envBtn.click();
      await page.waitForTimeout(300);
      report.features.envelopeOpened = await page.locator('textarea').first().isVisible().catch(() => false);

      // Test DR Admin Studio Appearance Tab & Live Sync
      const adminBtn = page.locator('header button:has-text("Admin")').first();
      await adminBtn.click();
      await page.waitForTimeout(400);
      // Enter local sandbox mode if login prompt shown
      const pwInput = page.locator('input[type="password"]').first();
      if (await pwInput.isVisible().catch(() => false)) {
        await pwInput.fill('demo-sandbox-2026');
      }
      const loginBtn = page.locator('[data-testid="admin-login-submit"], button[type="submit"], button:has-text("Se connecter"), button:has-text("Ouvrir")').first();
      if (await loginBtn.isVisible().catch(() => false)) {
        await loginBtn.click();
        await page.waitForTimeout(500);
      }
      const appTab = page.getByTestId('admin-tab-appearance');
      if (await appTab.isVisible().catch(() => false)) {
        await appTab.click();
        await page.waitForTimeout(300);
        report.features.adminAppearanceTab = await page.getByTestId('admin-appearance-panel').isVisible().catch(() => false);
      } else {
        report.features.adminAppearanceTab = false;
      }

      // Test FR <-> EN toggle
      await page.keyboard.press('Escape');
      const closeAdmin = page.locator('[data-testid="admin-studio-modal"] button:has(svg.lucide-x), button[aria-label="Fermer"]').first();
      if (await closeAdmin.isVisible().catch(() => false)) await closeAdmin.click();
      await page.waitForTimeout(250);
      const langBtn = page.locator('button[aria-label="Toggle language"]').first();
      await langBtn.click();
      await page.waitForTimeout(250);
      report.features.langSwitchedToEn = await page.evaluate(() => document.documentElement.lang === 'en');
    }

    await context.close();
  }

  console.log(JSON.stringify({ report, consoleErrors, pageErrors, failedRequests }, null, 2));
  if (consoleErrors.length > 0 || pageErrors.length > 0 || failedRequests.length > 0) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
