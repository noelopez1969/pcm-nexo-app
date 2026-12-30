// === [ANCHOR: UI_PADRON_RENDER] ===
window.MODULOS_DISPONIBLES = ['COMEDOR', 'MRO', 'COMPRAS', 'EHS', 'RRHH', 'ADMIN'];
window.onerror = function(msg) { const l = document.getElementById('lblTotalPadron'); if (l) l.textContent = '⚠️ Error JS: ' + msg; };

window.cargarTablaPadron = async function() {
  const lbl = document.getElementById('lblTotalPadron');
  try {
    const sb = window.sb;
    if (!sb) { setTimeout(window.cargarTablaPadron, 250); return; }
    const q = (document.getElementById('busqPadron')?.value || '').trim().toLowerCase();
    const { data, error } = await sb.from('padron_usuarios').select('*').order('nomina', { ascending: true });
    if (error) { lbl.textContent = '⚠️ Supabase: ' + error.message; return; }
    const filtrados = (data || []).filter(u => !q || String(u.nomina).includes(q) || (u.nombre || '').toLowerCase().includes(q) || (u.departamento || '').toLowerCase().includes(q));
    lbl.textContent = `${filtrados.length} colaboradores registrados`;
    document.getElementById('tbPadron').innerHTML = filtrados.map(u => {
      const privs = Array.isArray(u.privilegios) ? u.privilegios.join(', ') : '';
      const badgePin = u.pin_inicial ? '<span style="background:#1e3a8a;color:#93c5fd;padding:2px 8px;border-radius:99px;font-size:11px;">PIN = Nómina</span>' : '<span style="background:#065f46;color:#6ee7b7;padding:2px 8px;border-radius:99px;font-size:11px;">PIN Personal</span>';
      const est = u.baja_definitiva ? '⛔ Baja' : (u.activo ? '🟢 Activo' : '⏸️ Suspendido');
      return `<tr style="border-bottom:1px solid #1e293b;">
        <td style="padding:10px;font-weight:800;color:#38bdf8;">#${u.nomina}</td>
        <td style="padding:10px;font-weight:700;">${u.nombre}</td>
        <td style="padding:10px;font-size:12px;color:#cbd5e1;">${u.departamento || ''}</td>
        <td style="padding:10px;"><span style="background:#0f172a;border:1px solid #334155;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:800;">${u.rol}</span></td>
        <td style="padding:10px;font-size:11.5px;color:#94a3b8;">${privs}</td>
        <td style="padding:10px;">${badgePin}</td>
        <td style="padding:10px;font-size:12px;">${est}</td>
        <td style="padding:10px;display:flex;gap:6px;flex-wrap:wrap;">
          <button onclick='editarUsuarioPadron(${JSON.stringify(u)})' style="background:#1d4ed8;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-size:11.5px;font-weight:700;cursor:pointer;">Editar</button>
          <button onclick="resetPinUsuario('${u.nomina}','ALEATORIO',this)" style="background:#d97706;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-size:11.5px;font-weight:700;cursor:pointer;">🔑 Nuevo PIN</button>
        </td>
      </tr>`;
    }).join('');
  } catch (err) {
    if (lbl) lbl.textContent = '⚠️ ' + err.message;
  }
};

window.editarUsuarioPadron = function(u) {
  document.getElementById('fNomina').value = u.nomina; document.getElementById('fNomina').readOnly = true;
  document.getElementById('fNombre').value = u.nombre || ''; document.getElementById('fDepto').value = u.departamento || '';
  document.getElementById('fRol').value = u.rol || 'OPERADOR'; document.getElementById('fTurno').value = u.turno || '1ER TURNO';
  document.getElementById('fActivo').checked = u.activo !== false;
  const arr = Array.isArray(u.privilegios) ? u.privilegios : [];
  document.querySelectorAll('.chk-priv').forEach(c => { c.checked = arr.includes('*') || arr.includes(c.value); });
};

window.limpiarFormPadron = function() {
  document.getElementById('fNomina').value = ''; document.getElementById('fNomina').readOnly = false;
  document.getElementById('fNombre').value = ''; document.getElementById('fDepto').value = '';
  document.getElementById('fRol').value = 'OPERADOR'; document.getElementById('fActivo').checked = true;
  document.querySelectorAll('.chk-priv').forEach(c => { c.checked = (c.value === 'COMEDOR'); });
};
// === [END: UI_PADRON_RENDER] ===