const { test, expect } = require('@playwright/test');
const APP_URL = 'https://pcm-nexo-app.vercel.app';
test('Agente Requisiciones', async ({ page }) => {
  const errores = []; page.on('pageerror', e => errores.push(e.message));
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  const b = page.locator('button:has-text("Ingresar"), button:has-text("Acceder")').first();
  if (await b.isVisible().catch(() => false)) await b.click();
  await page.locator('button:has-text("12333")').first().click();
  await page.locator('button:has-text("Continuar al Acceso")').click();
  await page.locator('text=Requisiciones').first().click();
  await page.waitForTimeout(4000);
  expect(errores).toEqual([]);
});


