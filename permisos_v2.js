(function () {
  const MODULOS = [
    { id: 'operaciones', label: 'Operaciones' },
    { id: 'compras', label: 'Compras' },
    { id: 'almacen', label: 'Almacén' },
    { id: 'fhs', label: 'FHS' },
    { id: 'comedor', label: 'Comedor' },
    { id: 'avisos', label: 'Avisos' }
  ];
  const ADMIN = '12333';
  const ACCESS_KEY = 'PCM_USER_ACCESS_V1';
  const DEVICE_KEY = 'PCM_DEVICE_UID_V1';

  const getAccessMap = () => { try { return JSON.parse(localStorage.getItem(ACCESS_KEY) || '{}'); } catch { return {}; } };
  const setAccessMap = (m) => localStorage.setItem(ACCESS_KEY, JSON.stringify(m));

  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = 'DEV-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  }

  function esCelular() {
    return /Android|iPhone|iPod|Windows Phone|Mobile/i.test(navigator.userAgent) && !/iPad|Tablet/i.test(navigator.userAgent);
  }

  const leer = () => {
    const base = [
      { nomina: '1024', pin: '1024', nombre: 'Colaborador Demo', rol: 'COLAB', depto: 'Operaciones' },
      { nomina: '1025', pin: '1025', nombre: 'Ing. Luis Garza', rol: 'COLAB', depto: 'Proyectos Eléctricos' },
      { nomina: '1026', pin: '1026', nombre: 'Ing. Sofía Ríos', rol: 'COLAB', depto: 'Mantenimiento' },
      { nomina: '2001', pin: '2001', nombre: 'Cocina ANNA', rol: 'COCINA', depto: 'Comedor ANNA' },
      { nomina: '3001', pin: '3001', nombre: 'Comprador Pruebas 1', rol: 'COMPRAS', depto: 'Compras y Almacén' },
      { nomina: '3002', pin: '3002', nombre: 'Comprador Pruebas 2', rol: 'COMPRAS', depto: 'Compras y Almacén' },
      { nomina: '4001', pin: '4001', nombre: 'Gerente de Proyectos', rol: 'GERENTE', depto: 'Operaciones' },
      { nomina: '4002', pin: '4002', nombre: 'Gerente Mantenimiento', rol: 'GERENTE', depto: 'Mantenimiento' },
      { nomina: '5000', pin: '5000', nombre: 'Monitor TV 50"', rol: 'TV', depto: 'Pantalla Planta' },
      { nomina: '12333', pin: '1233', nombre: 'Admin Maestro', rol: 'ADMIN', depto: 'Control Maestro Planta' }
    ];
    const locales = typeof getPadron === 'function' ? getPadron() : JSON.parse(localStorage.getItem('PCM_PADRON_USUARIOS_V1') || '[]');
    const nube = (typeof appState !== 'undefined' && Array.isArray(appState.padronUsuarios)) ? appState.padronUsuarios : [];
    const mapa = new Map();
    [...base, ...nube, ...locales].forEach(u => { if (u && u.nomina) mapa.set(String(u.nomina), u); });
    return Array.from(mapa.values());
  };

  const guardar = (l) => (typeof savePadron === 'function' ? savePadron(l) : localStorage.setItem('PCM_PADRON_USUARIOS_V1', JSON.stringify(l)));

  function initUI() {
    const st = document.createElement('style');
    st.textContent = 'body:has(.modal-overlay.open) #pcm-link-avisos-top, body:has(.modal-overlay[style*="display: flex"]) #pcm-link-avisos-top, body:has(.modal-overlay[style*="display:flex"]) #pcm-link-avisos-top { display: none !important; } #pcm-link-avisos-top { z-index: 40 !important; }';
    document.head.appendChild(st);
    const modal = document.getElementById('modalPadronUsuarios');
    if (!modal || modal.dataset.ok === '1') return;
    modal.dataset.ok = '1';

    const btnSave = modal.querySelector('button[onclick*="guardarUsuarioPadron"]');
    const box = btnSave?.parentElement;
    if (box) {
      const topBar = document.createElement('div');
      topBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;';
      topBar.innerHTML = `
        <button type="button" id="pAltaInd" class="btn btn-sm btn-primary">+ Alta Individual</button>
        <button type="button" id="pAltaCsv" class="btn btn-sm" style="background:#059669;color:#fff;border:none;">📂 Alta Múltiple (CSV)</button>
        <button type="button" id="pPlantCsv" class="btn btn-sm">⬇ Plantilla CSV</button>
        <input type="file" id="pFileCsv" accept=".csv" style="display:none;">
      `;
      box.parentElement.insertBefore(topBar, box);

      const privBox = document.createElement('div');
      privBox.style.cssText = 'margin-top:8px;padding:6px 8px;background:rgba(15,23,42,0.5);border:1px solid var(--outline);border-radius:6px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
      privBox.innerHTML = `<span style="font-size:0.75rem;color:#93c5fd;font-weight:700;">Privilegios:</span>` +
        MODULOS.map(m => `<label style="font-size:0.78rem;display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" class="pcm-priv" value="${m.id}" checked>${m.label}</label>`).join('');
      box.parentElement.appendChild(privBox);

      document.getElementById('pAltaInd').onclick = () => {
        ['padNomina', 'padNombre', 'padDepto', 'padPin'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
        document.querySelectorAll('.pcm-priv').forEach(c => c.checked = (c.value === 'operaciones'));
        document.getElementById('padNomina')?.focus();
      };
      document.getElementById('pPlantCsv').onclick = () => {
        const b = new Blob(['\uFEFFnomina,nombre,departamento,rol,pin,privilegios\n1501,Juan Perez,Operaciones,COLABORADOR,1501,operaciones|almacen\n'], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Plantilla_Usuarios_PCMNEXO.csv'; a.click();
      };
      const fIn = document.getElementById('pFileCsv');
      document.getElementById('pAltaCsv').onclick = () => fIn.click();
      fIn.onchange = async (ev) => {
        const file = ev.target.files?.[0]; if (!file) return;
        const rows = (await file.text()).split(/\r?\n/).map(r => r.trim()).filter(Boolean);
        const sep = rows[0]?.includes(';') ? ';' : ',';
        const list = leer(); const map = getAccessMap(); let count = 0;
        for (let i = 1; i < rows.length; i++) {
          const [nom, nombre, depto, rol, pin, privs] = rows[i].split(sep).map(s => s.replace(/^"|"$/g, '').trim());
          if (!nom || !nombre) continue;
          const pArr = privs ? privs.split('|').map(x => x.trim().toLowerCase()) : ['operaciones'];
          const obj = { nomina: String(nom), nombre, depto: depto || 'Planta Guadalupe', rol: (rol || 'COLABORADOR').toUpperCase(), pin: /^\d{4}$/.test(pin || '') ? pin : String(nom).slice(-4).padStart(4, '0'), privilegios: pArr, activo: false };
          map[String(nom)] = { activo: false, privilegios: pArr, movilId: null };
          const idx = list.findIndex(u => String(u.nomina) === String(nom));
          if (idx >= 0) list[idx] = obj; else list.push(obj);
          count++;
        }
        setAccessMap(map); guardar(list); window.renderPadronTable(); fIn.value = '';
        alert(`✅ ${count} usuarios cargados en INACTIVO (☐). Marca su checkbox para activarlos.`);
      };
    }

    const tr = modal.querySelector('thead tr');
    if (tr && !tr.dataset.ok) {
      tr.dataset.ok = '1';
      tr.innerHTML = `<th style="text-align:center;">Activo</th><th>Nómina</th><th>Nombre</th><th>Depto</th><th>Rol</th><th>Privilegios</th><th>Móvil Vinculado</th><th>PIN</th><th style="text-align:right;">Acción</th>`;
    }
  }
  window.renderPadronTable = function () {
    initUI();
    const tbody = document.getElementById('padronTableBody'); if (!tbody) return;
    const q = (document.getElementById('padronSearchInput')?.value || '').toLowerCase();
    const list = leer();
    const map = getAccessMap();

    let activosCount = 0;
    const rowsHtml = list.filter(u => !q || `${u.nomina} ${u.nombre} ${u.depto} ${u.rol}`.toLowerCase().includes(q)).map(u => {
      const nom = String(u.nomina);
      const esAdmin = nom === ADMIN;
      const info = map[nom];
      const esBaja = info?.bajaDefinitiva === true || u.bajaDefinitiva === true;
      const act = (esAdmin) ? true : (!esBaja && (info ? info.activo === true : (u.activo !== false)));
      if (act) activosCount++;
      const privs = (info?.privilegios || u.privilegios || ['operaciones']).join(', ');
      const mov = info?.movilId;
      const movCell = mov
        ? `<div style="display:flex;align-items:center;gap:4px;"><span style="font-size:0.7rem;color:#38bdf8;font-weight:700;">📱 ${mov.slice(0, 9)}</span><button type="button" class="btn btn-sm" style="padding:2px 6px;font-size:0.7rem;background:#dc2626;color:#fff;border:none;" onclick="window.liberarMovil('${nom}')" title="Desvincular teléfono">🔓 Liberar</button></div>`
        : `<div style="display:flex;align-items:center;gap:4px;"><span style="font-size:0.7rem;color:#94a3b8;">Sin móvil</span><button type="button" class="btn btn-sm" style="padding:2px 6px;font-size:0.68rem;background:#334155;color:#cbd5e1;border:1px solid #475569;" onclick="window.liberarMovil('${nom}')" title="Forzar liberación de móvil">🔓</button></div>`;

      return `<tr style="${act ? '' : 'opacity:0.75;background:rgba(239,68,68,0.08);'}">
        <td style="text-align:center;">
          <input type="checkbox" ${act ? 'checked' : ''} ${(esAdmin || esBaja) ? 'disabled title="Usuario en Baja Definitiva"' : ''} onchange="window.toggleActivo('${nom}', this.checked)" style="width:17px;height:17px;cursor:pointer;accent-color:#10b981;">
          <div style="font-size:0.65rem;font-weight:700;color:${act ? '#34d399' : '#f87171'};">${esBaja ? 'BAJA' : (act ? 'ACTIVO' : 'INACTIVO')}</div>
        </td>
        <td class="mono-val"><b>#${nom}</b></td>
        <td>${u.nombre || ''}</td>
        <td>${u.depto || ''}</td>
        <td><span class="badge badge-neutral">${u.rol || 'COLABORADOR'}</span></td>
        <td style="font-size:0.75rem;">${privs}</td>
        <td>${movCell}</td>
        <td class="mono-val">${u.pin || '****'}</td>
        <td style="text-align:right;">${esAdmin || esBaja
          ? '<span style="font-size:0.7rem;color:#94a3b8;">' + (esAdmin ? 'Protegido' : '🔒 Baja registrada') + '</span>'
          : `<button type="button" class="btn btn-sm btn-amber" onclick="cargarUsuarioAFormulario('${nom}')">Editar</button> <button type="button" class="btn btn-sm" style="background:#991b1b;color:#fff;border:none;" onclick="window.registrarBajaDefinitiva('${nom}')">🚫 Baja</button>`}</td>
      </tr>`;
    }).join('');

    const badge = document.getElementById('padronTotalBadge');
    if (badge) badge.textContent = `${list.length} usuarios (${activosCount} activos) • ☁️ Sync`;
    tbody.innerHTML = rowsHtml;
  };
  const _origRenderPadronTable = window.renderPadronTable;
  window.renderPadronTable = function(forzar) {
    if (!forzar && Date.now() < (window._pcmUltimaEscritura || 0)) return;
    if (typeof _origRenderPadronTable === 'function') _origRenderPadronTable();
  };

    window.registrarBajaDefinitiva = async function (nom) {
    const key = String(nom);
    if (key === ADMIN) return;
    if (!confirm(`⚠️ ¿Confirmas registrar la BAJA / RENUNCIA definitiva de la nómina #${key}?\n\nEsta acción deshabilitará su checkbox permanentemente, desvinculará su celular y bloqueará su acceso de por vida.`)) return;

    const map = getAccessMap();
    const list = leer();
    const u = list.find(x => String(x.nomina) === key);
    const pinInutil = 'X' + Math.floor(100 + Math.random() * 899);

    map[key] = {
      ...(map[key] || {}),
      activo: false,
      bajaDefinitiva: true,
      movilId: null,
      fechaBaja: new Date().toISOString()
    };
    setAccessMap(map);

    if (u) {
      u.activo = false;
      u.bajaDefinitiva = true;
      u.pin = pinInutil;
      guardar(list);
    }
    if (typeof registrarAuditoria === 'function') {
      registrarAuditoria('BAJA_DEFINITIVA', `Renuncia/Baja permanente nómina #${key} (${u?.nombre || ''})`, 'ACTIVO', 'BAJA_DEFINITIVA');
    }
    window.renderPadronTable();
    alert(`🔒 Baja definitiva registrada para #${key}. Su checkbox quedó bloqueado y su historial conservado.`);
  };

  window.toggleActivo = async function (nom, val, el) {
    window._pcmUltimaEscritura = Date.now() + 6000;
    const key = String(nom);
    const map = getAccessMap();
    const list = leer();
    const u = list.find(x => String(x.nomina) === key);
    const nuevoEstado = Boolean(val);
    map[key] = { ...(map[key] || {}), activo: nuevoEstado, privilegios: map[key]?.privilegios || u?.privilegios || ['operaciones'] };
    setAccessMap(map);
    if (u) { u.activo = nuevoEstado; guardar(list); }

    // Actualizar solo la etiqueta de texto junto al checkbox sin destruir el input
    const lbl = document.activeElement && document.activeElement.closest('label');
    if (lbl) {
      const sp = lbl.querySelector('span');
      if (sp) {
        sp.textContent = nuevoEstado ? 'ACTIVO' : 'INACTIVO';
        sp.style.color = nuevoEstado ? '#4ade80' : '#f87171';
      }
    }

    const sb = window.pcmsb || window.supabaseClient || (typeof pcmsb !== "undefined" ? pcmsb : null);
    if (sb) {
      window._pcmUltimaEscritura = Date.now() + 6000;
      const fila = {
        nomina: key,
        nombre: u?.nombre || 'Colaborador',
        puesto: u?.puesto || 'Operativo',
        departamento: u?.depto || u?.departamento || 'Operaciones',
        pin: String(u?.pin || '0000'),
        rol: key === '12333' ? 'ADMIN' : (u?.rol || 'COLAB'),
        activo: key === '12333' ? true : nuevoEstado,
        baja_definitiva: Boolean(map[key]?.bajaDefinitiva || u?.bajaDefinitiva),
        privilegios: map[key]?.privilegios || u?.privilegios || ['operaciones'],
        updated_at: new Date().toISOString()
      };
      const { error } = await sb.from('padron_usuarios').upsert(fila, { onConflict: 'nomina' });
      const bdg = document.getElementById('padronTotalBadge');
      if (bdg) {
        const actN = list.filter(x => x.nomina === '12333' || map[String(x.nomina)]?.activo === true).length;
        bdg.textContent = error ? `⚠️ Error: ${error.message}` : `${list.length} usuarios (${actN} activos) • ☁️ Sync`;
      }
    }
  };

  window.liberarMovil = async function (nom) {
    const key = String(nom);
    const map = getAccessMap();
    if (map[key]) { map[key].movilId = null; setAccessMap(map); }
    window.renderPadronTable();
    alert(`🔓 Teléfono desvinculado para la nómina #${key}. Ya puede registrar un celular nuevo.`);
  };

  const origCargar = window.cargarUsuarioAFormulario;
  window.cargarUsuarioAFormulario = function (nom) {
    if (typeof origCargar === 'function') origCargar(nom);
    const key = String(nom);
    const info = getAccessMap()[key];
    const u = leer().find(x => String(x.nomina) === key);
    const privs = info?.privilegios || u?.privilegios || ['operaciones'];
    document.querySelectorAll('.pcm-priv').forEach(c => c.checked = privs.includes(c.value));
  };

  window.guardarUsuarioPadron = function () {
    const nom = (document.getElementById('padNomina')?.value || '').trim();
    const nombre = (document.getElementById('padNombre')?.value || '').trim();
    const depto = (document.getElementById('padDepto')?.value || 'Planta Guadalupe').trim();
    const pin = (document.getElementById('padPin')?.value || '').trim();
    const rol = document.getElementById('padRol')?.value || 'COLABORADOR';
    const privs = Array.from(document.querySelectorAll('.pcm-priv:checked')).map(c => c.value);
    if (!nom || !nombre || !/^\d{4}$/.test(pin)) return alert('Completa Nómina, Nombre y PIN de 4 dígitos.');

    const key = String(nom);
    const list = leer();
    const map = getAccessMap();
    const idx = list.findIndex(u => String(u.nomina) === key);
    const nuevo = idx < 0 && !map[key];
    const activoFinal = key === ADMIN ? true : (nuevo ? false : (map[key] ? map[key].activo === true : list[idx]?.activo !== false));
    const privFinal = privs.length ? privs : ['operaciones'];

    map[key] = { ...(map[key] || {}), activo: activoFinal, privilegios: privFinal };
    setAccessMap(map);

    const obj = { nomina: key, nombre, depto, pin, rol, privilegios: privFinal, activo: activoFinal };
    if (idx >= 0) list[idx] = obj; else list.push(obj);
    guardar(list);
    window.renderPadronTable();
    if (nuevo) alert(`✅ Usuario #${key} dado de alta como INACTIVO (☐). Marca su checkbox en la tabla para darle acceso.`);
  };

  // Auto-cierre por inactividad (5 min) en PC/Tablet compartida
  function iniciarAutoCierrePcCompartida() {
    if (esCelular()) return;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const ses = localStorage.getItem('PCM_ACTIVE_SESSION_V1');
        if (ses && !ses.includes(ADMIN)) {
          localStorage.removeItem('PCM_ACTIVE_SESSION_V1');
          alert('⏱ Sesión cerrada automáticamente por 5 minutos de inactividad (Modo PC Compartida).');
          location.reload();
        }
      }, 5 * 60 * 1000);
    };
    ['click', 'keydown', 'mousemove', 'touchstart'].forEach(ev => window.addEventListener(ev, reset, { passive: true }));
    reset();
  }

  window.addEventListener('DOMContentLoaded', () => {
  
    initUI();
    iniciarAutoCierrePcCompartida();

    const btn = document.querySelector('#portadaSplash button[type="submit"], #portadaSplash button[onclick*="Login"], #btnIniciarSesion');
    btn?.addEventListener('click', (e) => {
      const nom = (document.getElementById('loginNominaInput')?.value || '').trim();
      if (!nom || nom === ADMIN) return;

      const map = getAccessMap();
      const u = leer().find(x => String(x.nomina) === nom);
      const info = map[nom];
      const activo = info ? info.activo === true : (u ? u.activo !== false : true);

      // 1. Verificar Checkbox Maestro
      if ((info || u) && !activo) {
        e.preventDefault(); e.stopImmediatePropagation();
        alert(`⛔ Usuario #${nom} (${u?.nombre || nom}) INACTIVO. Marca su checkbox en el Padrón para habilitarlo.`);
        return;
      }

      // 2. Candado estricto 1 a 1 en Celulares (PC/Tablet compartida pasa libre con PIN)
      if (esCelular()) {
        const devId = getDeviceId();
        const propietarioCelular = Object.keys(map).find(k => k !== nom && map[k]?.movilId === devId);
        if (propietarioCelular) {
          e.preventDefault(); e.stopImmediatePropagation();
          alert(`⛔ Este celular ya está vinculado exclusivamente a la nómina #${propietarioCelular}. No se permite entrar con otra cuenta.`);
          return;
        }
        if (info?.movilId && info.movilId !== devId) {
          e.preventDefault(); e.stopImmediatePropagation();
          alert(`⛔ La nómina #${nom} ya está vinculada a otro teléfono celular. Pide al Administrador liberar el móvil.`);
          return;
        }
        map[nom] = { ...(info || { activo: true, privilegios: ['operaciones'] }), movilId: devId };
        setAccessMap(map);
      }
    }, true);
  });
})();

(function() {
  function toggleAvisosPorModal(ocultar) {
    document.querySelectorAll('a, button').forEach(el => {
      const txt = (el.textContent || '').trim();
      const href = el.getAttribute('href') || '';
      if (el.id === 'pcm-link-avisos-top' || href.includes('comunicados') || (txt.includes('Avisos') && el.offsetHeight > 0 && el.offsetHeight < 48)) {
        el.style.setProperty('z-index', '15', 'important');
        el.style.setProperty('visibility', ocultar ? 'hidden' : 'visible', 'important');
        el.style.setProperty('pointer-events', ocultar ? 'none' : 'auto', 'important');
      }
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    const origOpen = window.openModalPadron;
    if (typeof origOpen === 'function') {
      window.openModalPadron = function() {
        toggleAvisosPorModal(true);
        return origOpen.apply(this, arguments);
      };
    }
    const mod = document.getElementById('modalPadronUsuarios');
    if (mod) {
      mod.querySelectorAll('button[onclick*="close"], .close, [data-close]').forEach(btn => {
        btn.addEventListener('click', () => toggleAvisosPorModal(false));
      });
      mod.addEventListener('click', (e) => {
        if (e.target === mod) toggleAvisosPorModal(false);
      });
    }
  });
})();

(function() {
  const stPin = document.createElement('style');
  stPin.textContent = '#loginPinInput { -webkit-text-security: disc !important; }';
  document.head.appendChild(stPin);
  window.addEventListener('DOMContentLoaded', () => {
    const pinEl = document.getElementById('loginPinInput');
    if (pinEl) {
      pinEl.setAttribute('type', 'tel');
      pinEl.setAttribute('autocomplete', 'one-time-code');
      pinEl.setAttribute('inputmode', 'numeric');
    }
  });
})();

(function() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.unregister())).catch(() => {});
  }

  function actualizarRelojSync(ok) {
    let badge = document.getElementById('pcm-sync-clock');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'pcm-sync-clock';
      badge.style.cssText = 'position:fixed;bottom:8px;right:10px;z-index:9999;background:rgba(15,23,42,0.85);color:#38bdf8;font-size:11px;padding:3px 8px;border-radius:999px;border:1px solid rgba(56,189,248,0.3);pointer-events:none;font-family:monospace;';
      document.body.appendChild(badge);
    }
    const hora = new Date().toLocaleTimeString('es-MX', { hour12: false });
    badge.textContent = ok ? `🔄 Sync ${hora}` : `⚠️ Sin red ${hora}`;
  }

  async function refrescarReqsEnVivo() {
    try {
      if (typeof cargarRequisicionesProyecto === 'function') {
        await cargarRequisicionesProyecto();
        if (typeof renderTablaRequisiciones === 'function') renderTablaRequisiciones();
        if (typeof renderTvCompras === 'function') renderTvCompras();
        actualizarRelojSync(true);
      }
    } catch (e) {
      actualizarRelojSync(false);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refrescarReqsEnVivo();
    });
    setTimeout(refrescarReqsEnVivo, 1500);
    setInterval(refrescarReqsEnVivo, 8000);
  });
})();

// Garantizar que si pcmsb existe en scope global, window.pcmsb lo tome
setInterval(() => {
  if (!window.pcmsb && typeof pcmsb !== 'undefined') {
    window.pcmsb = pcmsb;
  }
}, 500);

(function() {
  let sincronizandoPadron = false;
  window._pcmUltimaEscritura = 0;

  function obtenerBaseCompleta() {
    let local = [];
    try { local = JSON.parse(localStorage.getItem('PCM_PADRON_USUARIOS_V1') || '[]'); } catch (e) {}
    if (typeof getPadron === 'function') {
      const maestro = getPadron();
      if (Array.isArray(maestro) && maestro.length > local.length) {
        return maestro;
      }
    }
    return local;
  }

  function leerAccessLocal() {
    try { return JSON.parse(localStorage.getItem('PCM_USER_ACCESS_V1') || '{}'); } catch (e) { return {}; }
  }

  async function subirPadronASupabase() {
    const sb = window.pcmsb || window.supabaseClient || (typeof pcmsb !== "undefined" ? pcmsb : null);
    if (!sb || sincronizandoPadron || (!forzar && Date.now() < window._pcmUltimaEscritura)) return;
    const lista = obtenerBaseCompleta();
    const map = leerAccessLocal();
    if (!lista.length) return;

    const filas = lista.map(u => {
      const nom = String(u.nomina || '').trim();
      const acc = map[nom] || {};
      const esAdmin = nom === '12333';
      return {
        nomina: nom,
        nombre: u.nombre || 'Colaborador',
        puesto: u.puesto || 'Operativo',
        departamento: u.departamento || 'Operaciones',
        pin: String(u.pin || '0000'),
        rol: esAdmin ? 'ADMIN' : (u.rol || 'OPERATIVO'),
        activo: esAdmin ? true : Boolean(acc.activo === true),
        baja_definitiva: esAdmin ? false : Boolean(acc.bajaDefinitiva || u.bajaDefinitiva),
        fecha_baja: acc.fechaBaja || u.fechaBaja || null,
        privilegios: Array.isArray(acc.privilegios) ? acc.privilegios : (Array.isArray(u.privilegios) ? u.privilegios : []),
        device_id: acc.movilId || acc.deviceId || u.movilId || u.deviceId || null,
        device_label: acc.deviceLabel || u.deviceLabel || null,
        updated_at: new Date().toISOString()
      };
    }).filter(r => r.nomina);

    if (filas.length) {
      const { error: errUp } = await sb.from('padron_usuarios').upsert(filas, { onConflict: 'nomina' });
      const bdg = document.getElementById('padronTotalBadge');
      if (bdg) bdg.textContent = errUp ? `⚠️ Error nube: ${errUp.message}` : `${filas.length} usuarios • ☁️ Nube OK`;
    }
  }

  window.descargarPadronDeSupabase = async function descargarPadronDeSupabase(forzar) {
    const sb = window.pcmsb || window.supabaseClient || (typeof pcmsb !== "undefined" ? pcmsb : null);
    if (!sb || sincronizandoPadron || (!forzar && Date.now() < window._pcmUltimaEscritura)) return;
    sincronizandoPadron = true;
    try {
      const { data, error } = await sb.from('padron_usuarios').select('*').order('nomina', { ascending: true });
      if (error || !Array.isArray(data)) return;

      const baseCompleta = obtenerBaseCompleta();
      if (data.length <= 1 && baseCompleta.length > 1) {
        sincronizandoPadron = false;
        await subirPadronASupabase();
        return;
      }

      const nuevaLista = [];
      const nuevoMap = leerAccessLocal();

      data.forEach(row => {
        const nom = String(row.nomina);
        const esAdmin = nom === '12333';
        const item = {
          nomina: nom,
          nombre: row.nombre,
          puesto: row.puesto || 'Operativo',
          departamento: row.departamento || 'Operaciones',
          pin: String(row.pin || '0000'),
          rol: esAdmin ? 'ADMIN' : (row.rol || 'OPERATIVO'),
          activo: esAdmin ? true : Boolean(row.activo),
          bajaDefinitiva: esAdmin ? false : Boolean(row.baja_definitiva),
          fechaBaja: row.fecha_baja || null,
          privilegios: Array.isArray(row.privilegios) ? row.privilegios : [],
          movilId: row.device_id || null, deviceId: row.device_id || null,
          deviceLabel: row.device_label || null
        };
        nuevaLista.push(item);
        nuevoMap[nom] = {
          ...(nuevoMap[nom] || {}),
          activo: item.activo,
          bajaDefinitiva: item.bajaDefinitiva,
          fechaBaja: item.fechaBaja,
          privilegios: item.privilegios,
          movilId: item.movilId, deviceId: item.deviceId,
          deviceLabel: item.deviceLabel
        };
      });

            origSetItem('PCM_PADRON_USUARIOS_V1', JSON.stringify(nuevaLista));
      origSetItem('PCM_USER_ACCESS_V1', JSON.stringify(nuevoMap));
      if (typeof appState !== 'undefined' && appState) {
        appState.padronUsuarios = nuevaLista;
      }

      const ses = JSON.parse(localStorage.getItem('PCM_ACTIVE_SESSION_V1') || 'null');
      if (ses && String(ses.nomina) !== '12333') {
        const estadoActual = nuevoMap[String(ses.nomina)];
        const miDeviceId = localStorage.getItem('PCM_DEVICE_UNIQUE_ID_V1');
        const esMovil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
        if (!estadoActual || estadoActual.bajaDefinitiva || !estadoActual.activo) {
          localStorage.removeItem('PCM_ACTIVE_SESSION_V1');
          alert('⛔ Tu acceso ha sido desactivado o dado de baja por el Administrador.');
          location.reload();
          return;
        }
        if (esMovil && estadoActual.deviceId && miDeviceId && estadoActual.deviceId !== miDeviceId) {
          localStorage.removeItem('PCM_ACTIVE_SESSION_V1');
          alert('🔒 Esta nómina fue vinculada o liberada en otro dispositivo. Inicia sesión nuevamente.');
          location.reload();
          return;
        }
      }

      if (typeof window.renderPadronTable === 'function') window.renderPadronTable();
      const bdg = document.getElementById('padronTotalBadge');
      if (bdg) {
        const actN = nuevaLista.filter(x => x.activo).length;
        bdg.textContent = `${nuevaLista.length} usuarios (${actN} activos) • ☁️ Sync`;
      }
    } catch (e) {
    } finally {
      sincronizandoPadron = false;
    }
  }

  const origSetItem = localStorage.setItem.bind(localStorage);

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(descargarPadronDeSupabase, 800); window.addEventListener('click', (e) => { if (e.target && e.target.closest('[onclick*="Padron"], [id*="Padron"]')) descargarPadronDeSupabase(); });
    setInterval(descargarPadronDeSupabase, 8000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) descargarPadronDeSupabase();
    });
  });
})();

(function() {
  const stMob = document.createElement('style');
  stMob.id = 'pcm-mobile-cards-css';
  stMob.textContent = `
    @media (max-width: 768px) {
      #modalPadronUsuarios .modal-content,
      #modalPadronUsuarios > div {
        width: 96vw !important;
        max-width: 96vw !important;
        padding: 10px !important;
        margin: 8px auto !important;
      }
      #modalPadronUsuarios table,
      #tablaRequisiciones,
      table[id*="req"],
      table[id*="padron"] {
        display: block !important;
        width: 100% !important;
        overflow-x: hidden !important;
      }
      #modalPadronUsuarios thead,
      #tablaRequisiciones thead,
      table[id*="req"] thead,
      table[id*="padron"] thead {
        display: none !important;
      }
      #modalPadronUsuarios tbody,
      #tablaRequisiciones tbody,
      table[id*="req"] tbody,
      table[id*="padron"] tbody {
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
        width: 100% !important;
      }
      #modalPadronUsuarios tr,
      #tablaRequisiciones tr,
      table[id*="req"] tr,
      table[id*="padron"] tr {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
        background: rgba(15, 23, 42, 0.9) !important;
        border: 1px solid rgba(148, 163, 184, 0.25) !important;
        border-radius: 10px !important;
        padding: 10px !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      #modalPadronUsuarios td,
      #tablaRequisiciones td,
      table[id*="req"] td,
      table[id*="padron"] td {
        display: inline-flex !important;
        align-items: center !important;
        padding: 2px 4px !important;
        border: none !important;
        font-size: 12px !important;
        max-width: 100% !important;
        word-break: break-word !important;
      }
    }
  `;
  document.head.appendChild(stMob);
})();

  window.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest('button');
    if (btn && /Sincronizar Base con Nube/i.test(btn.textContent || '')) {
      if (typeof window.descargarPadronDeSupabase === 'function') {
        window.descargarPadronDeSupabase(true);
      }
    }
  }, true);

  document.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest('#modalPadronUsuarios')) {
      window._pcmUltimaEscritura = Date.now() + 6000;
    }
  }, true);

(function() {
  const stReq = document.createElement('style');
  stReq.id = 'pcm-req-mobile-cards';
  stReq.textContent = `
    @media (max-width: 768px) {
      div[style*="overflow-x"] {
        overflow-x: hidden !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      main table, section table, .card table, div[style*="overflow-x"] > table {
        display: block !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
      }
      main table thead, section table thead, .card table thead, div[style*="overflow-x"] > table thead {
        display: none !important;
      }
      main table tbody, section table tbody, .card table tbody, div[style*="overflow-x"] > table tbody {
        display: flex !important;
        flex-direction: column !important;
        gap: 12px !important;
        width: 100% !important;
        min-width: 0 !important;
      }
      main table tbody tr, section table tbody tr, .card table tbody tr, div[style*="overflow-x"] > table tbody tr {
        display: flex !important;
        flex-direction: column !important;
        gap: 5px !important;
        background: #ffffff !important;
        color: #0f172a !important;
        border: 1.5px solid #cbd5e1 !important;
        border-left: 5px solid #1d4ed8 !important;
        border-radius: 14px !important;
        padding: 12px !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08) !important;
      }
      main table tbody tr td, section table tbody tr td, .card table tbody tr td, div[style*="overflow-x"] > table tbody tr td {
        display: block !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        padding: 4px 0 !important;
        border-bottom: 1px dashed #e2e8f0 !important;
        font-size: 0.88rem !important;
        text-align: left !important;
        white-space: normal !important;
        word-break: break-word !important;
        box-sizing: border-box !important;
      }
      main table tbody tr td:last-child, section table tbody tr td:last-child, .card table tbody tr td:last-child, div[style*="overflow-x"] > table tbody tr td:last-child {
        border-bottom: none !important;
        padding-top: 8px !important;
      }
      main table tbody tr td:last-child > div, section table tbody tr td:last-child > div, .card table tbody tr td:last-child > div, div[style*="overflow-x"] > table tbody tr td:last-child > div {
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
        width: 100% !important;
      }
      main table tbody tr td button, section table tbody tr td button, .card table tbody tr td button, div[style*="overflow-x"] > table tbody tr td button {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        padding: 10px 12px !important;
        margin: 0 0 6px 0 !important;
        border-radius: 10px !important;
        font-size: 0.88rem !important;
        font-weight: 800 !important;
        box-sizing: border-box !important;
      }
    }
  `;
  document.head.appendChild(stReq);
})();

(function() {
  const stTv = document.createElement('style');
  stTv.id = 'pcm-tv-pro-all';
  stTv.textContent = `
    @media (min-width: 951px) {
      #tv-compras-overlay > div, #tv-compras-overlay [style*="max-width"] {
        max-width: 95vw !important;
        width: 95vw !important;
      }
      #tv-compras-overlay [style*="grid-template-columns"] { gap: 18px !important; }
      #tv-compras-overlay [style*="grid-template-columns"] > div { padding: 20px 18px !important; border-radius: 16px !important; }
      #tv-compras-overlay ~ div[style*="fixed"] > div, #tv-compras-overlay div[style*="fixed"] > div {
        max-width: 92vw !important;
        width: 92vw !important;
        max-height: 90vh !important;
      }
    }
    .pcm-tv-rotado-portrait {
      position: fixed !important; top: 50% !important; left: 50% !important;
      transform-origin: center center !important; overflow: hidden !important; z-index: 99999 !important;
    }
    .pcm-tv-rotado-portrait > div:first-child, .pcm-tv-rotado-portrait header { padding: 8px 16px !important; margin-bottom: 8px !important; }
    .pcm-tv-rotado-portrait > div, .pcm-tv-rotado-portrait [style*="max-width"] { max-width: 98% !important; width: 98% !important; margin: 0 auto !important; }
    .pcm-tv-rotado-portrait [style*="grid-template-columns"] { display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; width: 100% !important; }
    .pcm-tv-rotado-portrait [style*="grid-template-columns"] > div { padding: 10px 14px !important; min-height: 86px !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; }
    .pcm-tv-rotado-portrait [style*="grid-template-columns"] > div [style*="font-size: 2"], .pcm-tv-rotado-portrait [style*="grid-template-columns"] > div [style*="font-size:2"], .pcm-tv-rotado-portrait [style*="grid-template-columns"] > div [style*="font-size: 3"], .pcm-tv-rotado-portrait [style*="grid-template-columns"] > div [style*="font-size:3"] { font-size: 2.5rem !important; line-height: 1.05 !important; margin: 4px 0 6px 0 !important; }
    .pcm-tv-rotado-portrait [style*="grid-template-columns"] > div button { font-size: 0.9rem !important; padding: 6px 14px !important; width: 85% !important; }
    .pcm-tv-rotado-portrait table, .pcm-tv-rotado-portrait div[style*="overflow-x"], .pcm-tv-rotado-portrait div[style*="background:#fff"], .pcm-tv-rotado-portrait div[style*="background: #fff"], .pcm-tv-rotado-portrait div[style*="background: white"] { display: none !important; }
    .pcm-subtv-rotado-portrait {
      position: fixed !important; top: 50% !important; left: 50% !important; transform-origin: center center !important;
      z-index: 100020 !important; background: rgba(2, 6, 23, 0.97) !important; display: block !important; padding: 12px !important;
      overflow-y: scroll !important; overflow-x: hidden !important; -webkit-overflow-scrolling: touch !important; touch-action: pan-y !important; box-sizing: border-box !important;
    }
    .pcm-subtv-rotado-portrait > div { width: 98% !important; max-width: 98% !important; height: auto !important; max-height: none !important; margin: 0 auto 30px auto !important; overflow: visible !important; }
    .pcm-subtv-rotado-portrait table { display: table !important; width: 100% !important; min-width: 0 !important; font-size: 0.85rem !important; }
    .pcm-subtv-rotado-portrait th, .pcm-subtv-rotado-portrait td { padding: 8px 6px !important; white-space: normal !important; }
  `;
  document.head.appendChild(stTv);

  function ajustarPantallaTvMovil() {
    const bAv = document.getElementById('pcm-btn-cerrar-rapido');
    if (bAv) bAv.remove();
    if (window.innerWidth > 950) return;
    const vw = window.innerWidth, vh = window.innerHeight, isPortrait = vh > vw;

    const btnCsv = Array.from(document.querySelectorAll('button')).find(b => /Exportar CSV/i.test(b.textContent || '') && b.offsetParent !== null);
    if (btnCsv) {
      let cardBox = btnCsv.closest('div[style*="border-radius"]');
      let subOverlay = cardBox ? cardBox.parentElement : null;
      if (subOverlay && subOverlay !== document.body) {
        const baseSubW = 900;
        if (isPortrait) {
          const escala = vh / baseSubW;
          subOverlay.classList.add('pcm-subtv-rotado-portrait');
          subOverlay.style.width = baseSubW + 'px';
          subOverlay.style.height = (vw / escala) + 'px';
          subOverlay.style.transform = `translate(-50%, -50%) rotate(90deg) scale(${escala})`;
        } else {
          const escala = vw / baseSubW;
          subOverlay.classList.remove('pcm-subtv-rotado-portrait');
          subOverlay.style.width = baseSubW + 'px';
          subOverlay.style.height = (vh / escala) + 'px';
          subOverlay.style.transformOrigin = 'top left';
          subOverlay.style.transform = `scale(${escala})`;
        }
      }
      return;
    } else {
      document.querySelectorAll('.pcm-subtv-rotado-portrait').forEach(el => {
        el.classList.remove('pcm-subtv-rotado-portrait'); el.style.width = ''; el.style.height = ''; el.style.transform = '';
      });
    }

    const btnSalir = Array.from(document.querySelectorAll('button')).find(b => /SALIR TV|Salir TV/i.test(b.textContent || '') && b.offsetParent !== null);
    if (btnSalir) {
      let tv = btnSalir.parentElement;
      while (tv && tv !== document.body && getComputedStyle(tv).position !== 'fixed') tv = tv.parentElement;
      if (tv && tv !== document.body) {
        const baseW = 940;
        if (isPortrait) {
          const escala = vh / baseW;
          tv.classList.add('pcm-tv-rotado-portrait');
          tv.style.width = baseW + 'px';
          tv.style.height = (vw / escala) + 'px';
          tv.style.transform = `translate(-50%, -50%) rotate(90deg) scale(${escala})`;
        } else {
          const escala = vw / baseW;
          tv.classList.remove('pcm-tv-rotado-portrait');
          tv.style.width = baseW + 'px';
          tv.style.height = (vh / escala) + 'px';
          tv.style.transformOrigin = 'top left';
          tv.style.transform = `scale(${escala})`;
        }
      }
    } else {
      document.querySelectorAll('.pcm-tv-rotado-portrait').forEach(el => {
        el.classList.remove('pcm-tv-rotado-portrait'); el.style.width = ''; el.style.height = ''; el.style.transform = '';
      });
    }
  }
  setInterval(ajustarPantallaTvMovil, 350);
  window.addEventListener('resize', ajustarPantallaTvMovil);
})();

(function() {
  document.addEventListener('click', function(e) {
    const btn = e.target && e.target.closest('button');
    if (!btn) return;
    const txt = btn.textContent || '';
    if (!/Exportar CSV|Exportar PDF/i.test(txt)) return;

    const modal = btn.closest('div[style*="border-radius"]') || btn.parentElement?.parentElement;
    const tabla = modal ? modal.querySelector('table') : null;
    if (!tabla) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    const tituloEl = modal.querySelector('h2, h3, div');
    const titulo = (tituloEl ? tituloEl.textContent.trim() : 'Reporte_PCM').replace(/[^\w\s-]/g, '').trim() || 'Reporte_PCM';
    const filas = Array.from(tabla.querySelectorAll('tr'));

    if (/Exportar CSV/i.test(txt)) {
      const csvRows = filas.map(tr => {
        const celdas = Array.from(tr.querySelectorAll('th, td'));
        const utiles = celdas.length > 1 ? celdas.slice(0, -1) : celdas;
        return utiles.map(td => '"' + td.innerText.replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"').join(',');
      });
      const blob = new Blob(["\uFEFF" + csvRows.join("\r\n")], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = titulo.replace(/\s+/g, '_') + '_' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
                    } else if (/Exportar PDF/i.test(txt)) {
            const prevPrint = document.getElementById('pcm-pdf-preview-modal');
            if (prevPrint) prevPrint.remove();
            const tituloLimpio = (titulo || 'REPORTE OPERATIVO').replace(/Exportar\s*CSV/gi, '').replace(/Exportar\s*PDF/gi, '').replace(/\s+/g, ' ').trim();
            const fechaImp = new Date().toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
            const logoSvg = '<svg width="175" height="115" viewBox="0 0 360 240" xmlns="http://w3.org" shape-rendering="geometricPrecision" style="display:block;"><path d="M52,96 C50,62 84,26 146,16 C204,7 268,26 306,56 C276,42 238,35 198,38 C236,48 258,72 250,96 C241,122 194,136 142,126 C125,123 111,117 101,111 C138,119 188,112 206,92 C219,77 206,57 172,50 C136,43 96,57 90,78 C87,88 92,96 102,101 L52,96 Z" fill="#D51F26"/><ellipse cx="160" cy="80" rx="28" ry="17" transform="rotate(-4 160 80)" fill="#181818"/><g fill="#181818"><path d="M22,226 L44,142 L112,142 C136,142 148,154 143,174 C138,194 121,206 96,206 L64,206 L59,226 Z M71,182 L92,182 C102,182 108,178 110,171 C111,165 107,162 98,162 L76,162 Z"/><path d="M214,168 C208,163 200,160 190,160 C172,160 160,170 157,184 C154,198 164,208 182,208 C192,208 201,205 208,200 L203,222 C194,226 183,228 171,228 C136,228 116,210 122,184 C128,158 156,140 192,140 C205,140 216,142 224,146 Z"/><path d="M212,226 L232,142 L268,142 L276,188 L304,142 L340,142 L320,226 L290,226 L302,175 L273,222 L256,222 L249,175 L237,226 Z"/></g></svg>';

            const tablaClon = tabla.cloneNode(true);
            tablaClon.querySelectorAll('tr').forEach(tr => {
                if (tr.lastElementChild && /Ver|Detalle|Acci|Contenido/i.test(tr.lastElementChild.textContent.trim())) tr.lastElementChild.remove();
            });
            tablaClon.removeAttribute('style');
            tablaClon.querySelectorAll('th, td, tr, thead, tbody').forEach(el => el.removeAttribute('style'));
            tablaClon.className = 'pcm-exec-table';
            const totalFilas = tablaClon.querySelectorAll('tbody tr').length || Math.max(0, tablaClon.querySelectorAll('tr').length - 1);

            const printOverlay = document.createElement('div');
            printOverlay.id = 'pcm-pdf-preview-modal';
            printOverlay.style.cssText = 'position:fixed;inset:0;z-index:200000;background:#e2e8f0;color:#0f172a;overflow-y:auto;padding:24px 16px;font-family:"Segoe UI",system-ui,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;';
            printOverlay.innerHTML = `
                <style id="pcm-official-print-css">
                    @page { size: landscape; margin: 9mm; }
                    @media print {
                        body > *:not(#pcm-pdf-preview-modal) { display: none !important; }
                        #pcm-pdf-preview-modal { position: static !important; overflow: visible !important; padding: 0 !important; background: #fff !important; }
                        .pcm-no-print { display: none !important; }
                                            @media screen and (max-width: 768px) {
                        #pcm-pdf-preview-modal { padding: 10px 8px !important; }
                        .pcm-no-print { flex-direction: column !important; align-items: stretch !important; text-align: center !important; padding: 10px 12px !important; }
                        .pcm-no-print > div:last-child { display: grid !important; grid-template-columns: 1fr 1fr !important; width: 100% !important; }
                        .pcm-exec-body { padding: 14px 12px 18px !important; }
                        .pcm-exec-header { flex-direction: column !important; text-align: center !important; gap: 10px !important; }
                        .pcm-exec-header svg { width: 135px !important; height: auto !important; margin: 0 auto !important; }
                        .pcm-exec-center h2 { font-size: 16px !important; line-height: 1.25 !important; }
                        .pcm-infor-card { flex-direction: row !important; gap: 8px !important; }
                        .pcm-logo-infor { width: 48px !important; height: 48px !important; font-size: 16px !important; }
                        .pcm-kpi-strip { grid-template-columns: 1fr !important; gap: 8px !important; }
                        .pcm-kpi-pill { padding: 8px 12px !important; }
                        #pcm-pdf-table-slot { width: 100% !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }
                        .pcm-exec-table { min-width: 640px !important; }
                        .pcm-sign-grid { grid-template-columns: 1fr !important; gap: 12px !important; margin-top: 18px !important; }
                        .pcm-exec-footer { flex-direction: column !important; gap: 4px !important; text-align: center !important; }
                    }
                    .pcm-exec-sheet { box-shadow: none !important; border: none !important; max-width: 100% !important; }
                    }
                                        @media screen and (max-width: 768px) {
                        #pcm-pdf-preview-modal { padding: 10px 8px !important; }
                        .pcm-no-print { flex-direction: column !important; align-items: stretch !important; text-align: center !important; padding: 10px 12px !important; }
                        .pcm-no-print > div:last-child { display: grid !important; grid-template-columns: 1fr 1fr !important; width: 100% !important; }
                        .pcm-exec-body { padding: 14px 12px 18px !important; }
                        .pcm-exec-header { flex-direction: column !important; text-align: center !important; gap: 10px !important; }
                        .pcm-exec-header svg { width: 135px !important; height: auto !important; margin: 0 auto !important; }
                        .pcm-exec-center h2 { font-size: 16px !important; line-height: 1.25 !important; }
                        .pcm-infor-card { flex-direction: row !important; gap: 8px !important; }
                        .pcm-logo-infor { width: 48px !important; height: 48px !important; font-size: 16px !important; }
                        .pcm-kpi-strip { grid-template-columns: 1fr !important; gap: 8px !important; }
                        .pcm-kpi-pill { padding: 8px 12px !important; }
                        #pcm-pdf-table-slot { width: 100% !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }
                        .pcm-exec-table { min-width: 640px !important; }
                        .pcm-sign-grid { grid-template-columns: 1fr !important; gap: 12px !important; margin-top: 18px !important; }
                        .pcm-exec-footer { flex-direction: column !important; gap: 4px !important; text-align: center !important; }
                    }
                    .pcm-exec-sheet { max-width: 1160px; margin: 0 auto; background: #fff; border-radius: 14px; box-shadow: 0 20px 50px rgba(15,23,42,0.18); overflow: hidden; border: 1px solid #cbd5e1; }
                    .pcm-ribbon-top { height: 9px; background: linear-gradient(90deg, #D51F26 0%, #991b1b 32%, #1e293b 68%, #0f172a 100%); }
                    .pcm-exec-body { padding: 22px 28px 26px; }
                    .pcm-exec-header { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding-bottom: 16px; border-bottom: 2px solid #e2e8f0; }
                    .pcm-exec-center { flex: 1; text-align: center; }
                    .pcm-badge-doc { display: inline-block; background: #fef2f2; color: #D51F26; border: 1px solid #fecaca; font-size: 10.5px; font-weight: 800; letter-spacing: 1.4px; padding: 4px 12px; border-radius: 999px; text-transform: uppercase; margin-bottom: 6px; }
                    .pcm-exec-center h2 { margin: 0; font-size: 22px; font-weight: 900; color: #0f172a; text-transform: uppercase; }
                    .pcm-exec-center p { margin: 5px 0 0; font-size: 12px; color: #475569; font-weight: 600; }
                    .pcm-infor-card { display: flex; flex-direction: column; align-items: center; gap: 5px; flex-shrink: 0; }
                    .pcm-logo-infor { width: 72px; height: 72px; background: linear-gradient(135deg, #D51F26, #b91c1c); color: #fff; font-weight: 900; font-size: 22px; display: flex; align-items: center; justify-content: center; border-radius: 10px; box-shadow: 0 6px 14px rgba(213,31,38,0.28); }
                    .pcm-infor-tag { font-size: 9.5px; font-weight: 800; color: #64748b; letter-spacing: 0.8px; text-transform: uppercase; }
                    .pcm-kpi-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 16px 0 18px; }
                    .pcm-kpi-pill { background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%); border: 1px solid #cbd5e1; border-left: 4px solid #0f172a; border-radius: 8px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; }
                    .pcm-kpi-pill.accent-red { border-left-color: #D51F26; }
                    .pcm-kpi-pill.accent-blue { border-left-color: #0f172a; }
                    .pcm-kpi-lbl { font-size: 10.5px; font-weight: 800; color: #64748b; text-transform: uppercase; }
                    .pcm-kpi-val { font-size: 15px; font-weight: 900; color: #0f172a; }
                    .pcm-exec-table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; }
                    .pcm-exec-table th { background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%) !important; color: #fff !important; font-weight: 800; font-size: 11px; padding: 11px 12px; text-align: left; border-bottom: 3px solid #D51F26; text-transform: uppercase; }
                    .pcm-exec-table td { border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; padding: 10px 12px; font-size: 12px; font-weight: 600; color: #1e293b; background: #fff; vertical-align: middle; }
                    .pcm-exec-table tr:nth-child(even) td { background: #f8fafc !important; }
                    .pcm-exec-table td:first-child { font-weight: 800; color: #64748b; text-align: center; width: 42px; }
                    .pcm-exec-table td:nth-child(2) { font-family: Arial, Helvetica, sans-serif !important; font-size: 13px !important; font-weight: 700 !important; color: #0f172a !important; letter-spacing: 0.5px !important; white-space: nowrap !important; }
                    .pcm-sign-grid { margin-top: 26px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
                    .pcm-sign-card { border: 1.5px solid #cbd5e1; border-top: 3.5px solid #0f172a; border-radius: 10px; padding: 12px 16px 14px; background: linear-gradient(180deg, #fff 0%, #f8fafc 100%); }
                    .pcm-sign-card.gerencia { border-top-color: #D51F26; }
                    .pcm-sign-role { font-size: 10px; font-weight: 900; color: #0f172a; text-transform: uppercase; display: flex; justify-content: space-between; }
                    .pcm-sign-card.gerencia .pcm-sign-role { color: #D51F26; }
                    .pcm-sign-space { height: 54px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; letter-spacing: 3px; color: rgba(148,163,184,0.28); }
                    .pcm-sign-line { border-top: 1.5px solid #334155; padding-top: 6px; display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; color: #475569; }
                    .pcm-exec-footer { margin-top: 18px; padding-top: 10px; border-top: 1px solid #cbd5e1; display: flex; justify-content: space-between; font-size: 10.5px; font-weight: 700; color: #64748b; }
                </style>
                <div class="pcm-no-print" style="max-width:1160px;margin:0 auto 14px;display:flex;justify-content:space-between;align-items:center;background:#0f172a;color:#fff;padding:12px 18px;border-radius:12px;box-shadow:0 8px 20px rgba(15,23,42,0.25);">
                    <div style="font-size:13px;font-weight:700;">📄 Vista Previa Ejecutiva PCM · Lista para firmar o exportar en horizontal</div>
                    <div style="display:flex;gap:10px;">
                        <button type="button" onclick="window.print()" style="background:linear-gradient(135deg,#1d4ed8,#2563eb);color:#fff;border:none;padding:10px 18px;border-radius:9px;font-weight:800;cursor:pointer;">🖨️ Guardar PDF / Imprimir</button>
                        <button type="button" onclick="document.getElementById('pcm-pdf-preview-modal').remove()" style="background:linear-gradient(135deg,#b91c1c,#dc2626);color:#fff;border:none;padding:10px 18px;border-radius:9px;font-weight:800;cursor:pointer;">✕ Cerrar</button>
                    </div>
                </div>
                <div class="pcm-exec-sheet">
                    <div class="pcm-ribbon-top"></div>
                    <div class="pcm-exec-body">
                        <div class="pcm-exec-header">
                            <div>${logoSvg}</div>
                            <div class="pcm-exec-center">
                                <div class="pcm-badge-doc">Control Operativo y Suministros · PCMNEXO</div>
                                <h2>${tituloLimpio}</h2>
                                <p>Papeles y Conversiones de México S.A. de C.V. &nbsp;•&nbsp; Planta Papel Guadalupe, N.L.</p>
                            </div>
                            <div class="pcm-infor-card">
                                <div class="pcm-logo-infor">infor</div>
                                <div class="pcm-infor-tag">ERP EAM / MRO</div>
                            </div>
                        </div>
                        <div class="pcm-kpi-strip">
                            <div class="pcm-kpi-pill accent-blue"><span class="pcm-kpi-lbl">Registros en Reporte</span><span class="pcm-kpi-val">${totalFilas} Folios</span></div>
                            <div class="pcm-kpi-pill"><span class="pcm-kpi-lbl">Fecha y Hora de Emisión</span><span class="pcm-kpi-val">${fechaImp}</span></div>
                            <div class="pcm-kpi-pill accent-red"><span class="pcm-kpi-lbl">Estatus de Documento</span><span class="pcm-kpi-val">PARA AUTORIZACIÓN</span></div>
                        </div>
                        <div id="pcm-pdf-table-slot"></div>
                        <div class="pcm-sign-grid">
                            <div class="pcm-sign-card">
                                <div class="pcm-sign-role"><span>1. Elaboró / Solicitante</span><span>✎</span></div>
                                <div class="pcm-sign-space">FIRMA</div>
                                <div class="pcm-sign-line"><span>Nombre y Firma</span><span>Fecha: ___/___/26</span></div>
                            </div>
                            <div class="pcm-sign-card gerencia">
                                <div class="pcm-sign-role"><span>2. Autorizó / Gerencia</span><span>★</span></div>
                                <div class="pcm-sign-space">AUTORIZADO</div>
                                <div class="pcm-sign-line"><span>Firma Gerencia de Planta</span><span>Fecha: ___/___/26</span></div>
                            </div>
                            <div class="pcm-sign-card">
                                <div class="pcm-sign-role"><span>3. Validó / Compras y Almacén</span><span>✓</span></div>
                                <div class="pcm-sign-space">SELLO / FIRMA</div>
                                <div class="pcm-sign-line"><span>Nombre y Firma</span><span>Fecha: ___/___/26</span></div>
                            </div>
                        </div>
                        <div class="pcm-exec-footer">
                            <span>DOCUMENTO CONTROLADO · PAPELES Y CONVERSIONES DE MÉXICO S.A. DE C.V.</span>
                            <span>SISTEMA INTEGRAL PCMNEXO v20.0</span>
                        </div>
                    </div>
                </div>
            `;
            printOverlay.querySelector('#pcm-pdf-table-slot').appendChild(tablaClon);
            document.body.appendChild(printOverlay);
        }
  }, true);
})();
// === SOPORTE TACTIL MOVIL PARA EXPORTAR CSV / PDF ===
(function() {
    var _ultimoToqueExport = 0;
    function manejarToqueExport(e) {
        var btn = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!btn) return;
        var txt = (btn.textContent || '').trim();
        if (!/Exportar\s*(CSV|PDF)/i.test(txt)) return;
        var ahora = Date.now();
        if (ahora - _ultimoToqueExport < 400) return;
        _ultimoToqueExport = ahora;
        if (e.type === 'touchend') {
            e.preventDefault();
            btn.click();
        }
    }
    document.addEventListener('touchend', manejarToqueExport, { passive: false, capture: true });
})();