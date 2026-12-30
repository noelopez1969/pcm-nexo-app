// === [ANCHOR: UI_COMEDOR_COCINA_INIT] ===
window.cocinaState = { pedidos: [], menu: [], filtroTurno: 'TODOS', timerRef: null };

window.iniciarConsolaCocina = async function () {
  const sesion = JSON.parse(localStorage.getItem('nexo_sesion') || 'null');
  if (!sesion) { location.href = 'index.html'; return; }
  const elUser = document.getElementById('cocina-usuario-activo');
  if (elUser) elUser.textContent = `${sesion.nombre} (#${sesion.nomina})`;

  await window.refrescarTodoCocina();
  window.suscribirRealtimeCocina();

  if (typeof window.montarBuscadorHistorialComedor === 'function') {
    window.montarBuscadorHistorialComedor('contenedor-historial-cocina', { soloUsuarioActual: false });
  }
  if (window.cocinaState.timerRef) clearInterval(window.cocinaState.timerRef);
  window.cocinaState.timerRef = setInterval(window.refrescarTodoCocina, 12000);
};

window.refrescarTodoCocina = async function () {
  const sb = window.sb || window.initNexoSupabase();
  const hoy = new Date().toISOString().slice(0, 10);
  const [resP, resM] = await Promise.all([
    sb.from('comedor_pedidos').select('*').eq('fecha', hoy).order('creado_en', { ascending: true }),
    sb.from('comedor_menu_dia').select('*').order('dia_semana', { ascending: true }).order('platillo', { ascending: true })
  ]);
  if (!resP.error) window.cocinaState.pedidos = resP.data || [];
  if (!resM.error) window.cocinaState.menu = resM.data || [];
  window.renderizarKPIsCocina();
  window.renderizarTableroKanban();
  window.renderizarCatalogoRapido();
};

window.suscribirRealtimeCocina = function () {
  const sb = window.sb || window.initNexoSupabase();
  if (!sb || !sb.channel) return;
  sb.channel('kds-anna-live').on('postgres_changes', { event: '*', schema: 'public', table: 'comedor_pedidos' }, () => window.refrescarTodoCocina()).subscribe();
};

window.filtrarPedidosPorTurno = function (pedidos) {
  if (window.cocinaState.filtroTurno === 'TODOS') return pedidos;
  return pedidos.filter(p => (p.turno || '').toUpperCase() === window.cocinaState.filtroTurno);
};

window.setFiltroTurnoCocina = function (turno, btn) {
  window.cocinaState.filtroTurno = turno;
  document.querySelectorAll('.btn-turno-filtro').forEach(b => { b.style.background = '#0f172a'; b.style.color = '#94a3b8'; });
  if (btn) { btn.style.background = '#0284c7'; btn.style.color = '#ffffff'; }
  window.renderizarKPIsCocina();
  window.renderizarTableroKanban();
};

window.renderizarKPIsCocina = function () {
  const lista = window.filtrarPedidosPorTurno(window.cocinaState.pedidos);
  document.getElementById('kpi-pendientes').textContent = lista.filter(p => p.estado === 'PENDIENTE').length;
  document.getElementById('kpi-preparando').textContent = lista.filter(p => p.estado === 'PREPARANDO').length;
  document.getElementById('kpi-entregados').textContent = lista.filter(p => p.estado === 'ENTREGADO').length;
  const venta = lista.reduce((a, p) => a + Number(p.total_precio || 0), 0);
  document.getElementById('kpi-venta-dia').textContent = `$${venta.toFixed(2)}`;
};

window.renderizarTableroKanban = function () {
  const lista = window.filtrarPedidosPorTurno(window.cocinaState.pedidos);
  ['PENDIENTE', 'PREPARANDO', 'ENTREGADO'].forEach(est => {
    const col = document.getElementById('col-' + est.toLowerCase());
    if (!col) return;
    const items = lista.filter(p => p.estado === est);
    col.innerHTML = items.length ? items.map(p => window.crearTarjetaComandaHtml(p)).join('')
      : `<div style="padding:24px;text-align:center;color:#64748b;border:1px dashed #334155;border-radius:10px;">Sin comandas en ${est}</div>`;
  });
};

window.crearTarjetaComandaHtml = function (p) {
  const hora = p.creado_en ? new Date(p.creado_en).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : '--:--';
  let btnHtml = '';
  if (p.estado === 'PENDIENTE') {
    btnHtml = `<button onclick="window.avanzarComandaCocina('${p.id}','PREPARANDO',this)" style="width:100%;padding:10px;background:#d97706;color:#fff;border:none;border-radius:8px;font-weight:800;cursor:pointer;">PASAR A PREPARACION</button>`;
  } else if (p.estado === 'PREPARANDO') {
    btnHtml = `<button onclick="window.avanzarComandaCocina('${p.id}','ENTREGADO',this)" style="width:100%;padding:10px;background:#059669;color:#fff;border:none;border-radius:8px;font-weight:800;cursor:pointer;">MARCAR ENTREGADO</button>`;
  } else {
    btnHtml = `<button onclick="window.avanzarComandaCocina('${p.id}','PREPARANDO',this)" style="width:100%;padding:7px;background:#1e293b;color:#cbd5e1;border:1px solid #475569;border-radius:6px;cursor:pointer;">Reabrir comanda</button>`;
  }
  const msg = p.mensajero_nombre ? `<div style="color:#d8b4fe;font-size:0.8rem;margin-top:4px;">Recoge: ${p.mensajero_nombre} (#${p.mensajero_nomina || ''})</div>` : '';
  const nota = p.notas ? `<div style="color:#fde68a;font-size:0.8rem;margin-top:4px;">Nota: ${p.notas}</div>` : '';
  return `<div style="background:#0f172a;border:1px solid #334155;border-radius:10px;padding:12px;">
    <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
      <strong style="color:#38bdf8;">${p.folio || 'ANNA-0000'}</strong>
      <span style="color:#94a3b8;font-size:0.8rem;">${hora} | ${p.turno || 'T1'}</span>
    </div>
    <div style="font-weight:700;">${p.nombre_colaborador} (#${p.nomina})</div>
    <div style="background:#050b18;padding:8px;border-radius:6px;margin:8px 0;font-size:0.85rem;">${p.platillo || ''} - <strong style="color:#34d399;">$${Number(p.total_precio || 0).toFixed(2)}</strong></div>
    ${msg}${nota}<div style="margin-top:8px;">${btnHtml}</div>
  </div>`;
};

window.avanzarComandaCocina = async function (id, nuevoEstado, btn) {
  if (btn) { btn.disabled = true; btn.textContent = 'Actualizando...'; }
  const sb = window.sb || window.initNexoSupabase();
  await sb.from('comedor_pedidos').update({ estado: nuevoEstado }).eq('id', id);
  await window.refrescarTodoCocina();
};

window.cambiarVistaCocina = function (tab) {
  document.getElementById('vista-kanban-cocina').style.display = tab === 'COMANDAS' ? 'grid' : 'none';
  document.getElementById('vista-menu-cocina').style.display = tab === 'MENU' ? 'block' : 'none';
  document.getElementById('vista-archivo-cocina').style.display = tab === 'ARCHIVO' ? 'block' : 'none';
};

window.renderizarCatalogoRapido = function () {
  const cont = document.getElementById('lista-menu-cocina');
  if (!cont) return;
  const q = (document.getElementById('buscar-platillo-cocina')?.value || '').toLowerCase();
  const items = window.cocinaState.menu.filter(m => (m.platillo || '').toLowerCase().includes(q) || (m.dia_semana || '').toLowerCase().includes(q));
  cont.innerHTML = items.map(m => `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;background:#0f172a;border:1px solid #1e293b;border-radius:8px;margin-bottom:8px;">
      <div><strong style="color:#38bdf8;">[${m.dia_semana}]</strong> ${m.platillo} <span style="color:#64748b;font-size:0.8rem;">(${m.categoria})</span></div>
      <div style="display:flex;gap:8px;align-items:center;">
        <input type="number" step="0.5" value="${Number(m.precio || 0)}" onchange="window.guardarPrecioRapidoCocina('${m.id}', this.value)" style="width:85px;padding:6px;background:#050b18;color:#34d399;border:1px solid #334155;border-radius:6px;font-weight:700;" />
        <button onclick="window.toggleDisponibilidadPlatillo('${m.id}', ${!m.disponible})" style="padding:6px 10px;border-radius:6px;border:none;font-weight:700;cursor:pointer;background:${m.disponible ? '#065f46' : '#7f1d1d'};color:#fff;">${m.disponible ? 'ACTIVO' : 'AGOTADO'}</button>
      </div>
    </div>`).join('');
};

window.guardarPrecioRapidoCocina = async function (id, val) {
  const sb = window.sb || window.initNexoSupabase();
  await sb.from('comedor_menu_dia').update({ precio: Number(val) }).eq('id', id);
  await window.refrescarTodoCocina();
};

window.toggleDisponibilidadPlatillo = async function (id, est) {
  const sb = window.sb || window.initNexoSupabase();
  await sb.from('comedor_menu_dia').update({ disponible: est }).eq('id', id);
  await window.refrescarTodoCocina();
};

window.crearPlatilloRapidoCocina = async function (e) {
  e.preventDefault();
  const dia = document.getElementById('nuevo-platillo-dia').value;
  const cat = document.getElementById('nuevo-platillo-cat').value;
  const nombre = document.getElementById('nuevo-platillo-nombre').value.trim();
  const precio = Number(document.getElementById('nuevo-platillo-precio').value || 0);
  if (!nombre || precio <= 0) return alert('Captura platillo y precio valido.');
  const sb = window.sb || window.initNexoSupabase();
  await sb.from('comedor_menu_dia').insert([{ fecha: new Date().toISOString().slice(0, 10), dia_semana: dia, turno: 'TODOS', categoria: cat, platillo: nombre, precio, disponible: true }]);
  document.getElementById('nuevo-platillo-nombre').value = '';
  document.getElementById('nuevo-platillo-precio').value = '';
  await window.refrescarTodoCocina();
};

window.exportarCorteCocinaCSV = function () {
  const lista = window.filtrarPedidosPorTurno(window.cocinaState.pedidos);
  if (!lista.length) return alert('Sin pedidos para exportar.');
  if (typeof window.exportarConsumosComedorCSV === 'function') window.exportarConsumosComedorCSV(lista);
};