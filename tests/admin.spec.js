const { test, expect } = require('@playwright/test');
const APP_URL = 'https://pcm-nexo-app.vercel.app';
test('Agente Admin', async ({ page }) => {
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  const b = page.locator('button:has-text("Ingresar"), button:has-text("Acceder")').first();
  if (await b.isVisible().catch(() => false)) await b.click();
  await page.locator('button:has-text("12333")').first().click();
  await page.locator('button:has-text("Continuar al Acceso")').click();
  const btnPadron = page.locator('button:has-text("3,000 Usuarios")');
  await expect(btnPadron).toBeVisible({ timeout: 10000 });
  await btnPadron.click();
});


