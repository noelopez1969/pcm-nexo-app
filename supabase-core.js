// === [ANCHOR: SUPABASE_CORE_CLIENT] ===
window.NEXO_SB_CFG = {
  url: 'https://odmuogorqylnlwkhoaxd.supabase.co',
  key: 'sb_publishable_HYtX5H8HDJGvRMQZM3lgUw_l55HYM4I'
};

window.initNexoSupabase = function() {
  if (window.supabase && !window.nexoSb) {
    window.nexoSb = window.supabase.createClient(window.NEXO_SB_CFG.url, window.NEXO_SB_CFG.key);
  }
  window.sb = window.nexoSb; return window.nexoSb;
};

// === [ANCHOR: AUDIT_LOGGER_IMMUTABLE] ===
window.pcmRegistrarAuditoria = async function(ev) {
  const sb = window.initNexoSupabase();
  const ses = JSON.parse(localStorage.getItem('PCM_ACTIVE_SESSION_V1') || '{"nomina":"12333","nombre":"Admin Maestro"}');
  const fila = {
    fecha_hora: ev.fecha_hora || new Date().toISOString(),
    usuario_nomina: String(ses.nomina || '12333'),
    usuario_nombre: ses.nombre || 'Admin Maestro',
    modulo: ev.modulo || 'GENERAL',
    accion: ev.accion || 'EVENTO',
    referencia_codigo: ev.referencia_codigo || ev.accion || '',
    descripcion_item: ev.descripcion_item || '',
    motivo: ev.ubicacion_asignada ? `Destino: ${ev.ubicacion_asignada}` : (ev.motivo || 'Ejecucion operacional'),
    origen: ev.origen || (/Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'MOVIL_WEB' : 'PC_WEB')
  };
  if (sb) await sb.from('auditoria_pcm_eventos').insert(fila);
  return fila;
};
window.initNexoSupabase();
// === [END: SUPABASE_CORE_CLIENT] ===