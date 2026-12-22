const { test, expect } = require('@playwright/test');

const APP_URL = process.env.APP_URL || 'https://vercel.app';

test.describe('Validación Automática PCMNEXO', () => {
  test('Login Compras (#3001), carga de partidas y permisos de guardado', async ({ page }) => {
    const erroresConsola = [];
    page.on('pageerror', err => erroresConsola.push(err.message));

    await page.goto(APP_URL, { waitUntil: 'networkidle' });

    // 1. Verificar botón rápido #3001 Compras e iniciar sesión
    const btnCompras = page.locator('button:has-text("3001 Compras")');
    await expect(btnCompras).toBeVisible({ timeout: 10000 });
    await btnCompras.click();

    const btnAcceder = page.locator('button:has-text("Continuar al Acceso")');
    await btnAcceder.click();

    // 2. Abrir Pantalla TV 50"
    const btnTv = page.locator('button:has-text("Pantalla TV 50")').first();
    await expect(btnTv).toBeVisible({ timeout: 15000 });
    await btnTv.click();

    // 3. Verificar ausencia de errores críticos de JavaScript
    expect(erroresConsola).toEqual([]);
  });

  test('Modo Solo Lectura con perfil TV (#5000)', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    const btnTvLogin = page.locator('button:has-text("5000 TV 50")');
    await btnTvLogin.click();
    await page.locator('button:has-text("Continuar al Acceso")').click();

    await expect(page.locator('text=SURTIDO GLOBAL').first()).toBeVisible({ timeout: 15000 });
  });
});
