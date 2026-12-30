// === [ANCHOR: UI_COMEDOR_USUARIO] ===
window._menuSem = []; window._pedHoy = []; window._carrito = []; window._diaSel = window.getDiaHoyNombre();

window.renderTabsDias = function() {
  const dias = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
  const hoy = window.getDiaHoyNombre();
  document.getElementById('tabsDias').innerHTML = dias.map(d => `<button type="button" class="btn" style="padding:6px 11px;font-size:12px;background:${window._diaSel===d?'#1d4ed8':'#1e293b'};border:${d===hoy?'1px solid #38bdf8':'1px solid transparent'};" onclick="window._diaSel='${d}';window.renderTabsDias();window.renderVitrinaSemanal();">${d}${d===hoy?' (Hoy)':''}</button>`).join('');
};

window.renderVitrinaSemanal = function() {
  const lista = window._menuSem.filter(m => m.dia_semana === window._diaSel);
  document.getElementById('boxMenu').innerHTML = lista.map(m => {
    const enCart = window._carrito.find(c => c.id === m.id);
    return `<div class="plat-card ${enCart?'sel':''}">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span style="background:#1e3a8a;color:#93c5fd;padding:2px 8px;border-radius:99px;font-size:10.5px;font-weight:800;">${m.categoria}</span>
          <div style="display:flex;align-items:center;gap:4px;font-size:12px;font-weight:800;color:#34d399;">$<input type="number" step="0.5" value="${Number(m.precio).toFixed(2)}" onchange="window.editarPrecioItem('${m.id}',this.value)" style="width:62px;background:#050b18;border:1px solid #334155;border-radius:6px;color:#34d399;font-weight:800;padding:2px 5px;text-align:right;" title="Editar precio"></div>
        </div>
        <div style="font-weight:800;font-size:15px;margin-top:8px;">${m.platillo}</div>
        <div style="font-size:11.5px;color:#94a3b8;margin-top:4px;">${m.descripcion||''}</div>
      </div>
      <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;font-weight:800;color:#38bdf8;">${enCart ? `En comanda: ${enCart.cant}` : ''}</span>
        <div style="display:flex;gap:6px;align-items:center;">
          ${enCart ? `<button type="button" class="btn" style="padding:6px 11px;font-size:13px;background:#dc2626;" onclick="window.cambiarCantCarrito('${m.id}',-1)">-</button>` : ''}
          <button type="button" class="btn" style="padding:6px 12px;font-size:12px;background:#059669;" onclick="window.agregarAlCarrito('${m.id}')">+ Agregar</button>
        </div>
      </div>
    </div>`;
  }).join('');
};

window.agregarAlCarrito = function(id) {
  const m = window._menuSem.find(x => x.id === id); if (!m) return;
  const ex = window._carrito.find(x => x.id === id);
  if (ex) ex.cant += 1; else window._carrito.push({ id: m.id, platillo: m.platillo, precio: Number(m.precio), cant: 1 });
  window.renderCarrito(); window.renderVitrinaSemanal();
};

window.cambiarCantCarrito = function(id, delta) {
  const idx = window._carrito.findIndex(x => x.id === id); if (idx === -1) return;
  window._carrito[idx].cant += delta;
  if (window._carrito[idx].cant <= 0) window._carrito.splice(idx, 1);
  window.renderCarrito(); window.renderVitrinaSemanal();
};

window.renderCarrito = function() {
  const total = window._carrito.reduce((s, it) => s + (it.precio * it.cant), 0);
  document.getElementById('lblTotalComanda').textContent = `$${total.toFixed(2)} MXN`;
  document.getElementById('boxCarrito').innerHTML = window._carrito.map(it => `<div class="mi-ped" style="margin-top:6px;">
    <div style="font-size:12.5px;"><strong>${it.cant}x</strong> ${it.platillo}<br><span style="color:#34d399;font-size:11.5px;">$${(it.precio*it.cant).toFixed(2)}</span></div>
    <div style="display:flex;gap:4px;">
      <button type="button" class="btn" style="padding:3px 8px;background:#334155;" onclick="window.cambiarCantCarrito('${it.id}',-1)">-</button>
      <button type="button" class="btn" style="padding:3px 8px;background:#1d4ed8;" onclick="window.cambiarCantCarrito('${it.id}',1)">+</button>
    </div>
  </div>`).join('') || '<div style="font-size:12px;color:#64748b;padding:6px 0;">Toca "+ Agregar" en los platillos ➔</div>';
};

window.editarPrecioItem = async function(id, val) {
  await window.actualizarPrecioPlatillo(id, val);
  const d = await window.cargarDatosComedor(); window._menuSem = d.menu;
  window._carrito.forEach(c => { const m = window._menuSem.find(x => x.id === c.id); if (m) c.precio = Number(m.precio); });
  window.renderCarrito();
};

window.renderMisPedidos = function() {
  const nom = (document.getElementById('cNomina')?.value || '').trim();
  const mios = nom ? window._pedHoy.filter(p => String(p.nomina) === nom || String(p.mensajero_nomina) === nom) : [];
  document.getElementById('boxMisPedidos').innerHTML = mios.map(p => `<div class="mi-ped"><div><strong style="color:#38bdf8;">${p.folio}</strong> • $${Number(p.total_precio||0).toFixed(2)}<div style="font-size:12px;">${p.platillo}</div>${p.mensajero_nombre?`<div style="font-size:11px;color:#fbbf24;">🛵 Recoge: ${p.mensajero_nombre}</div>`:''}</div><span style="padding:3px 8px;border-radius:99px;font-size:10.5px;font-weight:800;background:${p.estado==='ENTREGADO'?'#065f46':(p.estado==='PREPARANDO'?'#92400e':'#1e3a8a')};">${p.estado}</span></div>`).join('') || '<div style="font-size:12px;color:#64748b;">Escribe tu nómina arriba para ver tus órdenes.</div>';
};
// === [END: UI_COMEDOR_USUARIO] ===