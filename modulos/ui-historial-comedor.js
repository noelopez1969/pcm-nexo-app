// === [ANCHOR: UI_HISTORIAL_COMEDOR_SHARED] ===
window.montarBuscadorHistorial = function(targetId, opts = {}) {
  const box = document.getElementById(targetId); if (!box) return;
  const hoy = new Date().toISOString().slice(0, 10);
  const pid = targetId + '_';
  window[pid + 'data'] = [];
  box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
    <button type="button" class="btn" style="background:#0f172a;border:1px solid #38bdf8;font-size:11.5px;padding:6px 10px;" onclick="window['${pid}rango']('SEMANA')">📅 Saldo Esta Semana</button>
    <button type="button" class="btn" style="background:#0f172a;border:1px solid #38bdf8;font-size:11.5px;padding:6px 10px;" onclick="window['${pid}rango']('QUINCENA')">🗓️ Saldo Quincena Actual</button>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-top:8px;">
    ${opts.modoAdmin ? `<div><label style="font-size:11px;color:#94a3b8;">Nómina (Opcional)</label><input id="${pid}nom" class="inp" style="width:120px;" placeholder="Todas"></div>` : ''}
    <div><label style="font-size:11px;color:#94a3b8;">Desde</label><input id="${pid}des" type="date" class="inp" value="${hoy}"></div>
    <div><label style="font-size:11px;color:#94a3b8;">Hasta</label><input id="${pid}has" type="date" class="inp" value="${hoy}"></div>
    <button type="button" class="btn" style="background:#1d4ed8;height:38px;" onclick="window['${pid}buscar']()">🔍 Consultar Saldo</button>
    ${opts.modoAdmin ? `<button type="button" id="${pid}csv" class="btn" style="display:none;background:#059669;height:38px;" onclick="window.exportarConsumosComedorCSV(window['${pid}data'])">📥 CSV RRHH</button>` : ''}
  </div>
  <div id="${pid}res" style="margin-top:10px;max-height:260px;overflow-y:auto;"></div>`;

  window[pid + 'rango'] = function(tipo) {
    const d = new Date();
    if (tipo === 'SEMANA') { const diff = (d.getDay() + 6) % 7; d.setDate(d.getDate() - diff); }
    else { d.setDate(d.getDate() <= 15 ? 1 : 16); }
    document.getElementById(pid + 'des').value = d.toISOString().slice(0, 10);
    document.getElementById(pid + 'has').value = hoy;
    window[pid + 'buscar']();
  };

  window[pid + 'buscar'] = async function() {
    const resEl = document.getElementById(pid + 'res');
    const nom = opts.modoAdmin ? (document.getElementById(pid + 'nom')?.value || '') : (document.getElementById(opts.inputNominaId || 'cNomina')?.value || '');
    if (!opts.modoAdmin && !nom.trim()) { resEl.innerHTML = '<div style="font-size:12px;color:#fbbf24;">⚠️ Escribe tu nómina arriba para consultar tu saldo acumulado.</div>'; return; }
    resEl.innerHTML = '<div style="font-size:12px;color:#38bdf8;">⏳ Calculando consumos y saldo...</div>';
    try {
      const lista = await window.consultarHistorialComedor({ nomina: nom, desde: document.getElementById(pid + 'des').value, hasta: document.getElementById(pid + 'has').value });
      window[pid + 'data'] = lista;
      const btnCsv = document.getElementById(pid + 'csv'); if (btnCsv) btnCsv.style.display = lista.length ? 'inline-flex' : 'none';
      const suma = lista.reduce((s, x) => s + Number(x.total_precio || 0), 0);
      resEl.innerHTML = `<div style="background:#050b18;border:1px solid #10b981;border-radius:10px;padding:10px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;color:#cbd5e1;"><strong>${lista.length}</strong> comandas en periodo</span>
        <strong style="font-size:15px;color:#34d399;">Saldo Acumulado: $${suma.toFixed(2)} MXN</strong>
      </div>` + (lista.map(p => `<div class="mi-ped"><div><strong style="color:#38bdf8;">${p.folio}</strong> • <span style="font-size:11px;color:#94a3b8;">${p.fecha} (${p.turno})</span>${opts.modoAdmin?` • <strong>${p.nombre_colaborador} (#${p.nomina})</strong>`:''}<div style="font-size:12px;">${p.platillo}</div></div><div style="text-align:right;"><strong style="color:#34d399;font-size:12.5px;">$${Number(p.total_precio||0).toFixed(2)}</strong><br><span style="font-size:10.5px;color:#cbd5e1;">${p.estado}</span></div></div>`).join('') || '<div style="font-size:12px;color:#64748b;">Sin consumos en este periodo.</div>');
    } catch (e) { resEl.innerHTML = `<div style="font-size:12px;color:#f87171;">⚠️ ${e.message}</div>`; }
  };
};
// === [END: UI_HISTORIAL_COMEDOR_SHARED] ===