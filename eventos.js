(function () {
  'use strict';

  const moduleScript = document.currentScript;
  const SUPABASE_URL = 'https://clhvcrztaxdopyelkmfl.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNsaHZjcnp0YXhkb3B5ZWxrbWZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzODg2NjAsImV4cCI6MjExMTk2NDY2MH0.8EpRN4DQurpcZwx7oc8oXUj_7PzWZHiy_sSs3u7RFXM';
  const EVENT_ID = 'evento_principal';
  const ROOT_ID = 'eventos-corporativos-container';
  const EMPTY_EVENT = {
    id: EVENT_ID,
    subtitulo: '',
    titulo: '',
    fecha_evento: '',
    fecha_texto: '',
    ubicacion: '',
    descripcion: '',
    imagen_url: '',
    activo: false
  };

  let supabaseClient;
  let evento = { ...EMPTY_EVENT };
  let countdownTimer;
  let ultimaSesion = '';

  function getSupabase() {
    if (window.pcmSb) return window.pcmSb;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('El cliente de Supabase no está disponible.');
    }
    supabaseClient = supabaseClient || window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    return supabaseClient;
  }

  function getSession() {
    if (typeof appState !== 'undefined' && appState) return appState.session || null;
    if (window.appState) return window.appState.session || null;
    if (window.usuarioActual || window.currentUser || window.sesionUsuario) {
      return window.usuarioActual || window.currentUser || window.sesionUsuario;
    }
    for (const key of ['PCM_ACTIVE_SESSION_V1', 'PCM_SESSION', 'PCM_USUARIO_ACTUAL']) {
      try {
        const raw = localStorage.getItem(key) || sessionStorage.getItem(key);
        if (raw) return JSON.parse(raw);
      } catch (error) {
        console.warn('No se pudo leer la sesión para Eventos Corporativos.', error);
      }
    }
    return null;
  }

  function canManageEvents() {
    const session = getSession();
    if (!session) return false;
    const nomina = String(session.nomina || session.id || '').replace(/\D/g, '');
    const role = [
      session.rol,
      session.rolLabel,
      session.puesto,
      session.departamento,
      session.depto
    ].filter(Boolean).join(' ').toUpperCase();
    return nomina === '12333' ||
      /\bADMIN(?:ISTRADOR)?\b/.test(role) ||
      /\bRRHH\b|\bRH\b|RECURSOS\s+HUMANOS/.test(role);
  }

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function addStyles() {
    if (document.getElementById('eventos-corporativos-styles')) return;
    const style = document.createElement('style');
    style.id = 'eventos-corporativos-styles';
    style.textContent = `
      #eventos-corporativos-container { display: grid; gap: 12px; }
      #eventos-admin-actions { display: flex; justify-content: flex-end; }
      .evento-banner { display:grid; grid-template-columns:minmax(0,1.3fr) minmax(260px,1fr); gap:24px; padding:24px; border-radius:18px; color:var(--on-surface,#fff); background:linear-gradient(135deg,#7f1d1d,#14532d); box-shadow:0 8px 25px rgba(0,0,0,.18); }
      .evento-banner h2 { margin:8px 0; font-size:clamp(1.4rem,3vw,2rem); }
      .evento-banner p { margin:6px 0; white-space:pre-line; }
      .evento-countdown { display:grid; grid-template-columns:repeat(4,minmax(52px,1fr)); gap:8px; margin:8px 0; }
      .evento-countdown .cd-box { min-width:0; }
      .evento-admin-modal,.evento-invitacion-modal { position:fixed; inset:0; z-index:2147483646; display:flex; align-items:center; justify-content:center; overflow-y:auto; padding:16px; background:rgba(15,23,42,.78); }
      .evento-admin-dialog,.evento-invitacion-dialog { width:min(720px,100%); max-height:calc(100vh - 32px); overflow-y:auto; padding:20px; border-radius:16px; background:var(--surface,#fff); color:var(--on-surface,#111827); box-shadow:0 24px 70px rgba(0,0,0,.4); }
      .evento-dialog-header,.evento-dialog-actions { display:flex; align-items:center; justify-content:space-between; gap:12px; }
      .evento-dialog-header { margin-bottom:16px; }
      .evento-dialog-header h2 { margin:0; font-size:1.25rem; }
      .evento-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
      .evento-form-grid label { display:grid; gap:5px; font-weight:700; }
      .evento-form-grid input:not([type="checkbox"]),.evento-form-grid textarea { width:100%; min-height:42px; box-sizing:border-box; padding:9px 10px; border:1px solid #94a3b8; border-radius:8px; font:inherit; }
      .evento-form-grid textarea { min-height:90px; resize:vertical; }
      .evento-form-wide { grid-column:1/-1; }
      .evento-switch { display:flex!important; grid-template-columns:auto 1fr; align-items:center; }
      .evento-preview { display:block; max-width:100%; max-height:220px; margin-top:8px; object-fit:contain; border-radius:8px; }
      .evento-status { min-height:1.4em; margin:12px 0 0; }
      .evento-error { color:#b91c1c; }
      .evento-success { color:#15803d; }
      .evento-invitacion-dialog img { display:block; max-width:100%; max-height:75vh; margin:auto; object-fit:contain; }
      @media(max-width:700px) {
        .evento-banner { grid-template-columns:1fr; padding:18px; }
        .evento-admin-dialog,.evento-invitacion-dialog { padding:16px; }
        .evento-form-grid { grid-template-columns:1fr; }
        .evento-form-wide { grid-column:auto; }
        .evento-dialog-actions { align-items:stretch; flex-direction:column-reverse; }
        .evento-dialog-actions .btn { width:100%; }
      }`;
    document.head.appendChild(style);
  }

  function closeDialog(dialog) {
    if (dialog) dialog.remove();
    document.removeEventListener('keydown', onEscape);
  }

  function onEscape(event) {
    if (event.key === 'Escape') {
      document.querySelectorAll('.evento-admin-modal,.evento-invitacion-modal').forEach(closeDialog);
    }
  }

  function openInvitation() {
    const overlay = make('div', 'evento-invitacion-modal');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Invitación oficial del evento');
    overlay.addEventListener('click', event => {
      if (event.target === overlay) closeDialog(overlay);
    });
    const dialog = make('div', 'evento-invitacion-dialog');
    const header = make('div', 'evento-dialog-header');
    header.append(make('h2', '', 'Invitación Oficial'));
    const close = make('button', 'btn btn-sm', '✕ Cerrar');
    close.type = 'button';
    close.addEventListener('click', () => closeDialog(overlay));
    header.append(close);
    dialog.append(header);
    if (evento.imagen_url) {
      const image = make('img');
      image.src = evento.imagen_url;
      image.alt = `Invitación oficial: ${evento.titulo || 'Evento corporativo'}`;
      dialog.append(image);
    } else {
      dialog.append(make('p', '', 'No hay una imagen de invitación configurada.'));
    }
    overlay.append(dialog);
    document.body.append(overlay);
    document.addEventListener('keydown', onEscape);
  }

  function updateCountdown(target, fields) {
    const targetTime = fields.fecha_evento ? new Date(fields.fecha_evento).getTime() : NaN;
    const seconds = Number.isFinite(targetTime) ? Math.max(0, Math.floor((targetTime - Date.now()) / 1000)) : 0;
    const values = [
      Math.floor(seconds / 86400),
      Math.floor(seconds % 86400 / 3600),
      Math.floor(seconds % 3600 / 60),
      seconds % 60
    ];
    target.querySelectorAll('[data-countdown]').forEach((item, index) => {
      item.textContent = String(values[index]).padStart(2, '0');
    });
  }

  function renderEvent() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;
    root.replaceChildren();
    const actions = make('div');
    actions.id = 'eventos-admin-actions';
    if (canManageEvents()) {
      const manage = make('button', 'btn btn-sm btn-primary', '⚙ Gestionar Evento');
      manage.type = 'button';
      manage.id = 'btnGestionarEvento';
      manage.addEventListener('click', openManager);
      actions.append(manage);
    }
    root.append(actions);

    if (!evento.activo) return;
    const banner = make('article', 'navidad-banner evento-banner');
    const details = make('div');
    details.append(make('span', 'badge badge-amber', evento.subtitulo || 'EVENTO CORPORATIVO'));
    details.append(make('h2', 'section-title', evento.titulo || 'Evento Corporativo'));
    const date = make('p');
    date.append(make('strong', '', 'Fecha: '), document.createTextNode(evento.fecha_texto || 'Por confirmar'));
    details.append(date);
    const location = make('p');
    location.append(make('strong', '', 'Ubicación: '), document.createTextNode(evento.ubicacion || 'Por confirmar'));
    details.append(location, make('p', '', evento.descripcion || ''));

    const countdown = make('div');
    countdown.className = 'evento-countdown';
    [['Días', 0], ['Hrs', 1], ['Min', 2], ['Seg', 3]].forEach(([label, index]) => {
      const box = make('div', 'cd-box');
      box.append(make('div', 'cd-num', '00'));
      box.firstElementChild.dataset.countdown = String(index);
      box.append(make('span', 'data-label', label));
      countdown.append(box);
    });
    const countdownColumn = make('div');
    countdownColumn.append(make('span', 'data-label', 'Cuenta Regresiva en Vivo'), countdown);
    const invite = make('button', 'btn btn-amber', 'Ver Invitación Oficial');
    invite.type = 'button';
    invite.addEventListener('click', openInvitation);
    countdownColumn.append(invite);
    banner.append(details, countdownColumn);
    root.append(banner);
    updateCountdown(banner, evento);
    clearInterval(countdownTimer);
    countdownTimer = setInterval(() => updateCountdown(banner, evento), 1000);
  }

  function toLocalDateTime(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 16);
  }

  function openManager() {
    if (!canManageEvents()) return;
    const overlay = make('div', 'evento-admin-modal');
    overlay.id = 'event-manager-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'event-manager-title');
    overlay.addEventListener('click', event => {
      if (event.target === overlay) closeDialog(overlay);
    });
    const dialog = make('div', 'evento-admin-dialog');
    const header = make('div', 'evento-dialog-header');
    header.append(make('h2', '', 'Gestionar Evento Corporativo'));
    const close = make('button', 'btn btn-sm', '✕ Cerrar');
    close.type = 'button';
    close.addEventListener('click', () => closeDialog(overlay));
    header.firstElementChild.id = 'event-manager-title';
    header.append(close);
    const form = make('form');
    form.id = 'event-manager-form';
    const grid = make('div', 'evento-form-grid');
    const fields = [
      ['titulo', 'Título', 'text'],
      ['subtitulo', 'Subtítulo', 'text'],
      ['fecha_evento', 'Fecha/Hora exacta', 'datetime-local'],
      ['fecha_texto', 'Texto de fecha visible', 'text'],
      ['ubicacion', 'Ubicación', 'text'],
      ['descripcion', 'Descripción', 'textarea']
    ];
    fields.forEach(([name, label, type]) => {
      const wrapper = make('label', name === 'descripcion' ? 'evento-form-wide' : '');
      wrapper.append(document.createTextNode(label));
      const input = type === 'textarea' ? make('textarea') : make('input');
      if (type !== 'textarea') input.type = type;
      input.name = name;
      input.id = `evento-${name}`;
      input.value = name === 'fecha_evento' ? toLocalDateTime(evento[name]) : evento[name] || '';
      if (name === 'titulo' || name === 'fecha_evento') input.required = true;
      wrapper.append(input);
      grid.append(wrapper);
    });
    const activeLabel = make('label', 'evento-switch evento-form-wide');
    const active = make('input');
    active.type = 'checkbox';
    active.name = 'activo';
    active.id = 'evento-activo';
    active.checked = Boolean(evento.activo);
    activeLabel.append(active, document.createTextNode('Activo (desmarca para ocultar el evento)'));
    grid.append(activeLabel);

    const imageLabel = make('label', 'evento-form-wide');
    imageLabel.append(document.createTextNode('Imagen de invitación'));
    const file = make('input');
    file.type = 'file';
    file.name = 'imagen';
    file.id = 'evento-imagen';
    file.accept = 'image/*';
    imageLabel.append(file);
    const preview = make('img', 'evento-preview');
    preview.id = 'evento-imagen-preview';
    preview.alt = 'Vista previa de la invitación';
    preview.hidden = !evento.imagen_url;
    if (evento.imagen_url) preview.src = evento.imagen_url;
    imageLabel.append(preview);
    grid.append(imageLabel);

    const status = make('p', 'evento-status');
    status.id = 'event-manager-status';
    const actions = make('div', 'evento-dialog-actions');
    const cancel = make('button', 'btn', 'Cancelar');
    cancel.type = 'button';
    cancel.addEventListener('click', () => closeDialog(overlay));
    const save = make('button', 'btn btn-primary', 'Guardar cambios');
    save.type = 'submit';
    save.id = 'event-manager-save';
    actions.append(cancel, save);
    form.append(grid, status, actions);
    dialog.append(header, form);
    overlay.append(dialog);
    document.body.append(overlay);
    document.addEventListener('keydown', onEscape);

    file.addEventListener('change', () => {
      const selected = file.files && file.files[0];
      if (!selected) {
        preview.hidden = !evento.imagen_url;
        preview.src = evento.imagen_url || '';
        return;
      }
      if (!selected.type.startsWith('image/')) {
        file.value = '';
        setStatus(status, 'Selecciona un archivo de imagen válido.', true);
        return;
      }
      preview.src = URL.createObjectURL(selected);
      preview.hidden = false;
    });

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!canManageEvents()) {
        setStatus(status, 'Tu sesión no tiene permiso para gestionar eventos.', true);
        return;
      }
      save.disabled = true;
      setStatus(status, 'Guardando cambios…');
      try {
        const client = getSupabase();
        let imageUrl = evento.imagen_url || null;
        const selected = file.files && file.files[0];
        if (selected) {
          const safeName = selected.name.replace(/[^a-zA-Z0-9._-]/g, '-');
          const path = `eventos/${Date.now()}-${safeName}`;
          const { error: uploadError } = await client.storage.from('anuncios-media').upload(path, selected, {
            upsert: true,
            contentType: selected.type
          });
          if (uploadError) throw uploadError;
          const { data } = client.storage.from('anuncios-media').getPublicUrl(path);
          if (!data || !data.publicUrl) throw new Error('No se pudo obtener la URL pública de la imagen.');
          imageUrl = data.publicUrl;
        }
        const formData = new FormData(form);
        const updated = {
          id: EVENT_ID,
          titulo: String(formData.get('titulo') || '').trim(),
          subtitulo: String(formData.get('subtitulo') || '').trim(),
          fecha_evento: new Date(String(formData.get('fecha_evento'))).toISOString(),
          fecha_texto: String(formData.get('fecha_texto') || '').trim(),
          ubicacion: String(formData.get('ubicacion') || '').trim(),
          descripcion: String(formData.get('descripcion') || '').trim(),
          activo: active.checked,
          imagen_url: imageUrl
        };
        const { error } = await client.from('eventos_corporativos').upsert(updated, { onConflict: 'id' });
        if (error) throw error;
        evento = updated;
        renderEvent();
        setStatus(status, 'Evento guardado correctamente.', false, true);
      } catch (error) {
        console.error('No se pudo guardar el evento corporativo.', error);
        setStatus(status, `No se pudo guardar el evento: ${error.message || error}`, true);
      } finally {
        save.disabled = false;
      }
    });
  }

  function setStatus(element, message, isError, isSuccess) {
    element.textContent = message;
    element.classList.toggle('evento-error', Boolean(isError));
    element.classList.toggle('evento-success', Boolean(isSuccess));
  }

  async function loadEvent() {
    try {
      const { data, error } = await getSupabase()
        .from('eventos_corporativos')
        .select('*')
        .eq('id', EVENT_ID)
        .maybeSingle();
      if (error) throw error;
      evento = data ? { ...EMPTY_EVENT, ...data, activo: data.activo === true } : { ...EMPTY_EVENT };
      renderEvent();
    } catch (error) {
      evento = { ...EMPTY_EVENT };
      renderEvent();
      console.error('No se pudo cargar el evento corporativo.', error);
    }
  }

  function refreshSessionControls() {
    const session = getSession();
    const signature = session ? JSON.stringify(session) : '';
    if (signature === ultimaSesion) return;
    ultimaSesion = signature;
    renderEvent();
  }

  function init() {
    addStyles();
    if (!document.getElementById(ROOT_ID)) {
      const root = document.createElement('div');
      root.id = ROOT_ID;
      if (moduleScript && moduleScript.parentElement) {
        moduleScript.replaceWith(root);
      } else {
        document.getElementById('view-pizarron')?.prepend(root);
      }
    }
    loadEvent();
    refreshSessionControls();
    setInterval(refreshSessionControls, 500);
    window.addEventListener('storage', refreshSessionControls);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
