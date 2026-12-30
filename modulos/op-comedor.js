// === [ANCHOR: OP_COMEDOR_ENGINE] ===
window.DIAS_SEMANA = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
window.getDiaHoyNombre = () => window.DIAS_SEMANA[new Date().getDay()] || 'Miércoles';

window.cargarDatosComedor = async function() {
  const hoy = new Date().toISOString().slice(0, 10);
  const [resMenu, resPed] = await Promise.all([
    window.sb.from('comedor_menu_dia').select('*').eq('disponible', true).order('categoria', { ascending: true }),
    window.sb.from('comedor_pedidos').select('*').eq('fecha', hoy).order('creado_en', { ascending: false })
  ]);
  if (resMenu.error) throw new Error(resMenu.error.message);
  if (resPed.error) throw new Error(resPed.error.message);
  return { menu: resMenu.data || [], pedidos: resPed.data || [] };
};

window.actualizarPrecioPlatillo = async function(id, nuevoPrecio) {
  const val = parseFloat(nuevoPrecio);
  if (isNaN(val) || val < 0) throw new Error('Precio inválido.');
  const { error } = await window.sb.from('comedor_menu_dia').update({ precio: val }).eq('id', id);
  if (error) throw new Error(error.message);
};

window.enviarPedidoComedor = async function(payload) {
  const nom = String(payload.nomina || '').trim(), pin = String(payload.pin || '').trim();
  const items = Array.isArray(payload.items) ? payload.items : [];
  if (!nom || !pin) throw new Error('Ingresa tu número de nómina y PIN.');
  if (!items.length) throw new Error('Agrega al menos un artículo a tu comanda.');

  const { data: usr, error: eUsr } = await window.sb.from('padron_usuarios').select('*').eq('nomina', nom).maybeSingle();
  if (eUsr || !usr) throw new Error(`Nómina #${nom} no encontrada en el padrón.`);
  if (!usr.activo || usr.baja_definitiva) throw new Error('Colaborador inactivo o en baja.');
  if (String(usr.pin) !== pin) throw new Error('PIN incorrecto.');

  let mensNom = (payload.mensajero_nomina || '').trim(), mensNombre = '';
  if (mensNom) {
    const { data: mUsr } = await window.sb.from('padron_usuarios').select('nombre').eq('nomina', mensNom).maybeSingle();
    mensNombre = mUsr ? mUsr.nombre : `Nómina #${mensNom}`;
  }

  const hoy = new Date().toISOString().slice(0, 10);
  const folio = `ANNA-${Math.floor(1000 + Math.random() * 9000)}`;
  const total = items.reduce((s, it) => s + (Number(it.precio) * Number(it.cant)), 0);
  const resumenTxt = items.map(it => `${it.cant}x ${it.platillo}`).join(' + ');

  const reg = { folio, fecha: hoy, turno: payload.turno || '1ER TURNO', nomina: nom, nombre_colaborador: usr.nombre, departamento: usr.departamento || 'PLANTA', platillo: resumenTxt, items_json: items, total_precio: total, mensajero_nomina: mensNom || null, mensajero_nombre: mensNombre || null, notas: (payload.notas || '').trim(), estado: 'PENDIENTE' };
  const { error: eIns } = await window.sb.from('comedor_pedidos').insert(reg);
  if (eIns) throw new Error(eIns.message);
  if (window.pcmRegistrarAuditoria) window.pcmRegistrarAuditoria({ modulo: 'COMEDOR', accion: 'PEDIDO_ANNA', referencia_codigo: folio, descripcion_item: `${resumenTxt} ($${total.toFixed(2)})` });
  return reg;
};

window.cambiarEstadoPedido = async function(id, nuevoEstado) {
  const { error } = await window.sb.from('comedor_pedidos').update({ estado: nuevoEstado }).eq('id', id);
  if (error) throw new Error(error.message);
};

window.exportarConsumosComedorCSV = function(pedidos) {
  const filas = [['Folio','Fecha','Turno','Nomina','Colaborador','Departamento','Detalle Articulos','Total MXN','Mensajero','Notas','Estado']];
  (pedidos || []).forEach(p => filas.push([p.folio, p.fecha, p.turno, p.nomina, p.nombre_colaborador, p.departamento, p.platillo, Number(p.total_precio || 0).toFixed(2), p.mensajero_nombre || '', p.notas || '', p.estado]));
  const csv = '\uFEFF' + filas.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = `Consumos_Comedor_ANNA_${new Date().toISOString().slice(0,10)}.csv`; a.click();
};

window.consultarHistorialComedor = async function({ nomina = '', desde = '', hasta = '' } = {}) {
  let q = window.sb.from('comedor_pedidos').select('*').order('creado_en', { ascending: false });
  if (desde) q = q.gte('fecha', desde);
  if (hasta) q = q.lte('fecha', hasta);
  const nom = String(nomina || '').trim();
  if (nom) q = q.or(`nomina.eq.${nom},mensajero_nomina.eq.${nom}`);
  const { data, error } = await q.limit(300);
  if (error) throw new Error(error.message);
  return data || [];
};
// === [END: OP_COMEDOR_ENGINE] ===
// === [ANCHOR: OP_COMEDOR_HISTORIAL_UNIFICADO] ===
window.consultarHistorialComedor = async function ({ desde, hasta, nominaForzada = null, soloUsuarioActual = true } = {}) {
  const sb = window.sb || window.initNexoSupabase();
  const sesion = JSON.parse(localStorage.getItem('nexo_sesion') || 'null');
  if (!sesion) return [];

  const hoy = new Date().toISOString().slice(0, 10);
  const fDesde = desde || hoy;
  const fHasta = hasta || hoy;

  let query = sb
    .from('comedor_pedidos')
    .select('*')
    .gte('fecha', fDesde)
    .lte('fecha', fHasta)
    .order('creado_en', { ascending: false });

  // Si es vista de colaborador normal, fuerza su propia nomina por seguridad
  if (soloUsuarioActual) {
    query = query.eq('nomina', String(sesion.nomina));
  } else if (nominaForzada && nominaForzada.trim() !== '') {
    query = query.eq('nomina', nominaForzada.trim());
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error historial comedor:', error);
    return [];
  }
  return data || [];
};

window.montarBuscadorHistorialComedor = function (contenedorId, opciones = {}) {
  const box = document.getElementById(contenedorId);
  if (!box) return;

  const soloUsuario = opciones.soloUsuarioActual !== false;
  const hoy = new Date().toISOString().slice(0, 10);
  const hace7Dias = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  box.innerHTML = `
    <div style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:16px;">
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:14px;">
        <div>
          <label style="display:block;font-size:0.78rem;color:#94a3b8;margin-bottom:4px;">Desde</label>
          <input type="date" id="${contenedorId}-desde" value="${hace7Dias}" style="padding:8px 10px;background:#050b18;color:#fff;border:1px solid #334155;border-radius:8px;" />
        </div>
        <div>
          <label style="display:block;font-size:0.78rem;color:#94a3b8;margin-bottom:4px;">Hasta</label>
          <input type="date" id="${contenedorId}-hasta" value="${hoy}" style="padding:8px 10px;background:#050b18;color:#fff;border:1px solid #334155;border-radius:8px;" />
        </div>
        ${!soloUsuario ? `
        <div>
          <label style="display:block;font-size:0.78rem;color:#94a3b8;margin-bottom:4px;">Nómina (opcional)</label>
          <input type="text" id="${contenedorId}-nomina" placeholder="Ej. 12333" style="width:130px;padding:8px 10px;background:#050b18;color:#fff;border:1px solid #334155;border-radius:8px;" />
        </div>` : ''}
        <button id="${contenedorId}-btn-buscar" style="padding:9px 16px;background:#0284c7;color:#fff;border:1px solid #38bdf8;border-radius:8px;font-weight:700;cursor:pointer;">🔍 Consultar Archivo</button>
        <button id="${contenedorId}-btn-csv" style="padding:9px 14px;background:#065f46;color:#ecfdf5;border:1px solid #10b981;border-radius:8px;font-weight:700;cursor:pointer;">📥 CSV</button>
        <div style="margin-left:auto;text-align:right;">
          <div style="font-size:0.75rem;color:#94a3b8;">TOTAL PERIODO</div>
          <div id="${contenedorId}-total" style="font-size:1.25rem;font-weight:900;color:#34d399;">$0.00</div>
        </div>
      </div>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:0.86rem;">
          <thead>
            <tr style="background:#050b18;color:#94a3b8;text-align:left;border-bottom:1px solid #334155;">
              <th style="padding:10px;">Folio</th>
              <th style="padding:10px;">Fecha / Turno</th>
              ${!soloUsuario ? '<th style="padding:10px;">Colaborador</th>' : ''}
              <th style="padding:10px;">Detalle Pedido</th>
              <th style="padding:10px;">Recogió</th>
              <th style="padding:10px;">Estado</th>
              <th style="padding:10px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody id="${contenedorId}-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  let ultimosResultados = [];

  const ejecutarBusqueda = async () => {
    const btn = document.getElementById(`${contenedorId}-btn-buscar`);
    btn.disabled = true;
    btn.textContent = 'Buscando...';

    const desde = document.getElementById(`${contenedorId}-desde`).value;
    const hasta = document.getElementById(`${contenedorId}-hasta`).value;
    const nomInput = document.getElementById(`${contenedorId}-nomina`);
    const nominaForzada = nomInput ? nomInput.value : null;

    ultimosResultados = await window.consultarHistorialComedor({
      desde, hasta, nominaForzada, soloUsuarioActual: soloUsuario
    });

    const tbody = document.getElementById(`${contenedorId}-tbody`);
    const suma = ultimosResultados.reduce((acc, r) => acc + Number(r.total_precio || 0), 0);
    document.getElementById(`${contenedorId}-total`).textContent = `$${suma.toFixed(2)}`;

    if (!ultimosResultados.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="padding:20px;text-align:center;color:#64748b;">Sin pedidos registrados en el rango seleccionado.</td></tr>`;
    } else {
      tbody.innerHTML = ultimosResultados.map(p => {
        const badgeColor = p.estado === 'ENTREGADO' ? '#10b981' : (p.estado === 'PREPARANDO' ? '#38bdf8' : '#fbbf24');
        return `
          <tr style="border-bottom:1px solid #1e293b;">
            <td style="padding:10px;font-weight:800;color:#38bdf8;">${p.folio || 'ANNA-0000'}</td>
            <td style="padding:10px;color:#cbd5e1;">${p.fecha} <span style="color:#64748b;">(${p.turno || 'T1'})</span></td>
            ${!soloUsuario ? `<td style="padding:10px;color:#f8fafc;">${p.nombre_colaborador} <span style="color:#94a3b8;">(#${p.nomina})</span></td>` : ''}
            <td style="padding:10px;color:#e2e8f0;">${p.platillo || ''}</td>
            <td style="padding:10px;color:#c084fc;">${p.mensajero_nombre ? `${p.mensajero_nombre} (#${p.mensajero_nomina})` : 'Directo'}</td>
            <td style="padding:10px;"><span style="color:${badgeColor};font-weight:700;">${p.estado}</span></td>
            <td style="padding:10px;text-align:right;font-weight:800;color:#34d399;">$${Number(p.total_precio || 0).toFixed(2)}</td>
          </tr>
        `;
      }).join('');
    }

    btn.disabled = false;
    btn.textContent = '🔍 Consultar Archivo';
  };

  document.getElementById(`${contenedorId}-btn-buscar`).addEventListener('click', ejecutarBusqueda);
  box.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ejecutarBusqueda(); });
  });
  document.getElementById(`${contenedorId}-btn-csv`).addEventListener('click', () => {
    if (!ultimosResultados.length) return alert('No hay registros para exportar.');
    if (typeof window.exportarConsumosComedorCSV === 'function') {
      window.exportarConsumosComedorCSV(ultimosResultados);
    }
  });

  ejecutarBusqueda();
};
