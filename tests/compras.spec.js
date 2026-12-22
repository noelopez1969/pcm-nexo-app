const { test, expect } = require('@playwright/test');
const APP_URL = 'https://pcm-nexo-app.vercel.app';
test('Agente Compras', async ({ page }) => {
  const errores = []; page.on('pageerror', e => errores.push(e.message));
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  const splash = page.locator('#pcmSplashScreen');
  if (await splash.isVisible().catch(() => false)) {
    await splash.click({ force: true }).catch(() => {});
    await splash.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }
  await page.locator('text=3001').first().click({ timeout: 15000 });
  await page.locator('text=Continuar al Acceso').first().click({ timeout: 10000 });
  await page.locator('text=Pantalla TV 50').first().click({ timeout: 15000 });
  await expect(page.locator('text=SURTIDO GLOBAL').first()).toBeVisible({ timeout: 15000 });
  expect(errores).toEqual([]);
});
