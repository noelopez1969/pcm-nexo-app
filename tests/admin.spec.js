const { test, expect } = require('@playwright/test');
const APP_URL = 'https://pcm-nexo-app.vercel.app';
test('Agente Admin', async ({ page }) => {
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  const splash = page.locator('#pcmSplashScreen');
  if (await splash.isVisible().catch(() => false)) {
    await splash.click({ force: true }).catch(() => {});
    await splash.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }
  await page.locator('text=12333').first().click({ timeout: 15000 });
  await page.locator('text=Continuar al Acceso').first().click({ timeout: 10000 });
  const btnPadron = page.locator('text=3,000 Usuarios').first();
  await expect(btnPadron).toBeVisible({ timeout: 15000 });
  await btnPadron.click();
});
