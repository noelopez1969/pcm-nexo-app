// === [ANCHOR: UI_COMEDOR_TV_ANDON] ===
window.actualizarRelojTv = function() {
  const el = document.getElementById('tvReloj');
  if (el) el.textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

window.renderTableroTv = async function() {
  const hoy = new Date().toISOString().slice(0, 10);
  const q = (document.getElementById('tvFiltro')?.value || '').trim().toLowerCase();
  const btnClr = document.getElementById('btnLimpiarTv');
  if (btnClr) btnClr.style.display = q ? 'inline-flex' : 'none';

  const { data, error } = await window.sb.from('comedor_pedidos').select('*').eq('fecha', hoy).order('creado_en', { ascending: true });
  if (error) { document.getElementById('tvEstado').textContent = '⚠️ ' + error.message; return; }

    window._estadosTv = window._estadosTv || {};
  (data || []).forEach(p => {
    const prev = window._estadosTv[p.id];
    if (prev && prev !== p.estado) {
      if (p.estado === 'PREPARANDO' && window.tocarAlertaComedor) window.tocarAlertaComedor('LISTO');
      if (p.estado === 'ENTREGADO' && window.mostrarExpansionComanda) window.mostrarExpansionComanda(p, '¡ORDEN LISTA EN VENTANILLA!');
    }
    window._estadosTv[p.id] = p.estado;
  });
  const lista = (data || []).filter(p => !q || String(p.nomina).includes(q) || String(p.mensajero_nomina || '').includes(q) || (p.folio || '').toLowerCase().includes(q) || (p.nombre_colaborador || '').toLowerCase().includes(q));
  const enCocina = lista.filter(p => p.estado === 'PENDIENTE' || p.estado === 'PREPARANDO');
  const listos = lista.filter(p => p.estado === 'ENTREGADO').reverse();

  document.getElementById('cntCocina').textContent = enCocina.length;
  document.getElementById('cntListos').textContent = listos.length;
  document.getElementById('tvEstado').textContent = `Sincronizado en vivo • ${hoy}`;

  const ultimo = listos[0];
  document.getElementById('bannerLlamado').innerHTML = ultimo
    ? `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
        <div><span style="background:#059669;color:#fff;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:900;letter-spacing:1px;">🔔 ÚLTIMO LLAMADO EN VENTANILLA</span>
        <div style="font-size:clamp(22px,3.2vw,34px);font-weight:900;color:#fff;margin-top:6px;">${ultimo.folio} — ${ultimo.mensajero_nombre ? `🛵 ${ultimo.mensajero_nombre} (Mensajero)` : ultimo.nombre_colaborador}</div></div>
        <div style="font-size:14px;color:#a7f3d0;font-weight:700;max-width:460px;">${ultimo.platillo}</div>
      </div>`
    : `<div style="text-align:center;color:#94a3b8;font-weight:700;font-size:15px;">⏳ Esperando primeras órdenes listas en ventanilla...</div>`;

  document.getElementById('colCocina').innerHTML = enCocina.map(p => {
    const esPrep = p.estado === 'PREPARANDO';
    return `<div style="background:#050b18;border-left:5px solid ${esPrep?'#f59e0b':'#3b82f6'};border-radius:12px;padding:12px 14px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;"><strong style="font-size:17px;color:#38bdf8;">${p.folio}</strong><span style="font-size:11px;padding:2px 8px;border-radius:99px;font-weight:800;background:${esPrep?'#92400e':'#1e3a8a'};color:#fff;">${esPrep?'🔥 PREPARANDO':'⏳ EN COLA'}</span></div>
        <div style="font-size:14.5px;font-weight:800;margin-top:4px;">${p.nombre_colaborador} <span style="color:#94a3b8;font-size:12px;">(#${p.nomina})</span></div>
        <div style="font-size:12.5px;color:#cbd5e1;margin-top:2px;">${p.platillo}</div>
        ${p.mensajero_nombre ? `<div style="font-size:11.5px;color:#fbbf24;font-weight:800;margin-top:4px;">🛵 Recoge: ${p.mensajero_nombre}</div>` : ''}
      </div>
    </div>`;
  }).join('') || '<div style="color:#64748b;text-align:center;padding:28px;">Sin órdenes pendientes en cocina</div>';

  document.getElementById('colListos').innerHTML = listos.slice(0, 14).map(p => `<div style="background:linear-gradient(135deg,#062c22,#050b18);border:2px solid #10b981;border-radius:14px;padding:14px 16px;">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
      <strong style="font-size:21px;color:#34d399;">${p.folio}</strong>
      <span style="background:#059669;color:#fff;padding:3px 9px;border-radius:99px;font-size:11px;font-weight:900;">✅ LISTO</span>
    </div>
    <div style="font-size:16px;font-weight:900;color:#ffffff;margin-top:6px;">${p.nombre_colaborador}</div>
    <div style="font-size:12.5px;color:#a7f3d0;margin-top:3px;">${p.platillo}</div>
    ${p.mensajero_nombre ? `<div style="margin-top:8px;background:#451a03;border:1px solid #f59e0b;color:#fde68a;padding:4px 9px;border-radius:8px;font-size:12px;font-weight:800;">🛵 Mensajero: ${p.mensajero_nombre}</div>` : ''}
  </div>`).join('') || '<div style="color:#64748b;text-align:center;padding:28px;grid-column:1/-1;">Aún sin órdenes listas hoy</div>';
};
// === [END: UI_COMEDOR_TV_ANDON] ===