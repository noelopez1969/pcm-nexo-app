(function () {
  'use strict';

  const TABLE = 'usuarios_acceso';
  const PERMISSIONS = [
    ['acceso_activo', 'Acceso permitido'],
    ['puede_avisos', 'Avisos'],
    ['puede_eventos', 'Eventos'],
    ['puede_comedor', 'Comedor'],
    ['puede_mtto', 'Mantenimiento'],
    ['puede_compras', 'Compras']
  ];
  const FIELDS = [
    'nomina', 'nombre', 'departamento', 'puesto', 'rol', 'pin',
    ...PERMISSIONS.map(([field]) => field)
  ];
  const ROLES = ['COLABORADOR', 'ADMIN', 'RH', 'COCINA', 'COMPRAS', 'GERENTE', 'TV'];
  let users = [];
  let csvRows = [];
  let toastTimer;

  function getClient() {
    const client = window.pcmSb ||
      (typeof window.getSupabaseClientSafe === 'function' && window.getSupabaseClientSafe());
    if (!client) throw new Error('El cliente de Supabase no está disponible.');
    return client;
  }

  function getSession() {
    if (window.appState && window.appState.session) return window.appState.session;
    try {
      return JSON.parse(localStorage.getItem('PCM_ACTIVE_SESSION_V1') || 'null');
    } catch (error) {
      console.warn('No se pudo leer la sesión activa.', error);
      return null;
    }
  }

  function canManage() {
    const session = getSession();
    if (!session) return false;
    const payroll = String(session.nomina || '').replace(/\D/g, '');
    const role = String(session.rol || '').trim().toLowerCase();
    return ['12333', '1969'].includes(payroll) ||
      ['admin', 'administrador', 'rh', 'rrhh', 'recursos humanos'].includes(role);
  }

  function notify(message, error) {
    if (typeof window.showToast === 'function') {
      window.showToast(message);
      return;
    }
    let toast = document.getElementById('access-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'access-toast';
      toast.setAttribute('role', 'status');
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.className = error ? 'access-toast access-toast-error' : 'access-toast';
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
  }

  async function checkLoginAccess(nomina) {
    const { data, error } = await getClient()
      .from(TABLE)
      .select('acceso_activo')
      .eq('nomina', String(nomina).trim())
      .maybeSingle();
    if (error) throw error;
    return !data || data.acceso_activo !== false;
  }

  function addStyles() {
    if (document.getElementById('access-control-styles')) return;
    const style = document.createElement('style');
    style.id = 'access-control-styles';
    style.textContent = `
      #btn-control-accesos { position:fixed; z-index:9998; top:12px; right:12px; border:1px solid #d6b66e; border-radius:9px; padding:9px 13px; background:#172554; color:#f8fafc; font:700 13px system-ui,sans-serif; cursor:pointer; box-shadow:0 6px 20px #0005; }
      .access-modal { position:fixed; inset:0; z-index:2147483646; display:flex; align-items:center; justify-content:center; padding:16px; background:#020617e8; color:#e2e8f0; font:14px system-ui,sans-serif; }
      .access-dialog { width:min(1250px,100%); max-height:calc(100vh - 32px); overflow:auto; padding:20px; border:1px solid #334155; border-radius:16px; background:#0f172a; box-shadow:0 24px 70px #0009; }
      .access-header,.access-actions { display:flex; align-items:center; justify-content:space-between; gap:12px; }
      .access-header { margin-bottom:16px; }
      .access-header h2,.access-section h3 { margin:0; color:#f5d485; }
      .access-section { margin:16px 0; padding:15px; border:1px solid #334155; border-radius:12px; background:#111c31; }
      .access-controls { display:flex; flex-wrap:wrap; gap:10px; margin:12px 0; }
      .access-controls input:not([type=checkbox]),.access-controls select,.access-form input:not([type=checkbox]),.access-form select { min-height:38px; box-sizing:border-box; padding:8px 10px; border:1px solid #475569; border-radius:7px; background:#0b1220; color:#f8fafc; font:inherit; }
      .access-controls input[type=search] { flex:1 1 270px; }
      .access-table-wrap { max-height:42vh; overflow:auto; border:1px solid #334155; border-radius:8px; }
      .access-table { width:100%; min-width:1110px; border-collapse:collapse; text-align:left; }
      .access-table th,.access-table td { padding:9px 8px; border-bottom:1px solid #263449; }
      .access-table th { position:sticky; top:0; z-index:1; background:#1e293b; color:#cbd5e1; }
      .access-table td input[type=checkbox] { width:18px; height:18px; accent-color:#d6b66e; }
      .access-table select { max-width:130px; padding:6px; border:1px solid #475569; border-radius:6px; background:#0b1220; color:#f8fafc; }
      .access-form { display:grid; grid-template-columns:repeat(4,minmax(130px,1fr)); gap:10px; margin-top:12px; }
      .access-form label { display:grid; gap:5px; color:#cbd5e1; }
      .access-form .access-checks { grid-column:1/-1; display:flex; flex-wrap:wrap; gap:12px; }
      .access-form .access-checks label { display:flex; align-items:center; gap:5px; }
      .access-button { min-height:36px; padding:8px 12px; border:1px solid #475569; border-radius:8px; background:#1e3a8a; color:white; font:700 13px system-ui,sans-serif; cursor:pointer; }
      .access-button.secondary { background:#1e293b; }
      .access-button:disabled { opacity:.55; cursor:wait; }
      .access-preview { max-height:180px; overflow:auto; margin:10px 0; color:#cbd5e1; }
      .access-preview table { width:100%; border-collapse:collapse; }
      .access-preview th,.access-preview td { padding:5px; border-bottom:1px solid #334155; text-align:left; }
      .access-error { color:#fca5a5; }
      .access-toast { position:fixed; z-index:2147483647; right:16px; bottom:16px; padding:11px 16px; border-radius:9px; background:#065f46; color:white; box-shadow:0 8px 24px #0008; }
      .access-toast-error { background:#991b1b; }
      @media(max-width:700px) { #btn-control-accesos { top:auto; right:12px; bottom:12px; } .access-dialog { padding:13px; } .access-form { grid-template-columns:1fr 1fr; } .access-form .access-checks { grid-column:1/-1; } .access-section { padding:10px; } }
    `;
    document.head.append(style);
  }

  function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function setField(form, field, value) {
    const input = form.elements.namedItem(field);
    if (input) input.value = value == null ? '' : String(value);
  }

  function renderTable() {
    const body = document.getElementById('access-users-body');
    if (!body) return;
    const query = document.getElementById('access-user-search').value.trim().toLocaleLowerCase();
    body.replaceChildren();
    users.filter(user => [user.nomina, user.nombre, user.departamento]
      .some(value => String(value || '').toLocaleLowerCase().includes(query)))
      .forEach(user => {
        const row = make('tr');
        row.dataset.nomina = String(user.nomina);
        [user.nomina, user.nombre, user.departamento].forEach(value => row.append(make('td', value || '')));
        PERMISSIONS.forEach(([field, label]) => {
          const cell = make('td');
          const checkbox = make('input');
          checkbox.type = 'checkbox';
          checkbox.checked = Boolean(user[field]);
          checkbox.setAttribute('aria-label', `${label}: ${user.nombre || user.nomina}`);
          checkbox.dataset.permission = field;
          cell.append(checkbox);
          row.append(cell);
        });
        const roleCell = make('td');
        const role = make('select');
        role.setAttribute('aria-label', `Rol: ${user.nombre || user.nomina}`);
        role.dataset.role = 'true';
        [...new Set([...ROLES, user.rol].filter(Boolean))].forEach(value => {
          const option = make('option', value);
          option.value = value;
          role.append(option);
        });
        role.value = user.rol || 'COLABORADOR';
        roleCell.append(role);
        row.append(roleCell);
        const actionCell = make('td');
        const edit = make('button', 'Editar', 'access-button secondary');
        edit.type = 'button';
        edit.addEventListener('click', () => editUser(user));
        actionCell.append(edit);
        row.append(actionCell);
        body.append(row);
      });
  }

  function editUser(user) {
    const form = document.getElementById('access-user-form');
    if (!form) return;
    form.dataset.editing = String(user.nomina);
    FIELDS.forEach(field => {
      const input = form.elements.namedItem(field);
      if (!input) return;
      if (input.type === 'checkbox') input.checked = Boolean(user[field]);
      else if (field !== 'pin') input.value = user[field] == null ? '' : String(user[field]);
    });
    const submit = form.querySelector('button[type="submit"]');
    submit.textContent = `Guardar cambios de #${user.nomina}`;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function loadUsers() {
    const body = document.getElementById('access-users-body');
    body.replaceChildren(make('tr'));
    body.firstElementChild.append(make('td', 'Cargando usuarios…'));
    body.firstElementChild.firstElementChild.colSpan = 11;
    const { data, error } = await getClient().from(TABLE).select(FIELDS.join(',')).order('nomina');
    if (error) throw error;
    users = data || [];
    renderTable();
  }

  async function updateUser(nomina, changes) {
    const { data, error } = await getClient().from(TABLE)
      .update(changes).eq('nomina', nomina).select(FIELDS.join(',')).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('No se encontró el usuario o no tienes permiso para modificarlo.');
    users = users.map(user => String(user.nomina) === String(nomina) ? data : user);
    notify(`Permisos de #${nomina} actualizados.`);
  }

  function appendLabel(parent, labelText, input) {
    const label = make('label', undefined);
    label.append(document.createTextNode(labelText), input);
    parent.append(label);
  }

  function createModal() {
    const overlay = make('div', undefined, 'access-modal');
    overlay.id = 'access-control-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'access-modal-title');
    overlay.addEventListener('click', event => { if (event.target === overlay) overlay.remove(); });
    const dialog = make('div', undefined, 'access-dialog');
    const header = make('div', undefined, 'access-header');
    const title = make('h2', '🔐 Control de Accesos');
    title.id = 'access-modal-title';
    const close = make('button', '✕ Cerrar', 'access-button secondary');
    close.type = 'button';
    close.addEventListener('click', () => overlay.remove());
    header.append(title, close);
    dialog.append(header);

    const listing = make('section', undefined, 'access-section');
    listing.append(make('h3', 'Usuarios y permisos'));
    const controls = make('div', undefined, 'access-controls');
    const search = make('input');
    search.type = 'search';
    search.id = 'access-user-search';
    search.placeholder = 'Buscar por nómina, nombre o departamento';
    search.setAttribute('aria-label', search.placeholder);
    search.addEventListener('input', renderTable);
    controls.append(search);
    listing.append(controls);
    const tableWrap = make('div', undefined, 'access-table-wrap');
    const table = make('table', undefined, 'access-table');
    table.innerHTML = '<thead><tr><th>Nómina</th><th>Nombre</th><th>Departamento</th><th>Acceso permitido</th><th>Avisos</th><th>Eventos</th><th>Comedor</th><th>Mantenimiento</th><th>Compras</th><th>Rol</th><th>Acción</th></tr></thead><tbody id="access-users-body"></tbody>';
    table.addEventListener('change', async event => {
      const input = event.target;
      const row = input.closest('tr[data-nomina]');
      if (!row) return;
      const field = input.dataset.permission || (input.dataset.role ? 'rol' : '');
      if (!field) return;
      const user = users.find(item => String(item.nomina) === row.dataset.nomina);
      if (!user) return;
      const previous = user[field];
      input.disabled = true;
      try {
        await updateUser(user.nomina, { [field]: input.dataset.role ? input.value : input.checked });
      } catch (error) {
        input.checked = Boolean(previous);
        if (input.dataset.role) input.value = previous || 'COLABORADOR';
        notify(`No se guardó el cambio: ${error.message}`, true);
      } finally {
        input.disabled = false;
      }
    });
    tableWrap.append(table);
    listing.append(tableWrap);
    dialog.append(listing);

    const individual = make('section', undefined, 'access-section');
    individual.append(make('h3', 'Alta / Edición Individual'));
    const form = make('form', undefined, 'access-form');
    form.id = 'access-user-form';
    [
      ['nomina', 'Nómina', 'text'],
      ['nombre', 'Nombre', 'text'],
      ['departamento', 'Departamento', 'text'],
      ['puesto', 'Puesto', 'text'],
      ['pin', 'PIN', 'password']
    ].forEach(([name, label, type]) => {
      const input = make('input');
      input.type = type;
      input.name = name;
      input.required = ['nomina', 'nombre'].includes(name);
      appendLabel(form, label, input);
    });
    const role = make('select');
    role.name = 'rol';
    ROLES.forEach(value => {
      const option = make('option', value);
      option.value = value;
      role.append(option);
    });
    appendLabel(form, 'Rol', role);
    const checks = make('div', undefined, 'access-checks');
    PERMISSIONS.forEach(([field, label]) => {
      const input = make('input');
      input.type = 'checkbox';
      input.name = field;
      if (field === 'acceso_activo') input.checked = true;
      const wrapper = make('label');
      wrapper.append(input, document.createTextNode(label));
      checks.append(wrapper);
    });
    form.append(checks);
    const submit = make('button', 'Guardar usuario', 'access-button');
    submit.type = 'submit';
    form.append(submit);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      const record = {
        nomina: String(values.nomina).trim(),
        nombre: String(values.nombre).trim(),
        departamento: String(values.departamento || '').trim(),
        puesto: String(values.puesto || '').trim(),
        rol: String(values.rol || 'COLABORADOR'),
        pin: String(values.pin || '').trim()
      };
      PERMISSIONS.forEach(([field]) => { record[field] = form.elements.namedItem(field).checked; });
      const existing = users.find(user => String(user.nomina) === record.nomina);
      if (!record.pin && existing) record.pin = existing.pin || '';
      submit.disabled = true;
      try {
        const { error } = await getClient().from(TABLE).upsert(record, { onConflict: 'nomina' });
        if (error) throw error;
        const index = users.findIndex(user => String(user.nomina) === record.nomina);
        if (index >= 0) users[index] = { ...users[index], ...record };
        else users.push(record);
        renderTable();
        form.reset();
        delete form.dataset.editing;
        submit.textContent = 'Guardar usuario';
        form.elements.namedItem('acceso_activo').checked = true;
        notify(`Usuario #${record.nomina} guardado en Supabase.`);
      } catch (error) {
        notify(`No se guardó el usuario: ${error.message}`, true);
      } finally {
        submit.disabled = false;
      }
    });
    individual.append(form);
    dialog.append(individual);

    const bulk = make('section', undefined, 'access-section');
    bulk.append(make('h3', 'Carga Masiva CSV'));
    const bulkControls = make('div', undefined, 'access-controls');
    const template = make('button', '⬇ Descargar Plantilla CSV', 'access-button secondary');
    template.type = 'button';
    template.addEventListener('click', downloadTemplate);
    const file = make('input');
    file.type = 'file';
    file.accept = '.csv,text/csv';
    file.id = 'access-csv-file';
    file.setAttribute('aria-label', 'Seleccionar archivo CSV');
    file.addEventListener('change', readCsv);
    bulkControls.append(template, file);
    bulk.append(bulkControls);
    const preview = make('div', undefined, 'access-preview');
    preview.id = 'access-csv-preview';
    bulk.append(preview);
    const importButton = make('button', 'Importar / Actualizar Masivamente', 'access-button');
    importButton.type = 'button';
    importButton.id = 'access-csv-import';
    importButton.disabled = true;
    importButton.addEventListener('click', importCsv);
    bulk.append(importButton);
    dialog.append(bulk);
    overlay.append(dialog);
    document.body.append(overlay);
    document.addEventListener('keydown', function onEscape(event) {
      if (event.key === 'Escape' && overlay.isConnected) {
        overlay.remove();
        document.removeEventListener('keydown', onEscape);
      }
    });
    loadUsers().catch(error => {
      const body = document.getElementById('access-users-body');
      body.replaceChildren();
      const row = make('tr');
      const cell = make('td', `No se pudieron cargar los usuarios: ${error.message}`, 'access-error');
      cell.colSpan = 11;
      row.append(cell);
      body.append(row);
      notify('Error al consultar usuarios_acceso en Supabase.', true);
    });
  }

  function parseCsv(text) {
    const records = [];
    let row = [];
    let cell = '';
    let quoted = false;
    const source = String(text).replace(/^\uFEFF/, '');
    for (let i = 0; i < source.length; i++) {
      const char = source[i];
      if (char === '"' && quoted && source[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') quoted = !quoted;
      else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
      else if ((char === '\n' || char === '\r') && !quoted) {
        if (char === '\r' && source[i + 1] === '\n') i++;
        row.push(cell.trim());
        if (row.some(value => value !== '')) records.push(row);
        row = [];
        cell = '';
      } else cell += char;
    }
    row.push(cell.trim());
    if (row.some(value => value !== '')) records.push(row);
    return records;
  }

  function parseBoolean(value, field) {
    if (value === '') return field === 'acceso_activo';
    const normalized = value.trim().toLocaleLowerCase();
    if (['true', '1', 'si', 'sí'].includes(normalized)) return true;
    if (['false', '0', 'no'].includes(normalized)) return false;
    throw new Error(`valor booleano no válido para ${field}: ${value}`);
  }

  function readCsv(event) {
    csvRows = [];
    const file = event.target.files && event.target.files[0];
    const preview = document.getElementById('access-csv-preview');
    const button = document.getElementById('access-csv-import');
    button.disabled = true;
    preview.replaceChildren();
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const records = parseCsv(reader.result);
        if (!records.length) throw new Error('El archivo no contiene filas.');
        const headers = records.shift().map(value => value.toLocaleLowerCase());
        const required = ['nomina', 'nombre'];
        required.forEach(key => { if (!headers.includes(key)) throw new Error(`Falta la columna ${key}.`); });
        const invalid = [];
        records.forEach((values, index) => {
          const raw = Object.fromEntries(headers.map((header, i) => [header, values[i] || '']));
          if (!raw.nomina || !raw.nombre) {
            invalid.push(`Fila ${index + 2}: falta nómina o nombre.`);
            return;
          }
          const record = {
            nomina: raw.nomina,
            nombre: raw.nombre,
            departamento: raw.departamento || '',
            puesto: raw.puesto || '',
            rol: (raw.rol || 'COLABORADOR').toUpperCase(),
            pin: raw.pin || ''
          };
          try {
            PERMISSIONS.forEach(([field]) => { record[field] = parseBoolean(raw[field] || '', field); });
            csvRows.push(record);
          } catch (error) {
            invalid.push(`Fila ${index + 2}: ${error.message}.`);
          }
        });
        renderPreview(preview, csvRows, invalid);
        button.disabled = !csvRows.length || invalid.length > 0;
        if (invalid.length) notify(`${invalid.length} fila(s) inválida(s); corrige el CSV antes de importar.`, true);
      } catch (error) {
        preview.append(make('p', error.message, 'access-error'));
      }
    };
    reader.onerror = () => {
      preview.append(make('p', 'No se pudo leer el archivo CSV.', 'access-error'));
    };
    reader.readAsText(file, 'UTF-8');
  }

  function renderPreview(root, rows, errors) {
    root.replaceChildren(make('p', `${rows.length} fila(s) detectada(s).`));
    if (errors.length) errors.forEach(error => root.append(make('p', error, 'access-error')));
    if (!rows.length) return;
    const table = make('table');
    const head = make('tr');
    ['Nómina', 'Nombre', 'Departamento', 'Rol', 'Acceso', 'Avisos', 'Eventos', 'Comedor', 'Mtto.', 'Compras'].forEach(label => head.append(make('th', label)));
    table.append(head);
    rows.slice(0, 20).forEach(record => {
      const row = make('tr');
      [record.nomina, record.nombre, record.departamento, record.rol,
        ...PERMISSIONS.map(([field]) => record[field] ? 'Sí' : 'No')].forEach(value => row.append(make('td', value)));
      table.append(row);
    });
    root.append(table);
  }

  async function importCsv(event) {
    const button = event.currentTarget;
    if (!csvRows.length) return;
    button.disabled = true;
    try {
      const { error } = await getClient().from(TABLE).upsert(csvRows, { onConflict: 'nomina' });
      if (error) throw error;
      const byNomina = new Map(users.map(user => [String(user.nomina), user]));
      csvRows.forEach(user => byNomina.set(String(user.nomina), { ...byNomina.get(String(user.nomina)), ...user }));
      users = [...byNomina.values()];
      renderTable();
      notify(`${csvRows.length} usuario(s) importado(s) o actualizado(s).`);
    } catch (error) {
      notify(`No se pudo importar el CSV: ${error.message}`, true);
    } finally {
      button.disabled = false;
    }
  }

  function downloadTemplate() {
    const headers = FIELDS.join(',');
    const example = [
      '1501', '"Ejemplo Colaborador"', '"Máquina MP-1"', '"Operador"', 'COLABORADOR', '1501',
      'true', 'false', 'false', 'true', 'false', 'false'
    ].join(',');
    const blob = new Blob([`\uFEFF${headers}\r\n${example}\r\n`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = make('a');
    link.href = url;
    link.download = 'plantilla_usuarios_pcmnexo.csv';
    link.click();
    URL.revokeObjectURL(url);
    notify('Plantilla CSV descargada.');
  }

  function refreshButton() {
    let button = document.getElementById('btn-control-accesos');
    if (!canManage()) {
      button?.remove();
      return;
    }
    addStyles();
    if (!button) {
      button = make('button', '🔐 Control de Accesos');
      button.id = 'btn-control-accesos';
      button.type = 'button';
      button.addEventListener('click', () => {
        if (canManage() && !document.getElementById('access-control-modal')) createModal();
      });
      document.body.append(button);
    }
  }

  document.addEventListener('DOMContentLoaded', refreshButton, { once: true });
  window.PCMAccessControl = { checkLoginAccess, refreshButton, parseCsv };
  if (document.readyState !== 'loading') refreshButton();
})();
