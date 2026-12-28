const { test, expect } = require('@playwright/test');

const APP_URL = process.env.APP_URL || 'https://pcm-nexo-app.vercel.app';
const SUPABASE_EVENTS_URL = 'https://clhvcrztaxdopyelkmfl.supabase.co/rest/v1/eventos_corporativos';

test('Admin #12333 puede gestionar y guardar un evento corporativo', async ({ page }) => {
  const pageErrors = [];
  let savedEvent;
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.route(`${SUPABASE_EVENTS_URL}**`, async route => {
    const request = route.request();
    if (request.method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'evento_principal',
          subtitulo: 'Comunicado de prueba',
          titulo: 'Evento de prueba',
          fecha_evento: '2027-12-06T18:00:00.000Z',
          fecha_texto: '6 de diciembre de 2027',
          ubicacion: 'Guadalupe, Nuevo León',
          descripcion: 'Evento usado para validar la gestión.',
          imagen_url: '',
          activo: true
        })
      });
      return;
    }
    if (request.method() === 'POST' || request.method() === 'PATCH' || request.method() === 'PUT') {
      savedEvent = request.postDataJSON();
      await route.fulfill({ status: 201, contentType: 'application/json', body: '[]' });
      return;
    }
    await route.continue();
  });

  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  const splash = page.locator('#pcmSplashScreen');
  if (await splash.isVisible().catch(() => false)) {
    await splash.click({ force: true }).catch(() => {});
    await splash.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }
  await page.locator('text=12333').first().click({ timeout: 15000 });
  await page.getByRole('button', { name: /Continuar al Acceso/ }).click({ timeout: 10000 });
  await page.getByRole('button', { name: /Pizarrón y Avisos/ }).click({ timeout: 15000 });

  const manageButton = page.getByRole('button', { name: '⚙ Gestionar Evento' });
  await expect(manageButton).toBeVisible({ timeout: 15000 });
  await manageButton.click();
  await expect(page.getByRole('dialog', { name: 'Gestionar Evento Corporativo' })).toBeVisible();
  await page.locator('#evento-titulo').fill('Evento actualizado desde E2E');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();

  await expect(page.locator('#event-manager-status')).toHaveText('Evento guardado correctamente.');
  expect(savedEvent).toMatchObject({
    id: 'evento_principal',
    titulo: 'Evento actualizado desde E2E',
    activo: true
  });
  expect(pageErrors).toEqual([]);
});
