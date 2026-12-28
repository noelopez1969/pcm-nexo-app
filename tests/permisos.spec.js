const { test, expect } = require('@playwright/test');

const APP_URL = process.env.APP_URL || 'https://pcm-nexo-app.vercel.app';
const SUPABASE_REST = '**/rest/v1/usuarios_acceso*';
const fixtureUsers = [
  {
    nomina: '12333',
    nombre: 'Admin Maestro',
    departamento: 'Administración',
    puesto: 'Administrador',
    rol: 'ADMIN',
    pin: '12333',
    acceso_activo: true,
    puede_avisos: true,
    puede_eventos: true,
    puede_comedor: true,
    puede_mtto: true,
    puede_compras: true
  }
];

async function openLogin(page) {
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  const continueButton = page.locator('#splashCtaBtn');
  if (await continueButton.isVisible().catch(() => false)) await continueButton.click();
}

test('admin gestiona permisos, alta individual e importación CSV', async ({ page }) => {
  const users = fixtureUsers.map(user => ({ ...user }));
  const writes = [];
  await page.route(SUPABASE_REST, async route => {
    const request = route.request();
    const method = request.method();
    if (method === 'GET') {
      if (new URL(request.url()).searchParams.get('select') === 'acceso_activo') {
        await route.fulfill({ json: { acceso_activo: true } });
      } else {
        await route.fulfill({ json: users });
      }
      return;
    }
    const payload = request.postDataJSON();
    writes.push({ method, payload });
    const records = Array.isArray(payload) ? payload : [payload];
    records.forEach(record => {
      const index = users.findIndex(user => String(user.nomina) === String(record.nomina));
      if (index >= 0) users[index] = { ...users[index], ...record };
      else users.push(record);
    });
    await route.fulfill({ status: method === 'PATCH' ? 200 : 201, json: method === 'PATCH' ? records[0] : records });
  });

  await openLogin(page);
  await page.locator('#loginNominaInput').fill('12333');
  await page.locator('#loginPinInput').fill('12333');
  await page.locator('#btnContinuarAcceso').click();

  const managerButton = page.getByRole('button', { name: '🔐 Control de Accesos' });
  await expect(managerButton).toBeVisible({ timeout: 20000 });
  await managerButton.click();
  await expect(page.getByRole('heading', { name: '🔐 Control de Accesos' })).toBeVisible();
  await expect(page.locator('#access-users-body tr[data-nomina="12333"]')).toBeVisible();

  const avisoCheckbox = page.locator('#access-users-body tr[data-nomina="12333"] input[data-permission="puede_avisos"]');
  await avisoCheckbox.uncheck();
  await expect.poll(() => writes.some(write => write.method === 'PATCH' && write.payload.puede_avisos === false)).toBe(true);

  await page.locator('#access-user-form [name="nomina"]').fill('77881');
  await page.locator('#access-user-form [name="nombre"]').fill('Usuario de Prueba');
  await page.locator('#access-user-form [name="departamento"]').fill('Sistemas');
  await page.locator('#access-user-form [name="puesto"]').fill('Analista');
  await page.locator('#access-user-form [name="pin"]').fill('77881');
  await page.locator('#access-user-form [name="acceso_activo"]').check();
  await page.locator('#access-user-form button[type="submit"]').click();
  await expect.poll(() => users.some(user => user.nomina === '77881')).toBe(true);

  await page.locator('#access-csv-file').setInputFiles({
    name: 'usuarios.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from([
      'nomina,nombre,departamento,puesto,rol,pin,acceso_activo,puede_avisos,puede_eventos,puede_comedor,puede_mtto,puede_compras',
      '88991,Alta CSV,Operaciones,Operador,COLABORADOR,88991,SI,NO,1,0,true,false'
    ].join('\n'))
  });
  await expect(page.getByText('1 fila(s) detectada(s).')).toBeVisible();
  await page.locator('#access-csv-import').click();
  await expect.poll(() => users.some(user => user.nomina === '88991')).toBe(true);
  expect(writes.some(write => write.method === 'POST' && Array.isArray(write.payload))).toBe(true);
});

test('bloquea un usuario con acceso deshabilitado', async ({ page }) => {
  await page.route(SUPABASE_REST, async route => {
    const url = new URL(route.request().url());
    if (url.searchParams.get('select') === 'acceso_activo') {
      await route.fulfill({ json: { acceso_activo: false } });
      return;
    }
    await route.fulfill({ json: [] });
  });
  await openLogin(page);
  await page.locator('#loginNominaInput').fill('12333');
  await page.locator('#loginPinInput').fill('12333');
  await page.locator('#btnContinuarAcceso').click();
  await expect(page.locator('#loginErrorMsg')).toHaveText(
    'Acceso deshabilitado por el Administrador. Contacta a RH o Sistemas.'
  );
  await expect(page.locator('#btn-control-accesos')).toHaveCount(0);
});
