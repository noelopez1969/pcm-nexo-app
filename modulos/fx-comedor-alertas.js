// === [ANCHOR: FX_COMEDOR_SONIDOS_EXPANSION] ===
window.tocarAlertaComedor = function(tipo = 'LISTO') {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
    const ctx = new Ctx();
    const notas = tipo === 'ENTREGADO' ? [523.25, 659.25, 783.99, 1046.50] : [587.33, 880.00];
    notas.forEach((f, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle'; osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + i * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.45);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14); osc.stop(ctx.currentTime + i * 0.14 + 0.48);
    });
  } catch {}
};

window.mostrarExpansionComanda = function(pedido, titulo = '¡PEDIDO LISTO Y ENTREGADO!') {
  if (!pedido) return;
  window.tocarAlertaComedor('ENTREGADO');
  let ov = document.getElementById('ovExpansionComedor');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'ovExpansionComedor';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(5,11,24,0.88);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px);';
    document.body.appendChild(ov);
  }
  ov.style.display = 'flex';
  ov.innerHTML = `<div style="background:linear-gradient(135deg,#064e3b,#0f172a);border:3px solid #34d399;border-radius:22px;padding:28px 32px;max-width:640px;width:100%;text-align:center;box-shadow:0 0 60px rgba(16,185,129,0.55);transform:scale(1.03);transition:transform .3s;">
    <div style="display:inline-block;background:#059669;color:#fff;padding:5px 16px;border-radius:99px;font-size:13px;font-weight:900;letter-spacing:1px;">🔔 ${titulo}</div>
    <div style="font-size:clamp(34px,5vw,52px);font-weight:900;color:#34d399;margin-top:10px;">${pedido.folio}</div>
    <div style="font-size:clamp(20px,3vw,28px);font-weight:900;color:#fff;margin-top:4px;">${pedido.nombre_colaborador} (#${pedido.nomina})</div>
    ${pedido.mensajero_nombre ? `<div style="margin-top:8px;background:#451a03;border:1px solid #f59e0b;color:#fde68a;padding:6px 12px;border-radius:10px;font-weight:800;">🛵 Recoge Mensajero: ${pedido.mensajero_nombre}</div>` : ''}
    <div style="font-size:15px;color:#a7f3d0;margin-top:12px;font-weight:700;">${pedido.platillo}</div>
    <div style="font-size:18px;color:#fff;font-weight:900;margin-top:8px;">Total: $${Number(pedido.total_precio || 0).toFixed(2)} MXN</div>
  </div>`;
  clearTimeout(window._tmExpComedor);
  window._tmExpComedor = setTimeout(() => { ov.style.display = 'none'; }, 5500);
};
// === [END: FX_COMEDOR_SONIDOS_EXPANSION] ===