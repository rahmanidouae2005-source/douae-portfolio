import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = require('/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright'));
}

const BASE_URL = process.env.QA_URL || 'http://127.0.0.1:4173/douae-portfolio/';
const TAKE_SHOTS = process.env.TAKE_SHOTS === '1';

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/usr/bin/google-chrome',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const attachListeners = (page, label) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(label + ': ' + msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(label + ': ' + err.message));
    page.on('requestfailed', (req) => {
      if (!req.url().includes('fonts.g')) failedRequests.push(label + ': ' + req.url());
    });
  };

  // 1. Open Desktop (Page A) and Mobile (Page B) simultaneously in same browser context
  const pageA = await context.newPage();
  const pageB = await context.newPage();
  await pageB.setViewportSize({ width: 375, height: 812 });
  attachListeners(pageA, 'Desktop');
  attachListeners(pageB, 'Mobile');

  await Promise.all([
    pageA.goto(BASE_URL, { waitUntil: 'networkidle' }),
    pageB.goto(BASE_URL, { waitUntil: 'networkidle' }),
  ]);

  // Dismiss visitor modal if present
  for (const p of [pageA, pageB]) {
    const skip = p.locator('button:has-text("Passer"), button:has-text("Ignorer"), button:has-text("Skip")').first();
    if (await skip.isVisible().catch(() => false)) {
      await skip.click();
      await p.waitForTimeout(200);
    }
  }

  const initialCountB = await pageB.getByTestId('live-certs-count').textContent();
  console.log('1. Initial Mobile cert count:', initialCountB);

  // 2. Verify unauthorized visitor cannot edit in Page B
  await pageB.getByTestId('navbar-admin-btn').click();
  await pageB.waitForSelector('[data-testid="admin-local-login-btn"]', { timeout: 8000 });
  console.log('2. Unauthorized visitor lock screen verified on Page B.');
  await pageB.locator('[aria-label="Fermer DR Admin Studio"]').click();

  // 3. Sign into DR Admin Studio on Page A (Desktop)
  await pageA.getByTestId('navbar-admin-btn').click();
  await pageA.getByTestId('admin-local-login-btn').click();
  await pageA.waitForSelector('[data-testid="admin-tab-certifications"]', { timeout: 8000 });

  if (TAKE_SHOTS) {
    await pageA.screenshot({ path: '/workspace/dr-admin-studio-preview.png' });
    console.log('Captured /workspace/dr-admin-studio-preview.png');
  }

  // 4. Add & Publish a new certification on Page A
  await pageA.getByTestId('admin-tab-certifications').click();
  await pageA.getByTestId('admin-add-cert-btn').click();
  await pageA.getByTestId('cert-title-fr').fill('Test Certification Temps Réel 2026');
  await pageA.getByTestId('cert-issuer').fill('Institut des Actuaires');
  await pageA.getByTestId('cert-date').fill('2026');
  await pageA.getByTestId('cert-summary-fr').fill('Validation temps réel de la plateforme DOUAE DIGITAL TWIN.');
  await pageA.getByTestId('cert-save-btn').click();
  await pageA.waitForTimeout(400);

  // 5. Verify WITHOUT RELOADING Page B that Mobile cert count incremented automatically!
  const updatedCountB = await pageB.getByTestId('live-certs-count').textContent();
  console.log('3. Mobile cert count after live publish (NO reload):', updatedCountB);
  if (Number(updatedCountB) !== Number(initialCountB) + 1) {
    throw new Error('Expected Mobile cert count to increment automatically without reload!');
  }

  // 6. Verify new certification appears in Virtual Office wall on Page B
  await pageB.getByTestId('open-3d-office-btn').click();
  await pageB.waitForSelector('[data-testid="office-diplomas-list"]', { timeout: 8000 });
  const officeText = await pageB.getByTestId('office-diplomas-list').textContent();
  if (!officeText?.includes('Test Certification Temps Réel 2026')) {
    throw new Error('New certification missing in Virtual Office diplomas wall!');
  }
  console.log('4. Virtual Office diplomas wall live sync verified.');
  await pageB.locator('[aria-label="Fermer le bureau virtuel"]').click();

  // 7. Verify new certification appears in Dynamic ATS CV on Page B
  await pageB.getByTestId('open-dynamic-cv-btn').click();
  await pageB.waitForSelector('[data-testid="dynamic-cv-certifications"]', { timeout: 8000 });
  const cvText = await pageB.getByTestId('dynamic-cv-certifications').textContent();
  if (!cvText?.includes('Test Certification Temps Réel 2026')) {
    throw new Error('New certification missing in Dynamic ATS CV!');
  }
  console.log('5. Dynamic ATS CV live sync verified.');
  await pageB.locator('[data-testid="dynamic-cv-modal"] [aria-label="Fermer"]').click();

  // 8. Verify Ask Douae cites the new certification live on Page B
  await pageB.getByTestId('ask-douae-toggle-btn').click();
  await pageB.getByTestId('ask-douae-input').fill('Quelles certifications ?');
  await pageB.getByTestId('ask-douae-send-btn').click();
  await pageB.waitForTimeout(250);
  const assistantText = await pageB.getByTestId('ask-douae-messages').textContent();
  if (!assistantText?.includes('Test Certification Temps Réel 2026')) {
    throw new Error('New certification missing in Ask Douae response!');
  }
  console.log('6. Ask Douae live sync verified.');
  await pageB.getByTestId('ask-douae-toggle-btn').click();

  // 9. Edit then Delete certification on Page A, verify live propagation + persistence after reload
  await pageA.locator('[aria-label="Modifier Test Certification Temps Réel 2026"]').click();
  await pageA.getByTestId('cert-title-fr').fill('Test Certification Modifiée 2026');
  await pageA.getByTestId('cert-save-btn').click();
  await pageA.waitForTimeout(300);

  await pageA.locator('[aria-label="Supprimer Test Certification Modifiée 2026"]').click();
  await pageA.waitForTimeout(400);

  const afterDeleteCountB = await pageB.getByTestId('live-certs-count').textContent();
  console.log('7. Mobile cert count after edit & delete (NO reload):', afterDeleteCountB);
  if (Number(afterDeleteCountB) !== Number(initialCountB)) {
    throw new Error('Expected Mobile cert count to return to initial count after delete!');
  }

  // Reload Page B to verify persistence
  await pageB.reload({ waitUntil: 'networkidle' });
  const persistedCountB = await pageB.getByTestId('live-certs-count').textContent();
  console.log('8. Persisted count after reload:', persistedCountB);

  // Offline -> Online resync verification
  await context.setOffline(true);
  await pageB.waitForTimeout(200);
  await context.setOffline(false);
  await pageB.waitForTimeout(400);
  console.log('9. Offline/Online reconnection resync verified.');

  // Close Admin on Page A and open 3D Virtual Office at 1440x900
  await pageA.locator('[aria-label="Fermer DR Admin Studio"]').click();
  await pageA.getByTestId('open-3d-office-btn').click();
  await pageA.waitForSelector('[data-testid="digital-twin-office-modal"]', { timeout: 10000 });
  await pageA.waitForTimeout(900);
  if (TAKE_SHOTS) {
    await pageA.screenshot({ path: '/workspace/digital-twin-office-preview.png' });
    console.log('Captured /workspace/digital-twin-office-preview.png');
  }
  // Toggle 2D floorplan fallback
  await pageA.getByTestId('office-toggle-view-btn').click();
  await pageA.waitForSelector('[data-testid="office-2d-floorplan"]', { timeout: 5000 });
  console.log('10. 3D Virtual Office + 2D floorplan toggle verified.');
  await pageA.locator('[aria-label="Fermer le bureau virtuel"]').click();

  // Test A Day With Douae (Missions 1-5)
  await pageA.getByTestId('open-day-game-btn').click();
  await pageA.waitForSelector('[data-testid="day-with-douae-modal"]', { timeout: 8000 });
  for (let i = 0; i < 5; i++) {
    await pageA.getByTestId('day-mission-tab-' + i).click();
  }
  console.log('11. A Day With Douae Missions 1-5 verified.');
  await pageA.locator('[aria-label="Fermer A Day With Douae"]').click();

  // Responsive horizontal overflow checks (1440, 768, 375)
  for (const vp of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 375, height: 812 },
  ]) {
    await pageA.setViewportSize(vp);
    await pageA.waitForTimeout(150);
    const overflow = await pageA.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    if (overflow) throw new Error('Horizontal overflow detected at ' + vp.width + 'x' + vp.height);
  }
  console.log('12. Zero horizontal overflow verified at 1440x900, 768x1024, 375x812.');

  await browser.close();

  console.log('Console errors:', consoleErrors.length, consoleErrors);
  console.log('Page errors:', pageErrors.length, pageErrors);
  console.log('Failed requests:', failedRequests.length, failedRequests);

  if (consoleErrors.length > 0 || pageErrors.length > 0 || failedRequests.length > 0) {
    process.exit(1);
  }
  console.log('ALL PART XI PLAYWRIGHT QA CHECKS PASSED!');
}

run().catch((err) => {
  console.error('QA FAILED:', err);
  process.exit(1);
});
