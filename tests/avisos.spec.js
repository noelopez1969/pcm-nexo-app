const { test, expect } = require('@playwright/test');

const APP_URL = process.env.APP_URL || 'https://pcm-nexo-app.vercel.app';

async function mockAnnouncements(page) {
  await page.route('https://clhvcrztaxdopyelkmfl.supabase.co/rest/v1/anuncios_globales**', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    headers: { 'content-range': '*/0' },
    body: '[]'
  }));
}

test('Los recursos de avisos se sirven directamente, no desde index.html', async ({ request }) => {
  const publisherResponse = await request.get(`${APP_URL}/comunicados.html`);
  expect(publisherResponse.status()).toBe(200);
  expect(await publisherResponse.text()).toContain('id="pcm-publish-form"');

  const announcementsResponse = await request.get(`${APP_URL}/anuncios.js`);
  expect(announcementsResponse.status()).toBe(200);
  expect(await announcementsResponse.text()).toContain('POLL_INTERVAL_MS = 6000');
});

async function signInAsAdmin(page) {
  await mockAnnouncements(page);
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  const splashButton = page.locator('#splashCtaBtn');
  if (await splashButton.isVisible().catch(() => false)) await splashButton.click();

  await page.locator('#loginNominaInput').fill('12333');
  await page.locator('#loginPinInput').fill('12333');
  await page.locator('#btnContinuarAcceso').click();
  await expect.poll(async () => {
    const raw = await page.evaluate(() => localStorage.getItem('PCM_ACTIVE_SESSION_V1'));
    try { return JSON.parse(raw || '{}').nomina; } catch { return null; }
  }).toBe('12333');
  for (let index = 0; index < 20; index++) {
    const liveAlert = page.locator('#pcm-announcement-live-overlay button');
    if (!(await liveAlert.count())) break;
    await liveAlert.first().click();
  }
  await expect(page.locator('#link-comunicados-indep')).toBeVisible();
}

test('Avisos abre el publicador en modal móvil sin reiniciar la sesión', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signInAsAdmin(page);

  const parentUrl = page.url();
  const mainNavigations = [];
  page.on('framenavigated', frame => {
    if (frame === page.mainFrame()) mainNavigations.push(frame.url());
  });
  const sessionBefore = await page.evaluate(() => localStorage.getItem('PCM_ACTIVE_SESSION_V1'));

  const button = page.locator('#link-comunicados-indep');
  const bounds = await button.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(375);
  await button.click();

  const modal = page.locator('#pcm-modal-publicador-avisos');
  await expect(modal).toBeVisible();
  const publisher = page.frameLocator('#pcm-modal-publicador-avisos iframe');
  await expect(publisher.locator('#pcm-publish-form')).toBeVisible();
  expect(page.url()).toBe(parentUrl);
  expect(mainNavigations).toEqual([]);

  await page.locator('.pcm-announcements-close').click();
  await expect(modal).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('PCM_ACTIVE_SESSION_V1'))).toBe(sessionBefore);
  expect(page.url()).toBe(parentUrl);
});

test('Avisos está disponible para Admin en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await signInAsAdmin(page);
  const button = page.locator('#link-comunicados-indep');
  await expect(button).toBeVisible();
  await button.click();
  await expect(page.frameLocator('#pcm-modal-publicador-avisos iframe').locator('#pcm-publish-form')).toBeVisible();
});

test('Avisos está disponible para una sesión de Recursos Humanos en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await mockAnnouncements(page);
  await page.addInitScript(() => {
    localStorage.setItem('PCM_ACTIVE_SESSION_V1', JSON.stringify({
      nomina: '8012',
      nombre: 'Recursos Humanos',
      rol: 'RH',
      rolLabel: 'Recursos Humanos'
    }));
  });
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#link-comunicados-indep')).toBeVisible();
});
